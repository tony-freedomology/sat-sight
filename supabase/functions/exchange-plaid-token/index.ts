// Supabase Edge Function to exchange Plaid public token for access token
// Deploy with: supabase functions deploy exchange-plaid-token

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ExchangeRequest {
  public_token: string;
  institution_id: string;
  institution_name: string;
  accounts: Array<{
    id: string;
    name: string;
    mask: string;
    type: string;
    subtype: string;
  }>;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const plaidClientId = Deno.env.get('PLAID_CLIENT_ID')!;
    const plaidSecret = Deno.env.get('PLAID_SECRET')!;
    const plaidEnv = Deno.env.get('PLAID_ENV') || 'sandbox';

    // Get user from auth header
    const authHeader = req.headers.get('Authorization')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      );
    }

    const body: ExchangeRequest = await req.json();
    const { public_token, institution_id, institution_name, accounts } = body;

    if (!public_token) {
      return new Response(
        JSON.stringify({ error: 'Missing public_token' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Exchange public token for access token
    const plaidHost = plaidEnv === 'production'
      ? 'https://production.plaid.com'
      : plaidEnv === 'development'
      ? 'https://development.plaid.com'
      : 'https://sandbox.plaid.com';

    const exchangeResponse = await fetch(`${plaidHost}/item/public_token/exchange`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: plaidClientId,
        secret: plaidSecret,
        public_token,
      }),
    });

    const exchangeData = await exchangeResponse.json();

    if (!exchangeResponse.ok) {
      console.error('Plaid exchange error:', exchangeData);
      return new Response(
        JSON.stringify({ error: exchangeData.error_message || 'Failed to exchange token' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    const { access_token, item_id } = exchangeData;

    // Store the Plaid item in database
    const { data: plaidItem, error: insertError } = await supabase
      .from('plaid_items')
      .insert({
        user_id: user.id,
        access_token,
        item_id,
        institution_id,
        institution_name,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error storing plaid item:', insertError);
      return new Response(
        JSON.stringify({ error: 'Failed to store connection' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // Store the accounts
    const accountsToInsert = accounts.map((account) => ({
      user_id: user.id,
      plaid_item_id: plaidItem.id,
      plaid_account_id: account.id,
      name: account.name,
      mask: account.mask,
      type: mapAccountType(account.type),
      subtype: account.subtype,
      balance_cents: 0,
      currency: 'USD',
    }));

    const { error: accountsError } = await supabase
      .from('accounts')
      .insert(accountsToInsert);

    if (accountsError) {
      console.error('Error storing accounts:', accountsError);
    }

    // Trigger initial transaction sync
    await syncTransactions(plaidHost, plaidClientId, plaidSecret, access_token, item_id, user.id, supabase);

    return new Response(
      JSON.stringify({
        success: true,
        item_id: plaidItem.id,
        accounts_linked: accounts.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});

function mapAccountType(plaidType: string): string {
  const typeMap: Record<string, string> = {
    depository: 'checking',
    credit: 'credit',
    loan: 'loan',
    investment: 'investment',
  };
  return typeMap[plaidType.toLowerCase()] || 'other';
}

async function syncTransactions(
  plaidHost: string,
  clientId: string,
  secret: string,
  accessToken: string,
  itemId: string,
  userId: string,
  supabase: any
) {
  try {
    // Get plaid item to check for existing cursor
    const { data: plaidItem } = await supabase
      .from('plaid_items')
      .select('cursor')
      .eq('item_id', itemId)
      .single();

    const syncResponse = await fetch(`${plaidHost}/transactions/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        secret,
        access_token: accessToken,
        cursor: plaidItem?.cursor || undefined,
        count: 500,
      }),
    });

    const syncData = await syncResponse.json();

    if (!syncResponse.ok) {
      console.error('Transaction sync error:', syncData);
      return;
    }

    const { added, modified, removed, next_cursor, has_more } = syncData;

    // Get accounts mapping
    const { data: accounts } = await supabase
      .from('accounts')
      .select('id, plaid_account_id')
      .eq('user_id', userId);

    const accountMap = new Map(accounts?.map((a: any) => [a.plaid_account_id, a.id]) || []);

    // Insert new transactions
    if (added && added.length > 0) {
      const transactionsToInsert = added
        .filter((t: any) => accountMap.has(t.account_id))
        .map((t: any) => ({
          user_id: userId,
          account_id: accountMap.get(t.account_id),
          plaid_transaction_id: t.transaction_id,
          amount_cents: Math.round(t.amount * 100), // Plaid returns dollars
          merchant_name: t.merchant_name,
          name: t.name,
          category: mapCategory(t.personal_finance_category?.primary),
          subcategory: t.personal_finance_category?.detailed,
          date: t.date,
          pending: t.pending,
          logo_url: t.logo_url,
        }));

      if (transactionsToInsert.length > 0) {
        await supabase.from('transactions').upsert(transactionsToInsert, {
          onConflict: 'plaid_transaction_id',
        });
      }
    }

    // Handle modified transactions
    if (modified && modified.length > 0) {
      for (const t of modified) {
        await supabase
          .from('transactions')
          .update({
            amount_cents: Math.round(t.amount * 100),
            merchant_name: t.merchant_name,
            name: t.name,
            category: mapCategory(t.personal_finance_category?.primary),
            pending: t.pending,
          })
          .eq('plaid_transaction_id', t.transaction_id);
      }
    }

    // Handle removed transactions
    if (removed && removed.length > 0) {
      const removedIds = removed.map((t: any) => t.transaction_id);
      await supabase
        .from('transactions')
        .delete()
        .in('plaid_transaction_id', removedIds);
    }

    // Update cursor and last_synced_at
    await supabase
      .from('plaid_items')
      .update({
        cursor: next_cursor,
        last_synced_at: new Date().toISOString(),
      })
      .eq('item_id', itemId);

    // Update account balances
    const balanceResponse = await fetch(`${plaidHost}/accounts/balance/get`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        secret,
        access_token: accessToken,
      }),
    });

    const balanceData = await balanceResponse.json();
    if (balanceResponse.ok && balanceData.accounts) {
      for (const account of balanceData.accounts) {
        const balanceCents = Math.round((account.balances.current || 0) * 100);
        const availableCents = account.balances.available
          ? Math.round(account.balances.available * 100)
          : null;

        // Credit cards have positive balance but it's money owed (liability)
        const adjustedBalance = account.type === 'credit' ? -balanceCents : balanceCents;

        await supabase
          .from('accounts')
          .update({
            balance_cents: adjustedBalance,
            available_balance_cents: availableCents,
          })
          .eq('plaid_account_id', account.account_id);
      }
    }

    console.log(`Synced ${added?.length || 0} new, ${modified?.length || 0} modified, ${removed?.length || 0} removed transactions`);

    // If there's more data, continue syncing
    if (has_more) {
      await syncTransactions(plaidHost, clientId, secret, accessToken, itemId, userId, supabase);
    }
  } catch (error) {
    console.error('Transaction sync error:', error);
  }
}

function mapCategory(plaidCategory: string | undefined): string {
  if (!plaidCategory) return 'other';

  const categoryMap: Record<string, string> = {
    INCOME: 'income',
    TRANSFER_IN: 'transfer',
    TRANSFER_OUT: 'transfer',
    LOAN_PAYMENTS: 'bills_and_utilities',
    BANK_FEES: 'bills_and_utilities',
    ENTERTAINMENT: 'entertainment',
    FOOD_AND_DRINK: 'food_and_drink',
    GENERAL_MERCHANDISE: 'shopping',
    HOME_IMPROVEMENT: 'home',
    MEDICAL: 'health',
    PERSONAL_CARE: 'personal',
    GENERAL_SERVICES: 'other',
    GOVERNMENT_AND_NON_PROFIT: 'other',
    TRANSPORTATION: 'transportation',
    TRAVEL: 'travel',
    RENT_AND_UTILITIES: 'bills_and_utilities',
  };

  return categoryMap[plaidCategory] || 'other';
}

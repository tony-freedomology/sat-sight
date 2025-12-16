// Supabase Edge Function for Plaid Webhooks
// Deploy with: supabase functions deploy plaid-webhook

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PlaidWebhookPayload {
  webhook_type: string;
  webhook_code: string;
  item_id: string;
  error?: {
    error_code: string;
    error_message: string;
  };
  new_transactions?: number;
  removed_transactions?: string[];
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

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload: PlaidWebhookPayload = await req.json();
    console.log('Received Plaid webhook:', payload);

    const { webhook_type, webhook_code, item_id } = payload;

    // Handle different webhook types
    switch (webhook_type) {
      case 'TRANSACTIONS':
        if (webhook_code === 'SYNC_UPDATES_AVAILABLE') {
          // New transactions available - trigger sync
          console.log(`New transactions available for item: ${item_id}`);
          
          // Get the plaid item from our database
          const { data: plaidItem, error: itemError } = await supabase
            .from('plaid_items')
            .select('*')
            .eq('item_id', item_id)
            .single();

          if (itemError || !plaidItem) {
            console.error('Plaid item not found:', item_id);
            break;
          }

          // TODO: Call Plaid /transactions/sync endpoint
          // and update transactions in database
          console.log('Would sync transactions for user:', plaidItem.user_id);
        }
        break;

      case 'ITEM':
        if (webhook_code === 'ERROR') {
          console.error('Plaid item error:', payload.error);
          // Mark item as needing reauth
          await supabase
            .from('plaid_items')
            .update({ last_synced_at: null })
            .eq('item_id', item_id);
        }
        break;

      default:
        console.log('Unhandled webhook type:', webhook_type);
    }

    return new Response(
      JSON.stringify({ received: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});



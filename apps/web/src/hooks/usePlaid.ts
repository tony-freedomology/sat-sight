import { useState, useCallback } from 'react';
import { usePlaidLink, PlaidLinkOptions, PlaidLinkOnSuccess } from 'react-plaid-link';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore, getSupabase, isSupabaseInitialized } from '@satsight/shared';

export function usePlaid() {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch link token from backend
  const createLinkToken = useCallback(async () => {
    if (!isSupabaseInitialized() || !user) {
      setError('Please sign in to link accounts');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const supabase = getSupabase();
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        throw new Error('No session');
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-plaid-link-token`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create link token');
      }

      setLinkToken(data.link_token);
      return data.link_token;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create link token';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Handle successful link
  const onSuccess: PlaidLinkOnSuccess = useCallback(
    async (publicToken, metadata) => {
      if (!isSupabaseInitialized() || !user) return;

      setIsLoading(true);
      setError(null);

      try {
        const supabase = getSupabase();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
          throw new Error('No session');
        }

        // Exchange public token for access token via backend
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/exchange-plaid-token`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({
              public_token: publicToken,
              institution_id: metadata.institution?.institution_id,
              institution_name: metadata.institution?.name,
              accounts: metadata.accounts.map((acc) => ({
                id: acc.id,
                name: acc.name,
                mask: acc.mask,
                type: acc.type,
                subtype: acc.subtype,
              })),
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to exchange token');
        }

        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['accounts'] });
        queryClient.invalidateQueries({ queryKey: ['plaidItems'] });
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
        queryClient.invalidateQueries({ queryKey: ['recentTransactions'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });

        console.log('Successfully linked account:', metadata.institution?.name);
        return data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to link account';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user, queryClient]
  );

  const config: PlaidLinkOptions = {
    token: linkToken,
    onSuccess,
    onExit: (err, metadata) => {
      if (err) {
        console.error('Plaid Link exit error:', err);
        setError(err.display_message || err.error_message || 'Connection was closed');
      }
      // Reset link token so a new one can be created
      setLinkToken(null);
    },
  };

  const { open, ready } = usePlaidLink(config);

  const openPlaidLink = useCallback(async () => {
    // If we don't have a link token, create one first
    if (!linkToken) {
      const token = await createLinkToken();
      if (!token) return;
      // Note: usePlaidLink will automatically open when token becomes available
      // due to how react-plaid-link works
    }

    if (ready) {
      open();
    }
  }, [ready, open, linkToken, createLinkToken]);

  // Auto-open when link token is ready
  const startPlaidLink = useCallback(async () => {
    setError(null);
    await createLinkToken();
  }, [createLinkToken]);

  return {
    createLinkToken,
    startPlaidLink,
    openPlaidLink,
    open,
    linkToken,
    isLoading,
    error,
    ready,
  };
}


import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, getSupabase, isSupabaseInitialized, getProfile } from '@satsight/shared';

export function useAuth() {
  const navigate = useNavigate();
  const { setSession, setProfile, setLoading, logout } = useAuthStore();
  const initialized = useRef(false);

  useEffect(() => {
    // Prevent double initialization in StrictMode
    if (initialized.current) return;
    initialized.current = true;

    if (!isSupabaseInitialized()) {
      console.log('Supabase not initialized, skipping auth');
      setLoading(false);
      return;
    }

    const supabase = getSupabase();

    // Get initial session
    const initAuth = async () => {
      try {
        console.log('Initializing auth...');
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          setLoading(false);
          return;
        }

        console.log('Session:', session ? 'exists' : 'none');
        setSession(session);

        if (session?.user) {
          try {
            const profile = await getProfile(session.user.id);
            setProfile(profile);
          } catch (profileError) {
            console.error('Error fetching profile:', profileError);
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        console.log('Auth init complete, setting loading to false');
        setLoading(false);
      }
    };

    initAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);
        setSession(session);

        if (event === 'SIGNED_IN' && session?.user) {
          try {
            const profile = await getProfile(session.user.id);
            setProfile(profile);
          } catch (e) {
            console.error('Error fetching profile on sign in:', e);
          }
          navigate('/');
        }

        if (event === 'SIGNED_OUT') {
          logout();
          navigate('/login');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []); // Empty dependency array - only run once
}

export function useSignOut() {
  const navigate = useNavigate();

  const signOut = async () => {
    if (!isSupabaseInitialized()) return;

    try {
      await getSupabase().auth.signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return signOut;
}



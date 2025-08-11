import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';
import { showSuccess, showError } from '@/utils/toast';
import { useTranslation } from 'react-i18next'; // Import useTranslation

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation(); // Initialize useTranslation

  const fetchUser = useCallback(async () => {
    setLoading(true);
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
      console.error("Error fetching user:", error);
      setUser(null);
    } else {
      setUser(user);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchUser(); // Initial fetch

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("Auth state changed:", event, session);
        if (session?.user) {
          setUser(session.user);
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [fetchUser]);

  const refreshUser = useCallback(async () => {
    await fetchUser();
  }, [fetchUser]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      showError(error.message);
      return { success: false, error };
    }
    showSuccess(t("toast.login_success")); // Use translation key
    await refreshUser(); // Refresh user after login
    return { success: true, user: data.user };
  };

  const signUp = async (email: string, password: string, pseudo: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          pseudo: pseudo,
        },
      },
    });
    setLoading(false);
    if (error) {
      showError(error.message);
      return { success: false, error };
    }
    showSuccess(t("toast.signup_success")); // Use translation key
    await refreshUser(); // Refresh user after signup
    return { success: true, user: data.user };
  };

  const logout = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setLoading(false);
    if (error) {
      showError(error.message);
      return { success: false, error };
    }
    showSuccess(t("toast.logout_success")); // Use translation key
    await refreshUser(); // Refresh user after logout (should become null)
    return { success: true };
  };

  const resetPassword = async (email: string) => {
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      showError(error.message);
      return { success: false, error };
    }
    showSuccess(t("toast.reset_password_success")); // Use translation key
    return { success: true };
  };

  const resendConfirmationEmail = async (email: string) => {
    setLoading(true);
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    });
    setLoading(false);
    if (error) {
      showError(error.message);
      return { success: false, error };
    }
    showSuccess(t("toast.resend_confirmation_success")); // Use translation key
    return { success: true };
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`, // Redirige vers la page d'accueil après l'authentification Google
      },
    });
    setLoading(false);
    if (error) {
      showError(error.message);
      return { success: false, error };
    }
    showSuccess(t("toast.google_signin_redirect")); // Use translation key
    return { success: true, data };
  };

  return { user, loading, isLoggedIn: !!user, login, signUp, logout, resetPassword, resendConfirmationEmail, refreshUser, signInWithGoogle };
};
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { TestResult } from '@/types/test';
import { useAuth } from './useAuth'; // To get user ID

export const useTests = () => {
  const { user, isLoggedIn, loading: authLoading } = useAuth();
  const [userTestResults, setUserTestResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch user's test results
  const fetchUserTestResults = useCallback(async () => {
    if (!isLoggedIn || !user) {
      setUserTestResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('user_test_results')
      .select('*')
      .eq('user_id', user.id)
      .order('taken_at', { ascending: false });

    if (fetchError) {
      console.error("Error fetching user test results:", fetchError);
      setError(fetchError.message);
      setUserTestResults([]);
    } else {
      setUserTestResults(data as TestResult[]);
    }
    setLoading(false);
  }, [isLoggedIn, user]);

  useEffect(() => {
    if (!authLoading) {
      fetchUserTestResults();
    }
  }, [authLoading, fetchUserTestResults]);

  // Save a new test result
  const saveTestResult = async (result: Omit<TestResult, 'id'>) => {
    if (!isLoggedIn || !user) {
      return { success: false, error: "User not logged in." };
    }

    // Ensure user_id matches the current logged-in user
    if (result.user_id !== user.id) {
      console.warn("Attempted to save test result for a different user ID. Adjusting to current user.");
      result.user_id = user.id;
    }

    const { data, error: saveError } = await supabase
      .from('user_test_results')
      .insert([result])
      .select();

    if (saveError) {
      console.error("Error saving test result:", saveError);
      return { success: false, error: saveError.message };
    } else {
      // Add the new result to the state
      if (data && data.length > 0) {
        setUserTestResults(prev => [data[0] as TestResult, ...prev]);
      }
      return { success: true, data: data ? (data[0] as TestResult) : null };
    }
  };

  return {
    userTestResults,
    loading,
    error,
    fetchUserTestResults,
    saveTestResult,
  };
};
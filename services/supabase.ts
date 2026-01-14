import { createClient } from '@supabase/supabase-js';

// Helper to safely get environment variables without crashing in browser
const getEnv = (key: string) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    // @ts-ignore
    return import.meta.env[key];
  }
  return '';
};

// Use placeholders to prevent createClient from throwing if keys are missing
const supabaseUrl = getEnv('REACT_APP_SUPABASE_URL') || 'https://placeholder.supabase.co';
const supabaseKey = getEnv('REACT_APP_SUPABASE_ANON_KEY') || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseKey);
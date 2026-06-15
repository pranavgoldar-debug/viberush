// Demo mode lets the whole UI run with rich mock data and no Supabase project.
// It is on when NEXT_PUBLIC_DEMO_MODE=true or when Supabase env vars are missing.
export const isDemoMode = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || !process.env.NEXT_PUBLIC_SUPABASE_URL;

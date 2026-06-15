import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Resolve the authenticated user for an API route, or return a 401 response.
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null as null, error: NextResponse.json({ error: 'Not authenticated' }, { status: 401 }) };
  }
  return { supabase, user, error: null as null };
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function serverError(message = 'Something went wrong') {
  return NextResponse.json({ error: message }, { status: 500 });
}

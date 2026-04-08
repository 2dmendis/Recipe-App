import { useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { UserRow } from './database.types';

// ─── Session hook ────────────────────────────────────────────────────────────
// Returns the current Supabase session and auth user.
// Subscribes to auth state changes so the value is always current.

export function useSession(): { session: Session | null; loading: boolean } {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { session, loading };
}

// ─── User profile hook ───────────────────────────────────────────────────────
// Returns the row from public.users for the current auth user.
// Returns null if the user has not completed onboarding yet.

export function useUser(): { user: UserRow | null; loading: boolean; refetch: () => void } {
  const { session } = useSession();
  const [user, setUser] = useState<UserRow | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    if (!session?.user.id) {
      setUser(null);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();
    setUser(data ?? null);
    setLoading(false);
  };

  useEffect(() => {
    fetchUser();
  }, [session?.user.id]);

  return { user, loading, refetch: fetchUser };
}

// ─── Sign out ────────────────────────────────────────────────────────────────

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

// ─── Create user profile ─────────────────────────────────────────────────────
// Called at the end of onboarding to insert the public.users row.

export async function createUserProfile(params: {
  id: string;
  displayName: string;
  avatarUrl?: string;
  defaultServings: number;
}): Promise<UserRow> {
  const { data, error } = await supabase
    .from('users')
    .insert({
      id: params.id,
      display_name: params.displayName,
      avatar_url: params.avatarUrl ?? null,
      default_servings: params.defaultServings,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ─── Upload avatar ───────────────────────────────────────────────────────────

export async function uploadAvatar(userId: string, localUri: string): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const arrayBuffer = await new Response(blob).arrayBuffer();

  const { error } = await supabase.storage
    .from('avatars')
    .upload(`${userId}/avatar.jpg`, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(`${userId}/avatar.jpg`);
  return data.publicUrl;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { useTranslation } from 'react-i18next';
import { supabase, isConfigured } from '../lib/supabase';
import { getProfile, updateProfile } from '../lib/api';
import type { Lang, Profile } from '../lib/types';

interface AuthValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  refreshProfile: () => Promise<void>;
  saveProfile: (patch: Partial<Profile>) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(isConfigured);

  const loadProfile = useCallback(async (uid: string | undefined, applyLanguage: boolean) => {
    if (!uid) { setProfile(null); return; }
    try {
      const p = await getProfile(uid);
      setProfile(p);
      if (p && applyLanguage && p.preferred_language !== i18n.language) i18n.changeLanguage(p.preferred_language);
    } catch {
      setProfile(null);
    }
  }, [i18n]);

  useEffect(() => {
    if (!isConfigured) return;
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await loadProfile(data.session?.user.id, true);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') loadProfile(s?.user.id, event === 'SIGNED_IN');
      if (event === 'SIGNED_OUT') setProfile(null);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const setLang = useCallback((l: Lang) => {
    i18n.changeLanguage(l); // the current page and progress stay as they are
    if (profile && profile.preferred_language !== l) {
      updateProfile(profile.id, { preferred_language: l }).then(setProfile).catch(() => undefined);
    }
  }, [i18n, profile]);

  const value = useMemo<AuthValue>(() => ({
    session, profile, loading,
    lang: (['kk', 'en', 'ru'].includes(i18n.language) ? i18n.language : 'kk') as Lang,
    setLang,
    refreshProfile: () => loadProfile(session?.user.id, false),
    saveProfile: async (patch) => { if (profile) setProfile(await updateProfile(profile.id, patch)); },
    signOut: async () => { await supabase.auth.signOut(); setProfile(null); setSession(null); },
  }), [session, profile, loading, i18n.language, setLang, loadProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}

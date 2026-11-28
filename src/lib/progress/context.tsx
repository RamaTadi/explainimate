'use client';
/**
 * App-wide progress context. Picks the store (guest IndexedDB vs account API),
 * loads the client manifest + cards, and exposes review/settings helpers so every
 * page works identically in both modes.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ClientManifest, Section } from '@/content/schema';
import { applyTheme } from '@/design/theme';
import { carryOverMerged } from '@/lib/srs/queue';
import type { CardRecord, RatingValue } from '@/lib/srs/scheduler';
import { AccountStore } from './account';
import { GuestStore } from './guest';
import { DEFAULT_SETTINGS, type ProgressStore, type UserSettings } from './types';

export interface AuthUser {
  id: string;
  username: string;
}

interface Ctx {
  ready: boolean;
  mode: 'guest' | 'account';
  user: AuthUser | null;
  accountsEnabled: boolean;
  store: ProgressStore | null;
  guest: GuestStore | null;
  manifest: ClientManifest | null;
  cards: Map<string, CardRecord>;
  settings: UserSettings;
  error: string | null;
  review: (itemId: string, section: Section, rating: RatingValue, contentVersion: number) => Promise<CardRecord>;
  saveSettings: (p: Partial<UserSettings>) => Promise<void>;
  reload: () => Promise<void>;
  setUser: (u: AuthUser | null) => Promise<void>;
}

const ProgressCtx = createContext<Ctx | null>(null);

export function useProgress(): Ctx {
  const c = useContext(ProgressCtx);
  if (!c) throw new Error('useProgress outside ProgressProvider');
  return c;
}

let guestSingleton: GuestStore | null = null;
const getGuest = () => (guestSingleton ??= new GuestStore());

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [accountsEnabled, setAccountsEnabled] = useState(false);
  const [manifest, setManifest] = useState<ClientManifest | null>(null);
  const [cards, setCards] = useState<Map<string, CardRecord>>(new Map());
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);
  const storeRef = useRef<ProgressStore | null>(null);
  const [store, setStore] = useState<ProgressStore | null>(null);

  const loadFrom = useCallback(async (s: ProgressStore, m: ClientManifest | null) => {
    const [list, st] = await Promise.all([s.listCards(), s.getSettings()]);
    const map = new Map(list.map((c) => [c.itemId, c]));
    if (m) {
      const created = carryOverMerged(m, map);
      if (created.length) await s.putCards(created).catch(() => undefined);
    }
    setCards(map);
    setSettings(st);
    applyTheme(st.theme);
  }, []);

  const pick = useCallback(
    async (u: AuthUser | null, m: ClientManifest | null) => {
      const s: ProgressStore = u ? new AccountStore() : getGuest();
      storeRef.current = s;
      setStore(s);
      setUserState(u);
      try {
        await loadFrom(s, m);
        setError(null);
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [loadFrom],
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      const [me, m] = await Promise.all([
        fetch('/api/auth/me', { cache: 'no-store' })
          .then((r) => (r.ok ? (r.json() as Promise<{ user: AuthUser | null; accounts: boolean }>) : { user: null, accounts: false }))
          .catch(() => ({ user: null, accounts: false })),
        fetch('/content/manifest.json')
          .then((r) => r.json() as Promise<ClientManifest>)
          .catch(() => null),
      ]);
      if (!alive) return;
      setManifest(m);
      setAccountsEnabled(me.accounts);
      await pick(me.user, m);
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, [pick]);

  const review = useCallback(async (itemId: string, section: Section, rating: RatingValue, contentVersion: number) => {
    const s = storeRef.current;
    if (!s) throw new Error('not ready');
    const card = await s.review({ itemId, section, rating, contentVersion });
    setCards((prev) => new Map(prev).set(itemId, card));
    return card;
  }, []);

  const saveSettings = useCallback(async (p: Partial<UserSettings>) => {
    const s = storeRef.current;
    if (p.theme) applyTheme(p.theme);
    setSettings((cur) => ({ ...cur, ...p }));
    if (s) setSettings(await s.saveSettings(p));
  }, []);

  const reload = useCallback(async () => {
    if (storeRef.current) await loadFrom(storeRef.current, manifest);
  }, [loadFrom, manifest]);

  const setUser = useCallback((u: AuthUser | null) => pick(u, manifest), [pick, manifest]);

  const value = useMemo<Ctx>(
    () => ({ ready, mode: user ? 'account' : 'guest', user, accountsEnabled, store, guest: typeof window === 'undefined' ? null : getGuest(), manifest, cards, settings, error, review, saveSettings, reload, setUser }),
    [ready, user, accountsEnabled, store, manifest, cards, settings, error, review, saveSettings, reload, setUser],
  );
  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

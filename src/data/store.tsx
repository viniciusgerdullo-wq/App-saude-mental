import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { dateKey, type CheckIn } from '@/domain/checkin';
import type { JourneyKey } from '@/domain/journeys';
import type { ThemeMode } from '@/theme/tokens';

import { loadVault, saveVault, wipeVault } from './vault';

export const POLICY_VERSION = '2026-12';

export type Consents = {
  adult: boolean; // 18+
  health: boolean; // dados de saúde (obrigatório para o check-in)
  community: boolean; // relatos anônimos na comunidade (opcional)
  acceptedAt: string | null;
  policyVersion: string;
};

export type AppData = {
  version: 1;
  profile: { name: string; journey: JourneyKey; journeyStartedAt: string } | null;
  consents: Consents;
  settings: { themeMode: ThemeMode; biometricLock: boolean; trustedContact: { name: string; phone: string } | null };
  checkins: Record<string, CheckIn>;
  watered: Record<string, true>; // dias em que a planta foi regada
};

const empty: AppData = {
  version: 1,
  profile: null,
  consents: { adult: false, health: false, community: false, acceptedAt: null, policyVersion: POLICY_VERSION },
  settings: { themeMode: 'auto', biometricLock: false, trustedContact: null },
  checkins: {},
  watered: {},
};

type Store = {
  ready: boolean;
  data: AppData;
  completeOnboarding: (p: { name: string; journey: JourneyKey; consents: Pick<Consents, 'adult' | 'health' | 'community'>; biometricLock: boolean }) => void;
  saveCheckIn: (c: CheckIn) => void;
  waterToday: () => void;
  updateSettings: (s: Partial<AppData['settings']>) => void;
  setCommunityConsent: (on: boolean) => void;
  withdrawHealthConsent: () => Promise<void>;
  grantHealthConsent: () => void;
  wipeAll: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(empty);
  const loaded = useRef(false);

  useEffect(() => {
    loadVault<AppData>().then((d) => {
      if (d?.version === 1) setData({ ...empty, ...d, settings: { ...empty.settings, ...d.settings } });
      loaded.current = true;
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (loaded.current) saveVault(data).catch(() => {});
  }, [data]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);

  const store = useMemo<Store>(
    () => ({
      ready,
      data,
      completeOnboarding: ({ name, journey, consents, biometricLock }) =>
        update((d) => ({
          ...d,
          profile: { name: name.trim(), journey, journeyStartedAt: new Date().toISOString() },
          consents: { ...consents, acceptedAt: new Date().toISOString(), policyVersion: POLICY_VERSION },
          settings: { ...d.settings, biometricLock },
        })),
      saveCheckIn: (c) => update((d) => ({ ...d, checkins: { ...d.checkins, [c.date]: c } })),
      waterToday: () => update((d) => ({ ...d, watered: { ...d.watered, [dateKey()]: true } })),
      updateSettings: (s) => update((d) => ({ ...d, settings: { ...d.settings, ...s } })),
      setCommunityConsent: (on) => update((d) => ({ ...d, consents: { ...d.consents, community: on } })),
      // LGPD: retirar o consentimento de saúde para o uso desses dados e apaga os check-ins.
      withdrawHealthConsent: async () =>
        update((d) => ({ ...d, consents: { ...d.consents, health: false }, checkins: {}, watered: {} })),
      grantHealthConsent: () =>
        update((d) => ({ ...d, consents: { ...d.consents, health: true, acceptedAt: new Date().toISOString(), policyVersion: POLICY_VERSION } })),
      wipeAll: async () => {
        await wipeVault();
        setData(empty);
      },
    }),
    [ready, data, update],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fora do StoreProvider');
  return s;
}

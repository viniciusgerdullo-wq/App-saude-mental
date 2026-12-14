// Bloqueio com Face ID / digital / senha do aparelho. A ajuda de crise funciona mesmo bloqueado.
import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Linking, Platform, View } from 'react-native';

import { useStore } from '@/data/store';
import { useTheme } from '@/theme/ThemeContext';

import { Button, T } from './ui';

const RELOCK_AFTER_MS = 60_000;

export function LockGate({ children }: { children: ReactNode }) {
  const { data } = useStore();
  const enabled = data.settings.biometricLock && Platform.OS !== 'web';
  const [locked, setLocked] = useState(enabled);
  const leftAt = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) setLocked(false);
  }, [enabled]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'background') leftAt.current = Date.now();
      if (st === 'active' && enabled && leftAt.current && Date.now() - leftAt.current > RELOCK_AFTER_MS) setLocked(true);
    });
    return () => sub.remove();
  }, [enabled]);

  const unlock = useCallback(async () => {
    const res = await LocalAuthentication.authenticateAsync({ promptMessage: 'Desbloquear o Amena', cancelLabel: 'Cancelar' });
    if (res.success) setLocked(false);
  }, []);

  useEffect(() => {
    if (locked) unlock();
  }, [locked, unlock]);

  if (!locked) return <>{children}</>;
  return <LockScreen onUnlock={unlock} />;
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 16 }}>
      <T v="title" color="#FFFFFF" style={{ textAlign: 'center' }}>
        Amena está protegido
      </T>
      <T color="#E3EFEC" style={{ textAlign: 'center' }}>
        Seu check-in e seu diário só abrem com o seu rosto, digital ou senha do celular.
      </T>
      <Button title="Desbloquear" kind="secondary" onPress={onUnlock} style={{ alignSelf: 'stretch' }} />
      <View style={{ height: 12 }} />
      <T v="small" color="#E3EFEC">Precisa de ajuda agora?</T>
      <Button title="Ligar 188 · CVV" kind="danger" onPress={() => Linking.openURL('tel:188')} style={{ alignSelf: 'stretch' }} />
      <Button title="Ligar 192 · SAMU" kind="ghost" onPress={() => Linking.openURL('tel:192')} />
    </View>
  );
}

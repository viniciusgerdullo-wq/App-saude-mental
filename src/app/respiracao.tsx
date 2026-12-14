// Respiração guiada (inspira 4 s, segura 1 s, solta 6 s). Ao terminar, rega a planta do dia.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button, HelpButton, Screen, T } from '@/components/ui';
import { useStore } from '@/data/store';
import { dateKey } from '@/domain/checkin';
import { useTheme } from '@/theme/ThemeContext';

const CYCLE = { in: 4000, hold: 1000, out: 6000 };
const TOTAL_MS = 2 * 60_000;

export default function Respiracao() {
  const { c } = useTheme();
  const { data, waterToday } = useStore();
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<'Inspire' | 'Segure' | 'Solte'>('Inspire');
  const [left, setLeft] = useState(TOTAL_MS);
  const [done, setDone] = useState(false);
  const scale = useRef(new Animated.Value(0.55)).current;
  const hasCheckin = !!data.checkins[dateKey()];

  useEffect(() => {
    if (!running) return;
    let alive = true;
    const loop = () => {
      if (!alive) return;
      setPhase('Inspire');
      AccessibilityInfo.announceForAccessibility?.('Inspire');
      Animated.timing(scale, { toValue: 1, duration: CYCLE.in, easing: Easing.inOut(Easing.sin), useNativeDriver: true }).start(() => {
        if (!alive) return;
        setPhase('Segure');
        setTimeout(() => {
          if (!alive) return;
          setPhase('Solte');
          Animated.timing(scale, { toValue: 0.55, duration: CYCLE.out, easing: Easing.inOut(Easing.sin), useNativeDriver: true }).start(loop);
        }, CYCLE.hold);
      });
    };
    loop();
    const started = Date.now();
    const t = setInterval(() => {
      const l = Math.max(0, TOTAL_MS - (Date.now() - started));
      setLeft(l);
      if (l === 0) {
        setRunning(false);
        setDone(true);
        if (hasCheckin) waterToday();
      }
    }, 500);
    return () => {
      alive = false;
      clearInterval(t);
      scale.stopAnimation();
    };
  }, [running, scale, hasCheckin, waterToday]);

  const secs = Math.ceil(left / 1000);
  return (
    <Screen help={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BackButton />
        <HelpButton />
      </View>
      <T v="title">Respiração para acalmar</T>
      <T color={c.ink2}>Inspire pelo nariz enquanto o círculo cresce. Solte devagar pela boca enquanto ele diminui.</T>
      <View style={{ height: 280, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ width: 240, height: 240, borderRadius: 120, backgroundColor: c.tint, transform: [{ scale }], alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: c.primary, opacity: 0.85 }} />
        </Animated.View>
        <View style={{ position: 'absolute', alignItems: 'center' }}>
          <T v="h2" color={c.onPrimary}>{done ? 'Pronto' : running ? phase : ''}</T>
        </View>
      </View>
      {done ? (
        <View style={{ gap: 10 }}>
          <T v="h2" style={{ textAlign: 'center' }}>Muito bem.</T>
          <T color={c.ink2} style={{ textAlign: 'center' }}>{hasCheckin ? 'Sua planta foi regada.' : 'Faça o check-in de hoje para ver a sua planta.'}</T>
          <Button title={hasCheckin ? 'Ver minha planta' : 'Fazer check-in'} onPress={() => router.replace(hasCheckin ? '/planta' : '/checkin')} />
        </View>
      ) : running ? (
        <View style={{ gap: 10 }}>
          <T v="small" style={{ textAlign: 'center' }}>
            {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')} restantes
          </T>
          <Button title="Parar" kind="secondary" onPress={() => { setRunning(false); setLeft(TOTAL_MS); }} />
        </View>
      ) : (
        <Button title="Começar · 2 min" onPress={() => setRunning(true)} />
      )}
    </Screen>
  );
}

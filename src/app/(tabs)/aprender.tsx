import { router } from 'expo-router';
import { View } from 'react-native';

import { Card, Screen, T } from '@/components/ui';
import { useStore } from '@/data/store';
import { JOURNEYS, PHASES, SOON_GOALS } from '@/domain/journeys';
import { useTheme } from '@/theme/ThemeContext';

export default function Aprender() {
  const { c } = useTheme();
  const { data } = useStore();
  return (
    <Screen>
      <T v="title">Aprender</T>
      <T v="h2">Jornadas</T>
      <T color={c.ink2}>8 semanas, em 4 fases: {PHASES.map((p) => p.name).join(', ')}.</T>
      {JOURNEYS.map((j) => {
        const mine = data.profile?.journey === j.key;
        return (
          <Card key={j.key} style={{ borderLeftWidth: 6, borderLeftColor: j.color }}>
            {mine && <T v="label">Sua jornada</T>}
            <T v="h3">{j.title}</T>
            {j.topics.map((t, i) => (
              <T key={t} v="small">
                {PHASES[i].name}: {t}
              </T>
            ))}
          </Card>
        );
      })}
      <T v="small">Em breve: {SOON_GOALS.join(', ')}.</T>
      <Card onPress={() => router.push('/respiracao')} style={{ backgroundColor: c.tint }}>
        <T v="label">Exercício · 2 min</T>
        <T v="h3">Respiração para acalmar</T>
      </Card>
      <View style={{ gap: 4 }}>
        <T v="h2">Cursos e trilhas</T>
        <T v="small">Entram nas próximas etapas, junto com os vídeos.</T>
      </View>
    </Screen>
  );
}

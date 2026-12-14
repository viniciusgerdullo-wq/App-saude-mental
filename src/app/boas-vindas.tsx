import { router } from 'expo-router';
import { View } from 'react-native';

import { Plant } from '@/components/Plant';
import { Button, Disclaimer, Rise, Screen, T } from '@/components/ui';
import { useTheme } from '@/theme/ThemeContext';

export default function Welcome() {
  const { c } = useTheme();
  return (
    <Screen>
      <Rise style={{ alignItems: 'center', gap: 14, marginTop: 8 }}>
        <Plant level={3} sky="estrelado" size={200} />
        <T v="title" style={{ fontSize: 40, lineHeight: 46 }} color={c.primaryText}>
          Amena
        </T>
        <T style={{ textAlign: 'center' }} color={c.ink2}>
          Responda em 30 segundos como você está e receba o conteúdo certo para o seu dia, do seu psiquiatra e de especialistas parceiros.
        </T>
      </Rise>
      <Rise delay={200} style={{ gap: 10 }}>
        {['Check-in diário grátis, para sempre', 'Vídeos curtos com psiquiatra, psicólogos e nutricionistas', 'Jornadas, cursos e uma comunidade anônima'].map((t) => (
          <View key={t} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.primary }} />
            <T style={{ flex: 1 }}>{t}</T>
          </View>
        ))}
      </Rise>
      <Rise delay={350} style={{ gap: 8 }}>
        <Button title="Começar" onPress={() => router.push('/cadastro')} />
        <Disclaimer />
      </Rise>
    </Screen>
  );
}

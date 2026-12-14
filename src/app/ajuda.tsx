// Protocolo de crise: sempre disponível, para todos, grátis, e tem prioridade sobre qualquer outra tela.
import { Linking, Pressable, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Card, Screen, T } from '@/components/ui';
import { CAPS_MAP_URL, CVV_CHAT_URL } from '@/constants';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme/ThemeContext';
import { fonts } from '@/theme/tokens';

function CallCard({ title, sub, onPress, strong }: { title: string; sub: string; onPress: () => void; strong?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: 72, borderRadius: 18, padding: 16, justifyContent: 'center', gap: 2, backgroundColor: strong ? c.accent : c.card, borderWidth: 1, borderColor: c.accent, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <T v="h3" color={strong ? '#FFFFFF' : c.ink}>{title}</T>
      <T v="small" color={strong ? '#FBE3D6' : c.muted}>{sub}</T>
    </Pressable>
  );
}

export default function Ajuda() {
  const { c } = useTheme();
  const { data } = useStore();
  const contact = data.settings.trustedContact;
  return (
    <Screen help={false}>
      <BackButton />
      <View style={{ gap: 8 }}>
        <T v="title">Você não está sozinho(a)</T>
        <T color={c.ink2}>Obrigado por contar como está. Agora o mais importante é falar com alguém. Escolha uma opção abaixo.</T>
      </View>
      <CallCard strong title="Ligar 188 · CVV" sub="Apoio emocional gratuito e sigiloso, 24 horas" onPress={() => Linking.openURL('tel:188')} />
      <CallCard title="Ligar 192 · SAMU" sub="Se você está em perigo agora" onPress={() => Linking.openURL('tel:192')} />
      {contact ? (
        <CallCard title={`Ligar para ${contact.name}`} sub="Seu contato de confiança" onPress={() => Linking.openURL(`tel:${contact.phone.replace(/[^0-9+]/g, '')}`)} />
      ) : (
        <T v="small">Dica: cadastre um contato de confiança em Você › Contato de confiança.</T>
      )}
      <Card>
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(CVV_CHAT_URL)} style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 36, alignItems: 'center' }}>
          <T>Chat do CVV</T>
          <T color={c.primaryText} style={{ fontFamily: fonts.bold }}>cvv.org.br</T>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(CAPS_MAP_URL)} style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 36, alignItems: 'center', borderTopWidth: 1, borderTopColor: c.line }}>
          <T>CAPS mais perto de você</T>
          <T color={c.primaryText} style={{ fontFamily: fonts.bold }}>Ver no mapa</T>
        </Pressable>
      </Card>
      <T v="small">Esta tela está sempre disponível, para todos, no botão "Preciso de ajuda agora". O Amena é um app de bem-estar e não é um serviço de emergência.</T>
    </Screen>
  );
}

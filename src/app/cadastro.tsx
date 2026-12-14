import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, Switch, TextInput, View } from 'react-native';

import { Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { PRIVACY_URL } from '@/constants';
import { useStore } from '@/data/store';
import { JOURNEYS, SOON_GOALS, type JourneyKey } from '@/domain/journeys';
import { useTheme } from '@/theme/ThemeContext';
import { fonts } from '@/theme/tokens';



type ConsentKey = 'adult' | 'health' | 'community';
const CONSENTS: { k: ConsentKey; title: string; sub: string }[] = [
  { k: 'adult', title: 'Tenho 18 anos ou mais', sub: 'Obrigatório. O Amena é para adultos.' },
  { k: 'health', title: 'Autorizo o uso dos meus dados de saúde (humor, ansiedade, sono) para personalizar meu conteúdo', sub: 'Obrigatório para o check-in funcionar.' },
  { k: 'community', title: 'Autorizo publicar relatos anônimos na comunidade', sub: 'Opcional. Só vale se você usar a comunidade.' },
];

export default function Cadastro() {
  const { c } = useTheme();
  const { completeOnboarding } = useStore();
  const [name, setName] = useState('');
  const [journey, setJourney] = useState<JourneyKey | null>(null);
  const [consents, setConsents] = useState({ adult: false, health: false, community: false });
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bio, setBio] = useState(false);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]).then(([h, e]) => {
      setBioAvailable(h && e);
      setBio(h && e);
    });
  }, []);

  const ok = consents.adult && consents.health && !!journey && name.trim().length > 0;
  const missing = [!name.trim() && 'seu nome', !journey && 'um objetivo', !(consents.adult && consents.health) && 'os dois itens obrigatórios'].filter(Boolean).join(', ');

  const submit = () => {
    setTried(true);
    if (!ok || !journey) return;
    completeOnboarding({ name, journey, consents, biometricLock: bio });
    router.replace('/checkin');
  };

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <T v="title">Vamos nos conhecer</T>
        <T color={c.ink2}>Isso ajuda a montar a sua jornada.</T>
      </View>

      <Card>
        <T v="h3">Como podemos te chamar?</T>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Seu primeiro nome ou apelido"
          placeholderTextColor={c.muted}
          autoComplete="given-name"
          maxLength={40}
          accessibilityLabel="Como podemos te chamar"
          style={{ minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: c.line, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 16, color: c.ink, backgroundColor: c.bg }}
        />
      </Card>

      <Card>
        <T v="h3">Qual é o seu primeiro objetivo?</T>
        <T v="small">Ele vira uma jornada de 8 semanas, em 4 fases. Depois você escolhe a próxima.</T>
        <Row style={{ marginTop: 4 }}>
          {JOURNEYS.map((j) => (
            <Chip key={j.key} label={j.goal} selected={journey === j.key} onPress={() => setJourney(j.key)} />
          ))}
        </Row>
        <T v="small">Em breve: {SOON_GOALS.join(', ')}.</T>
      </Card>

      <Card style={{ gap: 12 }}>
        <T v="h3">Seus dados são seus</T>
        <T v="small">Nada vai para anúncios e não usamos rastreadores. Seus check-ins ficam criptografados. Você pode apagar tudo quando quiser.</T>
        {CONSENTS.map((cs) => {
          const on = consents[cs.k];
          return (
            <Pressable
              key={cs.k}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => setConsents((p) => ({ ...p, [cs.k]: !p[cs.k] }))}
              style={{ flexDirection: 'row', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: on ? c.primary : c.line }}>
              <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: on ? c.primary : c.muted, backgroundColor: on ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on && <T style={{ color: '#FFFFFF', fontFamily: fonts.extrabold, fontSize: 15, lineHeight: 18 }}>✓</T>}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T style={{ fontFamily: fonts.semibold }}>{cs.title}</T>
                <T v="small">{cs.sub}</T>
              </View>
            </Pressable>
          );
        })}
        <T v="small">
          Leia a{' '}
          <T v="small" color={c.primaryText} style={{ fontFamily: fonts.bold }} onPress={() => Linking.openURL(PRIVACY_URL)}>
            Política de Privacidade
          </T>
          . Você pode retirar cada autorização depois, em Você › Privacidade.
        </T>
      </Card>

      {bioAvailable && (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <T v="h3">Proteger com Face ID ou digital</T>
            <T v="small">Ninguém abre seu app sem você.</T>
          </View>
          <Switch value={bio} onValueChange={setBio} trackColor={{ true: c.primary }} accessibilityLabel="Proteger com Face ID ou digital" />
        </Card>
      )}

      <Button title="Continuar para o check-in" onPress={submit} disabled={tried && !ok} />
      {tried && !ok && (
        <T v="small" color={c.accentText} style={{ textAlign: 'center' }}>
          Falta: {missing}.
        </T>
      )}
    </Screen>
  );
}

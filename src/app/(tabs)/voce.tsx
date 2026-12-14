import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Switch, TextInput, View } from 'react-native';

import { Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { PRIVACY_URL } from '@/constants';
import { useStore } from '@/data/store';
import { journeyByKey } from '@/domain/journeys';
import { useTheme } from '@/theme/ThemeContext';
import { fonts, type ThemeMode } from '@/theme/tokens';

const MODES: [ThemeMode, string][] = [
  ['auto', 'Automático'],
  ['day', 'Dia'],
  ['night', 'Noite'],
];

export default function Voce() {
  const { c } = useTheme();
  const { data, updateSettings, setCommunityConsent, withdrawHealthConsent, grantHealthConsent, wipeAll } = useStore();
  const [contactName, setContactName] = useState(data.settings.trustedContact?.name ?? '');
  const [contactPhone, setContactPhone] = useState(data.settings.trustedContact?.phone ?? '');
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [confirmHealth, setConfirmHealth] = useState(false);
  const input = { minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: c.line, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 16, color: c.ink, backgroundColor: c.bg };
  const contactSaved = data.settings.trustedContact?.name === contactName.trim() && data.settings.trustedContact?.phone === contactPhone.trim();

  return (
    <Screen>
      <T v="title">{data.profile?.name}</T>
      <T color={c.ink2}>Jornada: {data.profile ? journeyByKey(data.profile.journey).title : ''}</T>

      <Card>
        <T v="h3">Aparência</T>
        <T v="small">No automático, o app fica em "Noite serena" das 19h às 6h.</T>
        <Row>
          {MODES.map(([m, l]) => (
            <Chip key={m} label={l} selected={data.settings.themeMode === m} onPress={() => updateSettings({ themeMode: m })} />
          ))}
        </Row>
      </Card>

      <Card>
        <T v="h3">Contato de confiança</T>
        <T v="small">Aparece no botão "Preciso de ajuda agora". Fica só no seu celular.</T>
        <TextInput value={contactName} onChangeText={setContactName} placeholder="Nome" placeholderTextColor={c.muted} style={input} accessibilityLabel="Nome do contato de confiança" />
        <TextInput value={contactPhone} onChangeText={setContactPhone} placeholder="Telefone com DDD" placeholderTextColor={c.muted} keyboardType="phone-pad" style={input} accessibilityLabel="Telefone do contato de confiança" />
        <Button
          title={contactSaved && data.settings.trustedContact ? 'Salvo' : 'Salvar contato'}
          kind="secondary"
          disabled={!contactName.trim() || contactPhone.replace(/\D/g, '').length < 8 || contactSaved}
          onPress={() => updateSettings({ trustedContact: { name: contactName.trim(), phone: contactPhone.trim() } })}
        />
      </Card>

      <Card style={{ gap: 12 }}>
        <T v="h3">Privacidade</T>
        {Platform.OS !== 'web' && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <T style={{ flex: 1 }}>Proteger com Face ID ou digital</T>
            <Switch value={data.settings.biometricLock} onValueChange={(v) => updateSettings({ biometricLock: v })} trackColor={{ true: c.primary }} accessibilityLabel="Proteger com Face ID ou digital" />
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <T style={{ flex: 1 }}>Relatos anônimos na comunidade</T>
          <Switch value={data.consents.community} onValueChange={setCommunityConsent} trackColor={{ true: c.primary }} accessibilityLabel="Autorizar relatos anônimos na comunidade" />
        </View>
        <View style={{ gap: 6 }}>
          <T>Uso dos dados de saúde: {data.consents.health ? 'autorizado' : 'retirado'}</T>
          {data.consents.health ? (
            confirmHealth ? (
              <>
                <T v="small">O check-in fica desligado e os check-ins salvos são apagados. Continuar?</T>
                <Row>
                  <Button title="Retirar e apagar" kind="danger" onPress={() => { withdrawHealthConsent(); setConfirmHealth(false); }} />
                  <Button title="Cancelar" kind="ghost" onPress={() => setConfirmHealth(false)} />
                </Row>
              </>
            ) : (
              <Button title="Retirar autorização" kind="secondary" onPress={() => setConfirmHealth(true)} />
            )
          ) : (
            <>
              <T v="small">Autorizo o uso dos meus dados de saúde (humor, ansiedade, sono) para personalizar meu conteúdo.</T>
              <Button title="Autorizar" kind="secondary" onPress={grantHealthConsent} />
            </>
          )}
        </View>
        <T v="small" color={c.primaryText} style={{ fontFamily: fonts.bold }} onPress={() => Linking.openURL(PRIVACY_URL)} accessibilityRole="link">
          Política de Privacidade
        </T>
      </Card>

      <Card style={{ gap: 10 }}>
        <T v="h3">Apagar todos os meus dados</T>
        <T v="small">Apaga check-ins, plantas, contato e configurações deste celular. Não dá para desfazer.</T>
        {confirmWipe ? (
          <Row>
            <Button title="Sim, apagar tudo" kind="danger" onPress={async () => { await wipeAll(); router.replace('/boas-vindas'); }} />
            <Button title="Cancelar" kind="ghost" onPress={() => setConfirmWipe(false)} />
          </Row>
        ) : (
          <Button title="Apagar meus dados" kind="secondary" onPress={() => setConfirmWipe(true)} />
        )}
      </Card>
      <T v="small" style={{ textAlign: 'center' }}>Amena · versão de desenvolvimento</T>
    </Screen>
  );
}

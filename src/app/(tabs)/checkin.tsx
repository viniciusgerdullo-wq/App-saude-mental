import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Card, Chip, Row, Screen, T } from '@/components/ui';
import { useStore } from '@/data/store';
import { ACTIVITIES, canSubmit, dateKey, ENERGY_LABELS, FEELINGS, HOURS_LABELS, missingFields, MOOD_LABELS, shouldAskRisk, SLEEP_LABELS, type Draft } from '@/domain/checkin';
import { useTheme } from '@/theme/ThemeContext';
import { fonts } from '@/theme/tokens';

const MOOD_DOTS = ['#8A4527', '#E3B18F', '#D8D2C6', '#9CC5BC', '#2E6B64'];

export default function CheckInScreen() {
  const { c } = useTheme();
  const { data, saveCheckIn } = useStore();
  const today = dateKey();
  const existing = data.checkins[today];
  const [d, setD] = useState<Draft>(existing ?? { activities: [], feelings: [] });
  const set = (p: Draft) => setD((x) => ({ ...x, ...p }));
  const toggle = (k: 'activities' | 'feelings', v: string) => setD((x) => ({ ...x, [k]: x[k]?.includes(v) ? x[k]!.filter((i) => i !== v) : [...(x[k] ?? []), v] }));
  const askRisk = shouldAskRisk(d);
  const missing = missingFields(d);
  const name = data.profile?.name;

  if (!data.consents.health) {
    return (
      <Screen>
        <T v="title">Check-in pausado</T>
        <T color={c.ink2}>Você retirou a autorização para usar dados de saúde, então o check-in fica desligado. Para voltar a usar, autorize de novo em Você › Privacidade.</T>
        <Button title="Ir para Privacidade" onPress={() => router.navigate('/voce')} />
      </Screen>
    );
  }

  const submit = () => {
    if (!canSubmit(d)) return;
    saveCheckIn({
      date: today,
      mood: d.mood!,
      anxiety: d.anxiety!,
      hours: d.hours!,
      sleep: d.sleep!,
      energy: d.energy!,
      activities: d.activities ?? [],
      feelings: d.feelings ?? [],
      risk: askRisk ? (d.risk ?? null) : null,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
    if (askRisk && d.risk) {
      router.navigate('/hoje');
      router.push('/ajuda');
    } else {
      router.navigate({ pathname: '/hoje', params: { novo: existing ? '0' : '1' } });
    }
  };

  const raw = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const dateLabel = raw.charAt(0).toUpperCase() + raw.slice(1);

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <T v="small">{dateLabel} · leva 30 segundos</T>
        <T v="title">Como você está hoje{name ? `, ${name}` : ''}?</T>
      </View>

      <Card>
        <T v="h3">Humor</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {MOOD_LABELS.map((l, i) => {
            const on = d.mood === i;
            return (
              <Pressable key={l} accessibilityRole="button" accessibilityLabel={l} accessibilityState={{ selected: on }} onPress={() => set({ mood: i })} style={{ alignItems: 'center', gap: 6, width: 62 }}>
                <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: MOOD_DOTS[i], borderWidth: 3, borderColor: on ? c.primaryText : 'transparent', transform: [{ scale: on ? 1.15 : d.mood == null ? 1 : 0.88 }], opacity: d.mood == null || on ? 1 : 0.6 }} />
                <T v="small" color={on ? c.ink : c.muted} style={{ textAlign: 'center', fontFamily: on ? fonts.bold : fonts.regular }}>
                  {l}
                </T>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T v="h3">Ansiedade</T>
          <T v="h3" color={c.primaryText}>{d.anxiety == null ? 'toque' : `${d.anxiety}/10`}</T>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {Array.from({ length: 11 }, (_, i) => {
            const on = d.anxiety === i;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Ansiedade ${i} de 10`} accessibilityState={{ selected: on }} onPress={() => set({ anxiety: i })} hitSlop={4} style={{ width: 28, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.primary : d.anxiety != null && i < d.anxiety ? c.tint : c.chip }}>
                <T v="small" color={on ? c.onPrimary : c.ink2} style={{ fontFamily: fonts.bold }}>
                  {i}
                </T>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T v="small">0 · nenhuma</T>
          <T v="small">10 · muito alta</T>
        </View>
      </Card>

      <Card>
        <T v="h3">Quantas horas você dormiu?</T>
        <Row>{HOURS_LABELS.map((l, i) => <Chip key={l} label={l} selected={d.hours === i} onPress={() => set({ hours: i })} />)}</Row>
        <T v="h3" style={{ marginTop: 6 }}>E a qualidade?</T>
        <Row>{SLEEP_LABELS.map((l, i) => <Chip key={l} label={l} selected={d.sleep === i} onPress={() => set({ sleep: i })} />)}</Row>
      </Card>

      <Card>
        <T v="h3">Energia</T>
        <Row>{ENERGY_LABELS.map((l, i) => <Chip key={l} label={l} selected={d.energy === i} onPress={() => set({ energy: i })} />)}</Row>
      </Card>

      <Card>
        <T v="h3">O que fez parte do seu dia?</T>
        <T v="small">Opcional. Com o tempo, mostramos o que afeta o seu humor.</T>
        <Row>{ACTIVITIES.map((a) => <Chip key={a} label={a} selected={!!d.activities?.includes(a)} onPress={() => toggle('activities', a)} />)}</Row>
        <T v="h3" style={{ marginTop: 6 }}>Algo mais?</T>
        <Row>{FEELINGS.map((f) => <Chip key={f} label={f} selected={!!d.feelings?.includes(f)} onPress={() => toggle('feelings', f)} />)}</Row>
      </Card>

      {askRisk && (
        <Card style={{ backgroundColor: c.warm, gap: 10 }}>
          <T color={c.ink2}>Percebemos que hoje está pesado. Queremos cuidar de você.</T>
          <T v="h3">Você teve pensamentos de se ferir ou de não querer viver?</T>
          <Row>
            <Chip label="Não" selected={d.risk === false} onPress={() => set({ risk: false })} />
            <Chip label="Sim" tone="risk" selected={d.risk === true} onPress={() => set({ risk: true })} />
          </Row>
        </Card>
      )}

      <Button title={existing ? 'Atualizar meu dia' : 'Ver meu dia'} onPress={submit} disabled={!canSubmit(d)} />
      {!canSubmit(d) && (
        <T v="small" style={{ textAlign: 'center' }}>
          {missing.length ? `Falta responder: ${missing.join(', ')}` : 'Responda a última pergunta'}
        </T>
      )}
    </Screen>
  );
}

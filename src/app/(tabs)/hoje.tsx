import { router, useLocalSearchParams } from 'expo-router';
import { Linking, View } from 'react-native';

import { Plant } from '@/components/Plant';
import { Button, Card, Disclaimer, Rise, Screen, T } from '@/components/ui';
import { useStore } from '@/data/store';
import { dateKey, dayFocus, ENERGY_LABELS, FOCUS_LABELS, HOURS_LABELS, isRiskDay, MOOD_LABELS, PLANT_NAMES, SLEEP_LABELS, streak } from '@/domain/checkin';
import { journeyByKey, journeyWeek, PHASES, phaseIndex } from '@/domain/journeys';
import { dayPlant } from '@/domain/today';
import { useTheme } from '@/theme/ThemeContext';
import { fonts } from '@/theme/tokens';

export default function Hoje() {
  const { c } = useTheme();
  const { data } = useStore();
  const { novo } = useLocalSearchParams<{ novo?: string }>();
  const today = dateKey();
  const ch = data.checkins[today];
  const plant = dayPlant(today, data.checkins, data.watered);
  const days = streak(Object.keys(data.checkins), today);
  const profile = data.profile!;
  const jr = journeyByKey(profile.journey);
  const week = journeyWeek(profile.journeyStartedAt, jr.weeks);
  const ph = phaseIndex(week, jr.weeks);
  const raw = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const dateLabel = raw.charAt(0).toUpperCase() + raw.slice(1);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -8 }}>
        <View style={{ gap: 2, flex: 1 }}>
          <T v="small">{dateLabel}</T>
          <T v="title">Olá, {profile.name}</T>
        </View>
        {days > 0 && (
          <View style={{ alignItems: 'center', backgroundColor: c.tint, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 }}>
            <T v="h2" color={c.primaryText}>{days}</T>
            <T v="small">{days === 1 ? 'dia' : 'dias seguidos'}</T>
          </View>
        )}
      </View>

      {!ch && (
        <Rise>
          <Card style={{ alignItems: 'center', gap: 12 }}>
            <Plant level={2} sky="estrelado" waiting size={140} />
            <T v="h2" style={{ textAlign: 'center' }}>Como você está hoje?</T>
            <T style={{ textAlign: 'center' }} color={c.ink2}>
              Quando quiser, são 30 segundos. Ele escolhe o seu conteúdo e mostra a sua planta do dia.
            </T>
            <Button title="Fazer check-in" onPress={() => router.navigate('/checkin')} style={{ alignSelf: 'stretch' }} />
          </Card>
        </Rise>
      )}

      {ch && isRiskDay(ch) && (
        <Rise>
          <Card style={{ backgroundColor: c.warm, gap: 12 }}>
            <T v="h2">Hoje, o mais importante é você estar seguro(a)</T>
            <T color={c.ink2}>Por isso não mostramos conteúdos hoje. Fale com o CVV, gratuito e 24 horas, ou com o SAMU se estiver em perigo.</T>
            <Button title="Ligar 188 (CVV)" kind="danger" onPress={() => Linking.openURL('tel:188')} />
            <Button title="Ver todas as opções de ajuda" kind="secondary" onPress={() => router.push('/ajuda')} />
          </Card>
        </Rise>
      )}

      {ch && !isRiskDay(ch) && (
        <>
          {novo === '1' && (
            <Rise>
              <Card style={{ backgroundColor: c.primary }}>
                <T v="label" color={c.onPrimary}>Check-in feito{days > 1 ? ` · ${days} dias seguidos` : ''}</T>
                <T v="h3" color={c.onPrimary}>Sua planta acordou. Vamos ver como ela está?</T>
              </Card>
            </Rise>
          )}

          <Rise delay={100}>
            <Card onPress={() => router.push('/planta')} accessibilityLabel="Ver minha planta do dia" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Plant level={plant.level} sky={plant.sky} watered={plant.watered} size={96} />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="label">Sua planta hoje</T>
                <T v="h3">{PLANT_NAMES[plant.level]}</T>
                <T v="small">{plant.watered ? 'Regada hoje. Toque para ver.' : 'Faça um exercício para regar. Toque para ver.'}</T>
              </View>
            </Card>
          </Rise>

          <Rise delay={180}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T v="h3">Seu check-in</T>
                <T color={c.primaryText} style={{ fontFamily: fonts.bold }} onPress={() => router.navigate('/checkin')} accessibilityRole="button">
                  Editar
                </T>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {[`Humor: ${MOOD_LABELS[ch.mood]}`, `Ansiedade ${ch.anxiety}/10`, `Sono ${HOURS_LABELS[ch.hours]}, ${SLEEP_LABELS[ch.sleep].toLowerCase()}`, `Energia ${ENERGY_LABELS[ch.energy].toLowerCase()}`].map((t) => (
                  <View key={t} style={{ backgroundColor: c.chip, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}>
                    <T v="small" color={c.ink2}>{t}</T>
                  </View>
                ))}
              </View>
            </Card>
          </Rise>

          <Rise delay={260} style={{ gap: 10 }}>
            <T v="h2">Para você hoje</T>
            <T color={c.ink2}>Hoje o foco é {dayFocus(ch).slice(0, 2).map((f) => FOCUS_LABELS[f]).join(' e ')}.</T>
            <Card onPress={() => router.push('/respiracao')} style={{ backgroundColor: c.tint }}>
              <T v="label">Exercício · 2 min</T>
              <T v="h3">Respiração para acalmar</T>
              <T v="small">{plant.watered ? 'Feito hoje. Pode repetir quando quiser.' : 'Também rega a sua planta.'}</T>
            </Card>
            <Card>
              <T v="label">Vídeo do dia</T>
              <T v="h3">Os vídeos do Dr. Vinícius e da equipe entram na próxima etapa</T>
              <T v="small">Vão ser escolhidos pelo seu check-in e pela fase da sua jornada, sem repetir em 30 dias.</T>
            </Card>
          </Rise>
        </>
      )}

      <Card onPress={() => router.navigate('/aprender')}>
        <T v="label">Sua jornada · semana {week} de {jr.weeks}</T>
        <T v="h3">{jr.title}</T>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
          {PHASES.map((p, i) => (
            <View key={p.name} style={{ flex: 1, gap: 4 }}>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: i <= ph ? c.primary : c.line }} />
              <T v="small" color={i === ph ? c.ink : c.muted} style={{ fontFamily: i === ph ? fonts.bold : fonts.regular }}>{p.name}</T>
            </View>
          ))}
        </View>
        <T v="small">Fase atual: {PHASES[ph].name}. {PHASES[ph].desc}</T>
      </Card>

      <Disclaimer />
    </Screen>
  );
}

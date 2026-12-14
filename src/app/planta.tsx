import { router } from 'expo-router';
import { View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Plant } from '@/components/Plant';
import { Button, Card, HelpButton, Rise, Screen, T } from '@/components/ui';
import { useStore } from '@/data/store';
import { addDays, dateKey, ENERGY_LABELS, isRiskDay, MOOD_LABELS, PLANT_MESSAGES, PLANT_NAMES, SKY_NAMES } from '@/domain/checkin';
import { dayPlant } from '@/domain/today';
import { useTheme } from '@/theme/ThemeContext';
import { fonts } from '@/theme/tokens';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export default function Planta() {
  const { c } = useTheme();
  const { data } = useStore();
  const today = dateKey();
  const p = dayPlant(today, data.checkins, data.watered);
  const ch = p.checkin;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((d) => dayPlant(d, data.checkins, data.watered));

  return (
    <Screen help={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BackButton />
        <HelpButton />
      </View>

      {!ch || isRiskDay(ch) ? (
        <Card style={{ alignItems: 'center', gap: 12 }}>
          <Plant level={2} sky="estrelado" waiting size={180} />
          <T v="h2" style={{ textAlign: 'center' }}>{ch ? 'Hoje a planta descansa' : 'Sua planta espera o check-in'}</T>
          <T color={c.ink2} style={{ textAlign: 'center' }}>{ch ? 'Hoje o importante é você. A planta não cobra nada.' : 'Ela é o retrato do seu dia e nunca murcha por falta de check-in.'}</T>
          {!ch && <Button title="Fazer check-in" onPress={() => router.navigate('/checkin')} style={{ alignSelf: 'stretch' }} />}
        </Card>
      ) : (
        <>
          <Rise style={{ alignItems: 'center', gap: 10 }}>
            <Plant level={p.level} sky={p.sky} watered={p.watered} size={250} />
            <T v="title" style={{ textAlign: 'center' }}>{PLANT_NAMES[p.level]}</T>
            <T color={c.ink2} style={{ textAlign: 'center' }}>{PLANT_MESSAGES[p.level]}</T>
          </Rise>

          <Card>
            <T v="h3">O que formou a planta hoje</T>
            {[
              ['Humor', MOOD_LABELS[ch.mood], 'forma a planta'],
              ['Ansiedade', `${ch.anxiety}/10`, 'forma a planta'],
              ['Energia', ENERGY_LABELS[ch.energy], 'forma a planta'],
              ['Sono', SKY_NAMES[p.sky], 'forma o céu'],
            ].map(([k, v, w]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: c.line, paddingTop: 8 }}>
                <T>
                  {k} <T v="small">· {w}</T>
                </T>
                <T style={{ fontFamily: fonts.bold }}>{v}</T>
              </View>
            ))}
          </Card>

          {!p.watered && (
            <Card style={{ backgroundColor: c.tint }}>
              <T v="h3">Quer regar a sua planta?</T>
              <T v="small">Um exercício de 2 minutos ou o vídeo do dia rega a planta e ela sobe um estado.</T>
              <Button title="Fazer respiração de 2 min" onPress={() => router.push('/respiracao')} />
            </Card>
          )}
        </>
      )}

      <Card>
        <T v="h3">Seu jardim da semana</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {week.map((d) => {
            const [y, m, dd] = d.date.split('-').map(Number);
            const isToday = d.date === today;
            const rest = d.checkin && isRiskDay(d.checkin);
            return (
              <View key={d.date} style={{ alignItems: 'center', gap: 4 }}>
                <Plant level={d.level} sky={d.sky} watered={d.watered} waiting={d.waiting || !!rest} size={40} animated={false} />
                <T v="small" color={isToday ? c.primaryText : c.muted} style={{ fontFamily: isToday ? fonts.bold : fonts.regular }}>
                  {isToday ? 'Hoje' : WEEKDAYS[new Date(y, m - 1, dd).getDay()]}
                </T>
              </View>
            );
          })}
        </View>
        <T v="small">Em breve: compartilhar o jardim no Instagram (só as plantas, nunca as suas respostas).</T>
      </Card>
    </Screen>
  );
}

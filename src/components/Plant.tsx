// Plantinha do dia: personagem original do Amena. Nunca morre, nunca culpa.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { PLANT_NAMES, type PlantLevel, type Sky } from '@/domain/checkin';

const SKIES: Record<Sky, string> = { estrelado: '#2F3A5C', nublado: '#DCE2E8', chuvoso: '#B4C0CD' };
const GROUNDS: Record<Sky, string> = { estrelado: '#3E4A70', nublado: '#C9CDD2', chuvoso: '#9FAAB6' };
const MOUTHS = ['M-6 11q6-4 12 0', 'M-6 10h12', 'M-6 9q6 6 12 0', 'M-7 8q7 8 14 0', 'M-8 7q8 10 16 0'];

type Props = { level: PlantLevel; sky: Sky; watered?: boolean; waiting?: boolean; size?: number; animated?: boolean };

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

function useLoop(enabled: boolean, duration: number) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) {
      v.setValue(0.5);
      return;
    }
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: duration / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: duration / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [enabled, duration, v]);
  return v;
}

export function Plant({ level, sky, watered = false, waiting = false, size = 200, animated = true }: Props) {
  const reduce = useReduceMotion();
  const move = animated && !reduce;
  const sway = useLoop(move, level === 0 ? 7000 : level >= 3 ? 4000 : 5000);
  const drop = useLoop(move && watered && !waiting, 1600);
  const amp = level === 0 ? 1 : 2.5;
  const rotate = sway.interpolate({ inputRange: [0, 1], outputRange: [`-${amp}deg`, `${amp}deg`] });
  const dropY = drop.interpolate({ inputRange: [0, 1], outputRange: [-size * 0.1, size * 0.06] });
  const dropOpacity = drop.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] });

  const skyColor = waiting ? '#EDE7DD' : SKIES[sky];
  const ground = waiting ? '#DDD5C8' : GROUNDS[sky];
  const label = waiting ? 'Plantinha esperando o check-in' : `Plantinha do dia: ${PLANT_NAMES[level].toLowerCase()}, céu ${sky}`;
  const layer = { width: size, height: size, position: 'absolute' as const };

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size, opacity: waiting ? 0.6 : 1 }}>
      {/* céu */}
      <Svg style={layer} viewBox="0 0 200 200">
        <Rect width={200} height={200} rx={40} fill={skyColor} />
        {!waiting && sky === 'estrelado' && (
          <G fill="#F3E9C6">
            <Circle cx={156} cy={40} r={15} />
            <Circle cx={164} cy={34} r={13} fill={skyColor} />
            <Circle cx={36} cy={34} r={2.2} />
            <Circle cx={64} cy={56} r={1.7} />
            <Circle cx={120} cy={22} r={1.9} />
            <Circle cx={28} cy={78} r={1.5} />
            <Circle cx={176} cy={84} r={1.6} />
            <Circle cx={140} cy={64} r={1.3} />
          </G>
        )}
        {!waiting && sky === 'nublado' && (
          <G>
            <Circle cx={46} cy={44} r={13} fill="#FFFFFF" />
            <Circle cx={64} cy={36} r={17} fill="#FFFFFF" />
            <Circle cx={84} cy={44} r={12} fill="#FFFFFF" />
            <Rect x={34} y={42} width={60} height={14} rx={7} fill="#FFFFFF" />
            <Circle cx={140} cy={60} r={11} fill="#F4F6F8" />
            <Circle cx={156} cy={53} r={14} fill="#F4F6F8" />
            <Circle cx={172} cy={60} r={10} fill="#F4F6F8" />
            <Rect x={130} y={58} width={52} height={12} rx={6} fill="#F4F6F8" />
          </G>
        )}
        {!waiting && sky === 'chuvoso' && (
          <G>
            <G fill="#EEF1F4">
              <Circle cx={132} cy={40} r={15} />
              <Circle cx={152} cy={32} r={19} />
              <Circle cx={172} cy={42} r={13} />
              <Rect x={120} y={40} width={64} height={15} rx={7} />
              <Circle cx={40} cy={44} r={11} />
              <Circle cx={56} cy={38} r={14} />
              <Rect x={30} y={44} width={40} height={12} rx={6} />
            </G>
            <Path d="M136 66l-3 8M152 68l-3 8M168 66l-3 8M44 64l-3 8M60 66l-3 8" stroke="#6F8296" strokeWidth={3} strokeLinecap="round" />
          </G>
        )}
        <Ellipse cx={100} cy={186} rx={66} ry={9} fill={ground} />
      </Svg>

      {/* gotas de rega */}
      {watered && !waiting && (
        <Animated.View style={[layer, { opacity: move ? dropOpacity : 1, transform: [{ translateY: move ? dropY : 0 }] }]}>
          <Svg width={size} height={size} viewBox="0 0 200 200">
            <Path d="M56 98c0 4-3 6-6 6s-6-2-6-6c0-4 6-10 6-10s6 6 6 10zM154 108c0 4-3 6-6 6s-6-2-6-6c0-4 6-10 6-10s6 6 6 10z" fill="#7FB3D9" />
          </Svg>
        </Animated.View>
      )}

      {/* planta, balançando a partir da terra do vaso */}
      <Animated.View style={[layer, { transformOrigin: '50% 60.5%', transform: [{ rotate }] }]}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <PlantShape level={level} />
        </Svg>
      </Animated.View>

      {/* vaso com rostinho */}
      <Svg style={layer} viewBox="0 0 200 200">
        <Rect x={56} y={118} width={88} height={14} rx={6} fill="#B96A42" />
        <Path d="M62 132h76l-8 52H70z" fill="#C9774E" />
        <G transform="translate(100 154)">
          {level >= 2 ? (
            <G fill="#3B2418">
              <Circle cx={-12} cy={0} r={4} />
              <Circle cx={12} cy={0} r={4} />
            </G>
          ) : (
            <Path d="M-17 2q5 4 10 0M7 2q5 4 10 0" stroke="#3B2418" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          )}
          <Path d={MOUTHS[level]} stroke="#3B2418" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <Circle cx={-21} cy={8} r={5} fill="#F2C9A8" />
          <Circle cx={21} cy={8} r={5} fill="#F2C9A8" />
        </G>
      </Svg>
    </View>
  );
}

function PlantShape({ level }: { level: PlantLevel }) {
  switch (level) {
    case 0:
      return (
        <G>
          <Path d="M100 121c0-16 3-24 14-29" stroke="#8FA36B" strokeWidth={5} fill="none" strokeLinecap="round" />
          <Path d="M104 106c-3 10-9 15-17 16c1-8 7-13 17-16z" fill="#B5BE8A" />
          <Path d="M114 92c8 4 12 11 11 19c-8-3-11-10-11-19z" fill="#B5BE8A" />
        </G>
      );
    case 1:
      return (
        <G>
          <Path d="M100 121V94" stroke="#6FA06F" strokeWidth={5} strokeLinecap="round" />
          <Path d="M100 104c-12 1-20-3-24-12c11-2 20 2 24 12z" fill="#9DBA7E" />
          <Path d="M100 100c12 1 20-3 24-12c-11-2-20 2-24 12z" fill="#9DBA7E" />
        </G>
      );
    case 2:
      return (
        <G>
          <Path d="M100 121V74" stroke="#5E9B6B" strokeWidth={5} strokeLinecap="round" />
          <Path d="M100 106c-14-2-22-10-24-20c12 0 22 6 24 20z" fill="#7DBE8A" />
          <Path d="M100 102c14-2 22-10 24-20c-12 0-22 6-24 20z" fill="#7DBE8A" />
          <Path d="M100 84c-12-2-18-9-20-17c10 0 18 5 20 17z" fill="#9CCF9F" />
          <Path d="M100 80c12-2 18-9 20-17c-10 0-18 5-20 17z" fill="#9CCF9F" />
          <Circle cx={80} cy={92} r={2.5} fill="#FFFFFF" />
          <Circle cx={120} cy={88} r={2.5} fill="#FFFFFF" />
        </G>
      );
    case 3:
      return (
        <G>
          <Path d="M100 121V50" stroke="#4F8C5E" strokeWidth={6} strokeLinecap="round" />
          <Path d="M100 112c-18-2-28-12-30-25c15 0 28 8 30 25z" fill="#6FB07E" />
          <Path d="M100 108c18-2 28-12 30-25c-15 0-28 8-30 25z" fill="#6FB07E" />
          <Path d="M100 88c-15-2-23-10-25-21c12 0 23 7 25 21z" fill="#7DBE8A" />
          <Path d="M100 84c15-2 23-10 25-21c-12 0-23 7-25 21z" fill="#7DBE8A" />
          <Path d="M100 66c-11-2-17-8-18-16c9 0 17 5 18 16z" fill="#9CCF9F" />
          <Path d="M100 62c11-2 17-8 18-16c-9 0-17 5-18 16z" fill="#9CCF9F" />
          <Ellipse cx={100} cy={42} rx={7} ry={10} fill="#E9A285" />
        </G>
      );
    default:
      return (
        <G>
          <Path d="M100 121V82M100 98l-14-12M100 92l13-11" stroke="#8A5A3A" strokeWidth={7} strokeLinecap="round" />
          <Circle cx={100} cy={58} r={34} fill="#6FB07E" />
          <Circle cx={70} cy={74} r={24} fill="#7DBE8A" />
          <Circle cx={130} cy={74} r={24} fill="#7DBE8A" />
          <Circle cx={86} cy={44} r={20} fill="#7DBE8A" />
          <Circle cx={116} cy={44} r={20} fill="#7DBE8A" />
          <G fill="#F2C9A8">
            <Circle cx={84} cy={56} r={5} />
            <Circle cx={112} cy={40} r={5} />
            <Circle cx={124} cy={72} r={5} />
            <Circle cx={68} cy={80} r={5} />
            <Circle cx={100} cy={74} r={5} />
            <Circle cx={138} cy={58} r={4} />
            <Circle cx={96} cy={30} r={4} />
          </G>
          <Path d="M30 92l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z" fill="#F2B866" />
        </G>
      );
  }
}


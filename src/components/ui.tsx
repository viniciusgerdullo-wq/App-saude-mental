import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { useTheme } from '@/theme/ThemeContext';
import { fonts, radius } from '@/theme/tokens';

type Variant = 'title' | 'h2' | 'h3' | 'body' | 'small' | 'label';

const variants: Record<Variant, TextStyle> = {
  title: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 34 },
  h2: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 27 },
  h3: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.extrabold, fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
};

export function T({ v = 'body', color, style, ...p }: TextProps & { v?: Variant; color?: string }) {
  const { c } = useTheme();
  const base = v === 'small' ? c.muted : v === 'label' ? c.primaryText : c.ink;
  return <Text {...p} style={[variants[v], { color: color ?? base }, style]} />;
}

export function Button({ title, onPress, kind = 'primary', disabled, style }: { title: string; onPress?: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'danger'; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const bg = kind === 'primary' ? c.primary : kind === 'danger' ? c.accent : kind === 'secondary' ? c.card : 'transparent';
  const fg = kind === 'primary' || kind === 'danger' ? c.onPrimary : kind === 'secondary' ? c.primaryText : c.primaryText;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, borderColor: kind === 'secondary' ? c.line : 'transparent', opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: fg }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, tone }: { label: string; selected: boolean; onPress: () => void; tone?: 'risk' }) {
  const { c } = useTheme();
  const on = selected ? (tone === 'risk' ? c.accent : c.primary) : c.card;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [s.chip, { backgroundColor: on, borderColor: selected ? on : c.line, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: selected ? c.onPrimary : c.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style, onPress, accessibilityLabel }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const st = [s.card, { backgroundColor: c.card }, style];
  if (!onPress) return <View style={st}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [st, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      {children}
    </Pressable>
  );
}

/** Entrada suave (sobe e aparece). */
export function Rise({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 450, delay, useNativeDriver: true }).start();
  }, [v, delay]);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }, style]}>{children}</Animated.View>;
}

export function HelpButton({ light }: { light?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Preciso de ajuda agora"
      onPress={() => router.push('/ajuda')}
      hitSlop={8}
      style={({ pressed }) => [s.help, { backgroundColor: light ? 'rgba(255,255,255,0.92)' : c.card, borderColor: c.accent, transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 13, color: light ? '#A2401F' : c.accentText }}>Preciso de ajuda agora</Text>
    </Pressable>
  );
}

export function Disclaimer() {
  return (
    <T v="small" style={{ textAlign: 'center', marginTop: 8 }}>
      Conteúdo educativo. Não substitui consulta, diagnóstico ou tratamento. Emergência: 188 (CVV) ou 192 (SAMU).
    </T>
  );
}

/** Tela padrão: fundo do tema, rolagem e botão de ajuda sempre visível no topo. */
export function Screen({ children, help = true, scroll = true, padTop = true }: { children: ReactNode; help?: boolean; scroll?: boolean; padTop?: boolean }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const content = (
    <View style={{ paddingHorizontal: 20, paddingTop: padTop ? insets.top + 8 : 8, paddingBottom: 32, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
      {help && (
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <HelpButton />
        </View>
      )}
      {children}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled">{content}</ScrollView> : content}
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, style]}>{children}</View>;
}

const s = StyleSheet.create({
  btn: { minHeight: 54, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, borderWidth: 1 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.lg, padding: 18, gap: 8 },
  help: { height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

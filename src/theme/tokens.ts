// Paleta "Manhã no quintal" (dia) e "Noite serena" (noite, 19h às 6h).
export type ThemeName = 'day' | 'night';
export type ThemeMode = 'auto' | ThemeName;

export type Palette = {
  bg: string;
  card: string;
  ink: string;
  ink2: string;
  muted: string;
  primary: string; // fundo de botões
  primaryText: string; // texto/ícone na cor da marca
  primaryDark: string;
  onPrimary: string;
  tint: string;
  chip: string;
  warm: string;
  accent: string; // ajuda/crise
  accentText: string;
  line: string;
  sky: string;
};

export const palettes: Record<ThemeName, Palette> = {
  day: {
    bg: '#FFF4EA',
    card: '#FFFFFF',
    ink: '#1E2A26',
    ink2: '#34413B',
    muted: '#56635C',
    primary: '#2A7F5C',
    primaryText: '#2A7F5C',
    primaryDark: '#1E5E44',
    onPrimary: '#FFFFFF',
    tint: '#E4F3EA',
    chip: '#F7EBDD',
    warm: '#FFE6D9',
    accent: '#C4532F',
    accentText: '#A2401F',
    line: '#EAD9C8',
    sky: '#9ED8F2',
  },
  night: {
    bg: '#1A2142',
    card: '#252D55',
    ink: '#F2F0FF',
    ink2: '#DAD7F2',
    muted: '#BDB9E0',
    primary: '#6C5CE7',
    primaryText: '#B3A8FF',
    primaryDark: '#D3CCFF',
    onPrimary: '#FFFFFF',
    tint: '#2E3768',
    chip: '#2E3768',
    warm: '#3A3363',
    accent: '#C2573C',
    accentText: '#FFB49C',
    line: '#3A4377',
    sky: '#7DDCB4',
  },
};

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
};

export const radius = { sm: 12, md: 16, lg: 22, pill: 999 };

/** Noite serena entre 19h e 6h. */
export function themeForHour(hour: number): ThemeName {
  return hour >= 19 || hour < 6 ? 'night' : 'day';
}

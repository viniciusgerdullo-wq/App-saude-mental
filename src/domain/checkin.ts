// Regras do check-in e da planta do dia. Arquivo sem dependências para ser testado direto no Node.

export const MOOD_LABELS = ['Muito mal', 'Mal', 'Neutro', 'Bem', 'Muito bem'] as const;
export const HOURS_LABELS = ['< 5h', '5–6h', '6–7h', '7–8h', '8h +'] as const;
export const SLEEP_LABELS = ['Boa', 'Mais ou menos', 'Ruim'] as const;
export const ENERGY_LABELS = ['Baixa', 'Média', 'Alta'] as const;
export const ACTIVITIES = ['Exercício', 'Álcool', 'Trabalho intenso', 'Muito tempo de tela', 'Tempo com amigos', 'Natureza ou sol'] as const;
export const FEELINGS = ['Irritação', 'Tristeza', 'Falta de foco', 'Estresse', 'Sem apetite', 'Comendo demais'] as const;

export type CheckIn = {
  date: string; // AAAA-MM-DD, horário local
  mood: number; // 0 (muito mal) a 4 (muito bem)
  anxiety: number; // 0 a 10
  hours: number; // índice de HOURS_LABELS
  sleep: number; // 0 boa, 1 mais ou menos, 2 ruim
  energy: number; // 0 baixa, 1 média, 2 alta
  activities: string[];
  feelings: string[];
  risk: boolean | null; // null quando a pergunta não foi feita
  createdAt: string;
};

export type Draft = Partial<Omit<CheckIn, 'date' | 'createdAt'>>;

/** A pergunta de risco aparece só com humor muito baixo ou ansiedade alta. */
export function shouldAskRisk(d: Draft): boolean {
  return (d.mood != null && d.mood <= 1) || (d.anxiety != null && d.anxiety >= 8);
}

export function missingFields(d: Draft): string[] {
  const m: string[] = [];
  if (d.mood == null) m.push('humor');
  if (d.anxiety == null) m.push('ansiedade');
  if (d.hours == null || d.sleep == null) m.push('sono');
  if (d.energy == null) m.push('energia');
  return m;
}

export function canSubmit(d: Draft): boolean {
  return missingFields(d).length === 0 && (!shouldAskRisk(d) || d.risk != null);
}

export function isRiskDay(c: CheckIn | undefined): boolean {
  return !!c && c.risk === true;
}

// ---------- Planta do dia ----------
export type PlantLevel = 0 | 1 | 2 | 3 | 4;
export type Sky = 'estrelado' | 'nublado' | 'chuvoso';

export const PLANT_NAMES = ['Precisando de cuidado', 'Com sede', 'Regada e firme', 'Crescendo forte', 'Árvore florida'] as const;
export const PLANT_MESSAGES = [
  'Hoje sua planta está pedindo cuidado, e tudo bem. Dias assim acontecem com todo mundo.',
  'Faltou um pouco de água hoje. Um cuidado pequeno já faz diferença.',
  'Dia equilibrado. Sua planta está firme.',
  'Dia bom! Sua planta está crescendo forte.',
  'Que dia! Repare no que fez bem hoje para repetir amanhã.',
] as const;
export const SKY_NAMES: Record<Sky, string> = { estrelado: 'Céu estrelado', nublado: 'Céu nublado', chuvoso: 'Céu chuvoso' };

/** Humor + ansiedade + energia formam a planta (sem contar a rega). */
export function basePlantLevel(c: Pick<CheckIn, 'mood' | 'anxiety' | 'energy'>): PlantLevel {
  if (c.mood <= 1 || c.anxiety >= 8) return 0;
  const anxPts = c.anxiety <= 3 ? 2 : c.anxiety <= 6 ? 1 : 0;
  const pts = c.mood + anxPts + c.energy;
  if (pts <= 3) return 1;
  if (pts <= 5) return 2;
  if (pts <= 6) return 3;
  return 4;
}

/** Fazer um conteúdo do dia (vídeo ou exercício) rega a planta: +1 estado. Nunca piora. */
export function plantLevel(c: Pick<CheckIn, 'mood' | 'anxiety' | 'energy'>, watered: boolean): PlantLevel {
  const base = basePlantLevel(c);
  return (watered ? Math.min(4, base + 1) : base) as PlantLevel;
}

export function isBadSleep(c: Pick<CheckIn, 'hours' | 'sleep'>): boolean {
  return c.hours <= 1 || c.sleep === 2;
}

/** O sono forma o céu. */
export function skyFor(c: Pick<CheckIn, 'hours' | 'sleep'>): Sky {
  if (isBadSleep(c)) return 'chuvoso';
  if (c.sleep === 1 || c.hours === 2) return 'nublado';
  return 'estrelado';
}

// ---------- Foco do dia (regras do Dr. Vinícius) ----------
// Prioridade: risco > sono > ansiedade > humor > energia > dia bom.
export type Focus = 'risco' | 'sono' | 'ansiedade' | 'humor' | 'energia' | 'dia-bom';

export function dayFocus(c: CheckIn): Focus[] {
  if (c.risk === true) return ['risco'];
  const f: Focus[] = [];
  if (isBadSleep(c)) f.push('sono');
  if (c.anxiety >= 4) f.push('ansiedade');
  if (c.mood <= 2) f.push('humor');
  if (c.energy === 0) f.push('energia');
  return f.length ? f : ['dia-bom'];
}

export const FOCUS_LABELS: Record<Focus, string> = {
  risco: 'sua segurança',
  sono: 'descansar melhor',
  ansiedade: 'acalmar a ansiedade',
  humor: 'cuidar do humor',
  energia: 'recuperar a energia',
  'dia-bom': 'manter o que está dando certo',
};

// ---------- Datas e sequência ----------
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + n));
}

/** Dias seguidos com check-in até hoje (ou até ontem, se hoje ainda não foi feito). */
export function streak(dates: Iterable<string>, today: string): number {
  const set = new Set(dates);
  let cur = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(cur)) {
    n++;
    cur = addDays(cur, -1);
  }
  return n;
}

export type JourneyKey = 'ansiedade' | 'sono' | 'humor' | 'estresse';

export type Journey = { key: JourneyKey; title: string; goal: string; weeks: number; color: string; topics: [string, string, string, string] };

export const PHASES = [
  { name: 'Entender', desc: 'O que está acontecendo com você e por quê.' },
  { name: 'Praticar', desc: 'Ferramentas simples para o dia a dia.' },
  { name: 'Consolidar', desc: 'Transformar o que funciona em hábito.' },
  { name: 'Manter', desc: 'Seguir bem e saber quando pedir ajuda.' },
] as const;

// 4 jornadas no lançamento; as demais aparecem como "em breve".
export const JOURNEYS: Journey[] = [
  { key: 'ansiedade', goal: 'Ansiedade', title: 'Controlar a ansiedade', weeks: 8, color: '#7FB3A6', topics: ['O que é ansiedade e por que ela aparece', 'Respirar e ancorar no dia a dia', 'Enfrentar sem evitar', 'Plano para crises futuras'] },
  { key: 'sono', goal: 'Sono', title: 'Dormir melhor', weeks: 8, color: '#8C86C9', topics: ['Como o sono funciona', 'Rotina da noite na prática', 'Mente acelerada na cama', 'Manter as noites boas'] },
  { key: 'humor', goal: 'Humor', title: 'Sair do humor baixo', weeks: 8, color: '#E0B07A', topics: ['Tristeza, desânimo e depressão', 'Pequenos passos que movem o dia', 'Rotina, pessoas e sentido', 'Reconhecer sinais e pedir ajuda cedo'] },
  { key: 'estresse', goal: 'Estresse', title: 'Desacelerar o estresse', weeks: 8, color: '#9BB7C9', topics: ['Estresse e esgotamento', 'Pausas e limites no dia a dia', 'Trabalho sem se perder', 'Rotina que protege'] },
];

export const SOON_GOALS = ['Autoestima', 'Foco', 'Relacionamentos', 'Luto', 'Pós-parto', 'Menopausa'];

export function journeyByKey(k: JourneyKey): Journey {
  return JOURNEYS.find((j) => j.key === k) ?? JOURNEYS[0];
}

/** Semana atual (1..weeks) a partir da data de início. Depois do fim, fica na última semana (fase Manter). */
export function journeyWeek(startedAt: string, weeks: number, now: Date = new Date()): number {
  const days = Math.floor((now.getTime() - new Date(startedAt).getTime()) / 86_400_000);
  return Math.min(weeks, Math.max(1, Math.floor(days / 7) + 1));
}

export function phaseIndex(week: number, weeks: number): number {
  return Math.min(3, Math.floor(((week - 1) / weeks) * 4));
}

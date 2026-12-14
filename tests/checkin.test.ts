import { test } from 'node:test';
import assert from 'node:assert/strict';

import { basePlantLevel, canSubmit, dayFocus, plantLevel, shouldAskRisk, skyFor, streak, addDays, type CheckIn } from '../src/domain/checkin.ts';
import { journeyWeek, phaseIndex } from '../src/domain/journeys.ts';

const base: CheckIn = { date: '2026-12-14', mood: 3, anxiety: 3, hours: 3, sleep: 0, energy: 2, activities: [], feelings: [], risk: null, createdAt: '' };

test('pergunta de risco só com humor muito baixo ou ansiedade >= 8', () => {
  assert.equal(shouldAskRisk({ mood: 2, anxiety: 7 }), false);
  assert.equal(shouldAskRisk({ mood: 1, anxiety: 0 }), true);
  assert.equal(shouldAskRisk({ mood: 4, anxiety: 8 }), true);
});

test('não envia sem responder a pergunta de risco quando ela aparece', () => {
  const d = { mood: 0, anxiety: 5, hours: 2, sleep: 1, energy: 1 };
  assert.equal(canSubmit(d), false);
  assert.equal(canSubmit({ ...d, risk: false }), true);
});

test('planta: dia difícil fica em "precisando de cuidado", rega sobe 1 e nunca passa de 4', () => {
  assert.equal(basePlantLevel({ mood: 1, anxiety: 2, energy: 2 }), 0);
  assert.equal(basePlantLevel({ mood: 4, anxiety: 9, energy: 2 }), 0);
  assert.equal(basePlantLevel({ mood: 4, anxiety: 0, energy: 2 }), 4);
  assert.equal(plantLevel({ mood: 4, anxiety: 0, energy: 2 }, true), 4);
  assert.equal(plantLevel({ mood: 2, anxiety: 5, energy: 0 }, true), 2);
});

test('céu pelo sono', () => {
  assert.equal(skyFor({ hours: 0, sleep: 0 }), 'chuvoso');
  assert.equal(skyFor({ hours: 3, sleep: 2 }), 'chuvoso');
  assert.equal(skyFor({ hours: 2, sleep: 0 }), 'nublado');
  assert.equal(skyFor({ hours: 4, sleep: 0 }), 'estrelado');
});

test('risco tem prioridade sobre tudo', () => {
  assert.deepEqual(dayFocus({ ...base, mood: 0, risk: true }), ['risco']);
  assert.deepEqual(dayFocus({ ...base, hours: 0, anxiety: 6 }), ['sono', 'ansiedade']);
  assert.deepEqual(dayFocus(base), ['dia-bom']);
});

test('sequência de dias conta até ontem se hoje ainda não teve check-in', () => {
  const t = '2026-12-14';
  assert.equal(streak([t, addDays(t, -1), addDays(t, -2)], t), 3);
  assert.equal(streak([addDays(t, -1), addDays(t, -2)], t), 2);
  assert.equal(streak([addDays(t, -2)], t), 0);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('semana e fase da jornada', () => {
  const start = new Date(2026, 11, 1).toISOString();
  assert.equal(journeyWeek(start, 8, new Date(2026, 11, 3)), 1);
  assert.equal(journeyWeek(start, 8, new Date(2026, 11, 15)), 3);
  assert.equal(journeyWeek(start, 8, new Date(2027, 5, 1)), 8);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((w) => phaseIndex(w, 8)), [0, 0, 1, 1, 2, 2, 3, 3]);
});

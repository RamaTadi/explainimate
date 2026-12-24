'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: old keys (people) accent when moving · old values (teams) info · the finished lists success · the overwritten people danger
 */

const CODE = 'def invert(d):\n    result = {}\n    for key, value in d.items():\n        if value not in result:\n            result[value] = []\n        result[value].append(key)\n    return result';
const PAIRS: [string, string][] = [['Mia', 'data'], ['Omar', 'web'], ['Li', 'data'], ['Zoe', 'app'], ['Raj', 'web']];
const TEAMS = ['data', 'web', 'app'];
/** Step at which each team gets its list. */
const BORN = [1, 2, 4];
const KX = 110;
const VX = 290;
const py = (i: number) => 460 + i * 60;
const TX = 540;
const sx = (n: number) => 695 + n * 125;
const ty = (t: string) => 490 + TEAMS.indexOf(t) * 88;
/** Place of pair i inside its team's list. */
const place = (i: number) => PAIRS.slice(0, i).filter((p) => p[1] === PAIRS[i]![1]).length;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = s - 1;
  const cur = c.during(1, 5) ? PAIRS[i] : undefined;
  const isNew = !!cur && BORN[TEAMS.indexOf(cur[1])] === s;
  const trap = s === 7;
  const done = s === 6 || s >= 8;

  return (
    <>
      <SceneTitle sub="from person → team to team → list of people">Invert a dictionary</SceneTitle>
      <CodeBlock x={40} y={125} w={550} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5, 6], 3: [3, 4, 6], 4: [3, 4, 5, 6], 5: [3, 4, 6], 6: [7], 7: [], 8: [] })} />

      <Label x={45} y={416} anchor="start" size="sm" mono tone="muted">d</Label>
      {PAIRS.map(([k, v], n) => {
        const on = cur && n === i;
        const lost = trap && n < 2;
        const t: Tone = lost ? 'danger' : on ? 'accent' : 'muted';
        return (
          <g key={k}>
            <Box x={KX} y={py(n)} w={120} h={48} mono labelSize="sm" label={k} tone={t} fill={on || lost ? 'soft' : 'surface'} />
            <Arrow from={[KX + 64, py(n)]} to={[VX - 64, py(n)]} tone="muted" draw={false} />
            <Box x={VX} y={py(n)} w={120} h={48} mono labelSize="sm" label={v} tone={on ? 'info' : 'muted'} fill={on ? 'soft' : 'surface'} />
          </g>
        );
      })}

      <Label x={TX - 58} y={436} anchor="start" size="sm" mono tone="muted" show={s >= 1}>{trap ? '{value: key}' : 'result'}</Label>
      {TEAMS.map((t, n) => {
        const born = BORN[n]!;
        const hit = !!cur && cur[1] === t;
        return (
          <g key={t}>
            <Box x={sx(0.5)} y={ty(t)} w={268} h={66} dashed tone={done ? 'success' : 'faint'} fill="none" show={s >= born && !trap} delay={s === born ? 1.3 : 0} />
            <Arrow from={[TX + 60, ty(t)]} to={[sx(0) - 74, ty(t)]} tone="muted" draw={false} show={s >= born} delay={s === born ? 1.3 : 0} />
            <Box x={TX} y={ty(t)} w={112} h={52} mono labelSize="sm" label={t} tone={done ? 'success' : hit ? 'info' : 'muted'} fill={done || hit ? 'soft' : 'surface'} show={s >= born} delay={s === born ? 1.2 : 0} />
          </g>
        );
      })}
      {PAIRS.map(([k, v], n) => (
        <Box key={k} x={sx(place(n))} y={ty(v)} w={110} h={48} mono labelSize="sm" label={k} tone={done ? 'success' : cur && n === i ? 'accent' : 'muted'} fill={done || (cur && n === i) ? 'soft' : 'surface'} show={s >= n + 1 && !trap} delay={s === n + 1 ? (isNew ? 2.5 : 1.5) : 0} />
      ))}
      {cur && isNew && <Travel key={`v${s}`} path={[[VX, py(i)], [TX, ty(cur[1])]]} label={cur[1]} tone="info" delay={0.4} duration={0.9} absorb />}
      {cur && <Travel key={`k${s}`} path={[[KX, py(i)], [sx(place(i)), ty(cur[1])]]} label={cur[0]} tone="accent" delay={isNew ? 1.6 : 0.6} duration={0.9} absorb />}

      {trap && ['Mia', 'Omar'].map((k, n) => (
        <Box key={`f${k}`} x={sx(0)} y={ty(TEAMS[n]!)} w={110} h={48} mono labelSize="sm" label={k} tone="danger" delay={0.2} />
      ))}
      {trap && ['Li', 'Raj', 'Zoe'].map((k, n) => (
        <Box key={`t${k}`} x={sx(0)} y={ty(TEAMS[n]!)} w={110} h={48} mono labelSize="sm" label={k} tone="ink" delay={n < 2 ? 1.2 : 0.4} />
      ))}
      <Label x={sx(0) + 75} y={ty('data')} anchor="start" size="sm" tone="danger" weight={600} show={trap} delay={1.6}>Mia is gone</Label>
      <Label x={sx(0) + 75} y={ty('web')} anchor="start" size="sm" tone="danger" weight={600} show={trap} delay={1.9}>Omar is gone</Label>

      <Label key={`m${s}`} x={625} y={215} anchor="start" size="sm" weight={600} tone={isNew ? 'info' : 'accent'} show={!!cur} delay={isNew ? 1.2 : 0.4}>{cur ? (isNew ? `${cur[1]} is new: start a list` : `${cur[1]} is already there: append`) : ''}</Label>
      <Label x={625} y={215} anchor="start" size="sm" weight={600} tone="success" show={s === 6}>5 people in, 5 people out</Label>
      <Label x={625} y={200} anchor="start" size="sm" tone="danger" weight={600} show={trap}>the one-line swap:</Label>
      <Label x={625} y={240} anchor="start" size="sm" mono tone="danger" show={trap}>{'{v: k for k, v'}</Label>
      <Label x={625} y={274} anchor="start" size="sm" mono tone="danger" show={trap}>{' in d.items()}'}</Label>
      <Label x={625} y={215} anchor="start" size="sm" weight={600} tone="success" show={s >= 8}>one step per pair: O(n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Invert a dictionary so values point to lists of keys',
  steps: [
    { caption: 'This dictionary maps each person to a team. Turn it around: each **team** should point to its people. Two people can share a team, so one slot per team is not enough.', duration: 8000 },
    { caption: 'Take the first pair, `Mia` and `data`. The old value becomes the new key. `data` is not in `result` yet, so give it an empty **list**, then add Mia.', duration: 9500 },
    { caption: 'Next is `Omar` with `web`. That team is new as well: start its list, add Omar.', duration: 7000 },
    {
      caption: '`Li` is in `data` too. The list already exists, so nothing is created. Li simply **joins** Mia.',
      duration: 7500,
      checkpoint: {
        prompt: "result holds data: ['Mia'] and web: ['Omar']. Now comes Li with data. What happens?",
        options: ['Li replaces Mia', "Li is added: ['Mia', 'Li']", 'data appears twice'],
        answer: 1,
        explanation: 'data is already in result, so only the append runs.',
      },
    },
    { caption: '`Zoe` brings a third team, `app`.', duration: 6500 },
    { caption: '`Raj` is in `web`, and that list exists, so Raj is added after Omar.', duration: 6500 },
    { caption: 'Done. Every person is still there, now **grouped by team**.', duration: 5500 },
    { caption: 'The trap is the one-line swap. A dictionary holds each key only **once**, so Li overwrites Mia and Raj overwrites Omar. Two people vanish without any error.', duration: 10000 },
    { caption: 'In the interview: say that values can repeat, so each one needs a **list**. Create it the first time, append every time. One step per pair makes it O(n).' },
  ],
  Scene,
});

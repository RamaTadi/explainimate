'use client';
import { Box, Brace, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: badge A info · badge B warning · the group being tested accent · fits success · too long danger
 */

const CODE = 'times = defaultdict(list)\nfor badge, t in events:\n    times[badge].append(t)\n\ndef is_busy(ts, window, k):\n    ts = sorted(ts)\n    for i in range(len(ts) - k + 1):\n        if ts[i + k - 1] - ts[i] <= window:\n            return True\n    return False';
const EVENTS: ['A' | 'B', number][] = [['B', 1], ['A', 2], ['A', 9], ['B', 12], ['A', 14], ['A', 17], ['B', 20]];
const X0 = 130;
const U = 39;
const tx = (t: number) => X0 + t * U;
const LANE = { A: 532, B: 688 };
const TONE: Record<'A' | 'B', Tone> = { A: 'info', B: 'warning' };
/** Position of the event in the incoming list at the right of the code. */
const ey = (i: number) => 180 + i * 38;

interface Group { lane: 'A' | 'B'; from: number; to: number; ok: boolean }
const GROUP: Record<number, Group | null> = {
  0: null,
  3: { lane: 'A', from: 2, to: 14, ok: false },
  4: { lane: 'A', from: 9, to: 17, ok: true },
  5: { lane: 'B', from: 1, to: 20, ok: false },
  6: null,
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const g = c.pick(GROUP);
  const tone: Tone = g?.ok ? 'success' : 'danger';
  const trap = s === 7;
  const end = s >= 8;

  return (
    <>
      <SceneTitle sub="k = 3 events at most window = 10 minutes apart">Badges with too many events</SceneTitle>
      <CodeBlock x={40} y={125} w={690} lineH={29} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1, 2, 3], 2: [5, 6], 3: [7, 8], 4: [7, 8, 9], 5: [7, 8, 10], 6: [], 7: [], 8: [] })} />

      <Label x={775} y={142} anchor="start" size="sm" mono tone="muted" show={s <= 1}>events</Label>
      {EVENTS.map(([b, t], i) => (
        <Label key={i} x={775} y={ey(i)} anchor="start" size="sm" mono tone={TONE[b]} show={s <= 1}>{`("${b}", ${t})`}</Label>
      ))}

      {(['A', 'B'] as const).map((b) => (
        <g key={b}>
          <Label x={60} y={LANE[b]} size="md" weight={700} tone={TONE[b]} show={s >= 1}>{b}</Label>
          <Box x={tx(10.5)} y={LANE[b]} w={21 * U + 24} h={4} radius={2} tone="faint" fill="solid" show={s >= 1} />
        </g>
      ))}
      {[0, 5, 10, 15, 20].map((t) => (
        <Label key={t} x={tx(t)} y={585} size="xs" mono tone="faint" show={s >= 1}>{String(t)}</Label>
      ))}
      <Label x={962} y={585} anchor="end" size="xs" tone="faint" show={s >= 1}>min</Label>

      <Box x={tx(4.5)} y={LANE.A} w={10 * U - 6} h={72} dashed tone="danger" fill="none" show={trap} />
      <Box x={tx(14.5)} y={LANE.A} w={10 * U - 6} h={72} dashed tone="danger" fill="none" show={trap} delay={0.3} />
      <Label x={tx(4.5)} y={LANE.A - 54} size="sm" tone="danger" show={trap} delay={0.6}>0 to 9: 2 events</Label>
      <Label x={tx(14.5)} y={LANE.A - 54} size="sm" tone="danger" show={trap} delay={0.9}>10 to 19: 2 events</Label>

      {EVENTS.map(([b, t], i) => {
        const inG = g && g.lane === b && t >= g.from && t <= g.to;
        const winner = (s === 6 || end) && b === 'A' && t >= 9;
        const tn: Tone = inG ? 'accent' : winner ? 'success' : TONE[b];
        const at = s === 1 ? 1.2 + i * 0.35 : 0;
        return (
          <g key={i}>
            <Box x={tx(t)} y={LANE[b]} w={38} h={44} radius={8} tone="faint" show={s >= 1} delay={at} />
            <Box x={tx(t)} y={LANE[b]} w={38} h={44} radius={8} label={String(t)} labelSize="sm" mono tone={tn} fill={inG || winner ? 'soft' : 'surface'} show={s >= 1} delay={at} />
          </g>
        );
      })}
      {s === 1 && EVENTS.map(([b, t], i) => (
        <Travel key={i} path={[[815, ey(i)], [tx(t), LANE[b]]]} label={String(t)} tone={TONE[b]} delay={0.3 + i * 0.35} duration={0.9} absorb />
      ))}

      {g && (
        <g key={g.lane}>
          <Brace x1={tx(g.from)} x2={tx(g.to)} y={LANE[g.lane] - 28} flip tone={tone} delay={0.5} />
          <Label key={`l${s}`} x={tx((g.from + g.to) / 2)} y={LANE[g.lane] - 66} size="sm" weight={650} tone={tone} delay={0.9}>{`${g.to} - ${g.from} = ${g.to - g.from}, ${g.ok ? 'fits in 10' : 'more than 10'}`}</Label>
        </g>
      )}

      <Label x={775} y={250} anchor="start" size="sm" tone="muted" wrap={200} show={c.during(2, 3)}>first k = 3 neighbours, then slide by one</Label>
      <Label x={775} y={250} anchor="start" size="sm" weight={650} tone="success" show={c.during(4, 5)} delay={s === 4 ? 1.6 : 0}>A is busy</Label>
      <Label x={775} y={295} anchor="start" size="sm" weight={650} tone="muted" show={s === 5} delay={1.6}>B is not</Label>
      <Label x={775} y={250} anchor="start" size="md" mono weight={700} tone="success" show={s === 6 || end}>{"['A']"}</Label>
      <Label x={775} y={250} anchor="start" size="sm" tone="danger" wrap={200} show={trap} delay={1.2}>fixed blocks miss 9, 14, 17</Label>
      <Label x={775} y={310} anchor="start" size="sm" tone="muted" show={end}>O(n log n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find badges with too many events in a short time',
  steps: [
    { caption: 'Each event is a badge and a time in minutes. Which badges have at least **3 events within 10 minutes**?' },
    { caption: 'Badges must not be mixed, so first give each badge its **own list** of times. A `defaultdict(list)` starts every new badge with an empty list.', duration: 9000 },
    { caption: 'Now one badge at a time. **Sort** its times, so that events close in time are neighbours in the list.', duration: 7000 },
    { caption: 'Take the first 3 neighbours of A: 2, 9 and 14. Compare only the ends: 14 - 2 = 12. That is too long.', duration: 8000 },
    {
      caption: 'Slide on by one: 9, 14, 17. The ends are 17 - 9 = **8** minutes apart, so everything in between fits too. A is busy.',
      duration: 8500,
      checkpoint: {
        prompt: 'The next three times of A are 9, 14 and 17, and the window is 10. Do they fit?',
        options: ['Yes, 17 - 9 = 8', 'No, 9 and 14 are not in the same ten', 'You must check all pairs first'],
        answer: 0,
        explanation: 'The times are sorted, so if the first and last are at most 10 apart, all of them are.',
      },
    },
    { caption: 'B has just one group of three: 20 - 1 = 19. Too long, so B is not busy.', duration: 7000 },
    { caption: 'The answer is `[\'A\']`.', duration: 4500 },
    { caption: 'The trap is counting in **fixed blocks** of ten minutes. A then has two events in each block and is missed. The window has to start at any event.', duration: 9500 },
    { caption: 'In the interview: group by badge, sort, then slide over **k neighbours** and compare last minus first. Sorting n events costs O(n log n), the slide is one pass.' },
  ],
  Scene,
});

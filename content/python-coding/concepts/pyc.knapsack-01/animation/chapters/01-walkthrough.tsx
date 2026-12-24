'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: stored answers ink · project being added accent · the winning choice / answer success · the forward loop danger
 */

const CODE = 'def best_value(projects, hours):\n    best = [0] * (hours + 1)\n    for w, v in projects:\n        for c in range(hours, w - 1, -1):\n            take = best[c-w] + v\n            best[c] = max(best[c], take)\n    return best[hours]';
const FORWARD = '        # wrong: from low to high\n        for c in range(w, hours + 1):\n            take = best[c-w] + v\n            best[c] = max(best[c], take)';
const ITEMS: [string, number, number][] = [['A', 2, 4], ['B', 3, 5], ['C', 4, 6]];
/** best before project k (row k) and after it (row k + 1). */
const ROWS = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 4, 4, 4, 4, 4],
  [0, 0, 4, 5, 5, 9, 9],
  [0, 0, 4, 5, 6, 9, 10],
];
const WRONG = [0, 0, 4, 4, 8, 8, 12];
const CW = 92;
const cx = (i: number) => 235 + i * (CW + 14);
const Y1 = 490;
const Y2 = 650;
const HH = 58;

function Row({ y, values, tones, show, delays }: { y: number; values: readonly (number | null)[]; tones: Record<number, Tone>; show: boolean; delays?: readonly number[] }) {
  return (
    <>
      {values.map((v, i) => (
        <g key={i}>
          <Box x={cx(i)} y={y} w={CW} h={HH} tone={tones[i] ?? 'muted'} fill={tones[i] ? 'soft' : 'surface'} show={show} />
          <Label key={`${v}`} x={cx(i)} y={y} size="md" mono weight={650} show={show && v !== null} delay={delays?.[i] ?? 0}>{String(v)}</Label>
        </g>
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  /** Project being added: index into ITEMS. */
  const k = c.pick({ 0: -1, 2: 0, 3: 1, 5: 2, 6: -1, 7: 0, 8: -1 });
  const w = k >= 0 ? ITEMS[k]![1] : 0;
  const v = k >= 0 ? ITEMS[k]![2] : 0;
  const before = s === 3 || s === 4 ? ROWS[1]! : s === 5 ? ROWS[2]! : s === 6 || s === 8 ? ROWS[3]! : ROWS[0]!;
  const partial = s === 3;
  const after: (number | null)[] = trap ? WRONG : k < 0 ? [] : partial ? [null, null, null, null, null, null, 9] : ROWS[k + 1]!;
  const arrows = k < 0 || trap ? [] : partial ? [6] : [6, 5, 4, 3, 2, 1, 0].filter((q) => q >= w && (s !== 4 || q < 6));
  const order = (q: number) => (s === 4 ? 5 - q : 6 - q);
  const delays = trap ? [0, 0, 0.5, 0.8, 1.6, 1.8, 2.7] : [6, 5, 4, 3, 2, 1, 0].map((_, q) => (s === 4 && q === 6 ? 0 : q >= w ? 1 + order(q) * 0.45 : 0));
  /** Did taking the project win at this position? */
  const took = (q: number) => k >= 0 && q >= w && ROWS[k]![q - w]! + v > ROWS[k]![q]!;
  const topTones: Record<number, Tone> = partial || s === 5 ? { [6 - w]: 'accent', 6: 'muted' } : s === 6 || s === 8 ? { 6: 'success' } : {};
  const botTones: Record<number, Tone> = {};
  if (trap) { botTones[2] = 'danger'; botTones[4] = 'danger'; botTones[6] = 'danger'; }
  else after.forEach((x, q) => { if (x !== null && took(q)) botTones[q] = 'accent'; });
  const itemTint: Record<number, Tone> = s === 6 ? { 0: 'success', 2: 'success' } : k >= 0 ? { [k]: trap ? 'danger' : 'accent' } : {};

  return (
    <>
      <SceneTitle sub="each project at most once, 6 hours in total">0/1 knapsack</SceneTitle>
      <CodeBlock key={trap ? 'f' : 'b'} x={40} y={125} w={680} lineH={33} code={trap ? FORWARD : CODE} focus highlight={trap ? [2, 3, 4] : c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4, 5, 6], 6: [7], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />
      <Table columns={['', 'hours', 'value']} colW={[50, 85, 85]} rowH={48} x={742} y={125} rows={ITEMS} highlightRows={itemTint} />

      {[0, 1, 2, 3, 4, 5, 6].map((q) => (
        <Label key={q} x={cx(q)} y={Y1 - 50} size="sm" mono tone="faint" show={s >= 1}>{String(q)}</Label>
      ))}
      <Label x={40} y={Y1 - 50} anchor="start" size="sm" tone="faint" show={s >= 1}>hours c</Label>
      <Label x={40} y={Y1} anchor="start" size="sm" mono tone="muted" show={s >= 1}>best</Label>
      <Label x={40} y={Y2} anchor="start" size="sm" tone="muted" wrap={130} show={k >= 0}>{`with ${k >= 0 ? ITEMS[k]![0] : ''}`}</Label>

      <Row y={Y1} values={before} tones={topTones} show={s >= 1} />
      <Row key={`r${trap}${k}`} y={Y2} values={k < 0 ? [0, 0, 0, 0, 0, 0, 0] : after} tones={botTones} show={k >= 0} delays={delays} />
      {arrows.map((q) => (
        <Arrow key={`${s}${q}`} from={[cx(q - w), Y1 + HH / 2]} to={[cx(q), Y2 - HH / 2]} trim={[4, 6]} tone={took(q) ? 'accent' : 'faint'} delay={0.4 + order(q) * 0.45} />
      ))}
      {trap && [[0, 2, 0.2], [2, 4, 1.2], [4, 6, 2.3]].map(([a, b, d]) => (
        <Arrow key={b} from={[cx(a!) + 10, Y2 - HH / 2]} to={[cx(b!) - 10, Y2 - HH / 2]} bend={-0.3} trim={[3, 5]} tone="danger" width="bold" delay={d!} />
      ))}

      <Label key={`n${s}`} x={40} y={723} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 6 || s === 8 ? 'success' : s === 0 ? 'muted' : 'accent'} delay={trap ? 3 : k >= 0 ? 1.6 : 0.4} show={s !== 0 && s !== 8}>
        {c.pick({
          0: '',
          1: 'no projects yet: value 0 everywhere',
          2: 'take A: best[c-2] + 4',
          3: 'c = 6: skip gives 4, take gives best[3] + 5 = 9',
          4: 'highlighted boxes: taking B is better there',
          5: 'c = 6: skip gives 9, take gives best[2] + 6 = 10',
          6: 'best[6] = 10',
          7: 'best[6] = 12: A was taken three times',
          8: '',
        })}
      </Label>
      <Label x={cx(0) - CW / 2} y={600} anchor="start" size="sm" weight={650} tone="success" show={s === 6}>A + C: 2 + 4 = 6 hours, 4 + 6 = 10 value</Label>
      <Label x={cx(0) - CW / 2} y={600} anchor="start" size="sm" weight={650} tone="success" show={s === 8}>n projects, H hours: O(n × H) time, O(H) memory</Label>
      <Label x={80} y={520} anchor="start" size="sm" tone="muted" wrap={800} show={s === 0}>A and B take 5 hours and bring 9. Is there something better?</Label>
    </>
  );
}

export default defineChapter({
  title: '0/1 knapsack: pick projects for the most value',
  steps: [
    { caption: 'You have 6 hours and three projects. Each can be done **at most once**. Which choice brings the most value?' },
    { caption: '`best[c]` is the highest value possible with `c` hours. Without any project, it is 0 everywhere.', duration: 6500 },
    { caption: 'Add project A: 2 hours, value 4. Wherever 2 hours fit, taking A gives 4. The loop goes from **6 down to 2**.', duration: 9000 },
    { caption: 'Project B: 3 hours, value 5. With 6 hours, **skip** keeps 4. **Take** gives 5 plus the best for the 3 hours left, which is 4. So 9.', duration: 9500 },
    { caption: 'The same comparison fills the other positions. Each one keeps the larger of skip and take.', duration: 7500 },
    {
      caption: 'Project C: 4 hours, value 6. With 6 hours, skip keeps 9, take gives 6 + `best[2]` = **10**.',
      duration: 9500,
      checkpoint: {
        prompt: 'C takes 4 hours and brings 6. best[6] is 9 and best[2] is 4. What is the new best[6]?',
        options: ['9', '10', '15'],
        answer: 1,
        explanation: 'max(9, best[2] + 6) = max(9, 10) = 10. After C only 2 hours are left, not 6.',
      },
    },
    { caption: 'The answer is the last position: **10**, from A and C together.', duration: 5500 },
    { caption: 'Why backwards? From low to high, `best[2]` already contains A when we reach 4, and `best[4]` when we reach 6. A is taken **three times**.', duration: 10000 },
    { caption: 'In the interview: for each project, the larger of **skip** and **take**, with the hours running backwards so that each project counts once.' },
  ],
  Scene,
});

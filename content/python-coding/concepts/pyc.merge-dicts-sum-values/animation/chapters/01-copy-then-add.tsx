'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: week 1 info · week 2 (being added) accent · the finished result success · the lost entry danger
 */

const CODE = 'def merge_sum(a, b):\n    result = dict(a)\n    for k, n in b.items():\n        result[k] = result.get(k, 0) + n\n    return result';
const A: [string, number][] = [['tea', 6], ['milk', 3], ['jam', 2]];
const B: [string, number][] = [['milk', 4], ['jam', -2], ['egg', 5]];
const KEYS = ['tea', 'milk', 'jam', 'egg'];
/** Result values after each step (undefined: the key is not there yet). */
const RES: Record<number, (number | undefined)[]> = { 0: [], 1: [6, 3, 2], 2: [6, 7, 2], 3: [6, 7, 0], 4: [6, 7, 0, 5] };
const y = (r: number) => 470 + r * 70;
const H = 56;
const W = 96;
const AX = 100;
const RX = 420;
const BX = 800;

function Entry({ x, r, k, v, tone, show, delay = 0, opacity = 1 }: { x: number; r: number; k: string; v?: number; tone: Tone; show: boolean; delay?: number; opacity?: number }) {
  return (
    <>
      <Box x={x} y={y(r)} w={W} h={H} label={k} labelSize="sm" mono tone={tone} show={show} delay={delay} opacity={opacity} />
      {v !== undefined && <Box x={x + 100} y={y(r)} w={W} h={H} label={String(v)} labelSize="sm" mono tone={tone} fill="soft" show={show} delay={delay} opacity={opacity} />}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const res = c.pick(RES);
  const adding = c.during(2, 4);
  const j = s - 2;
  const slot = adding ? KEYS.indexOf(B[j]![0]) : -1;
  const n = adding ? B[j]![1] : 0;
  const old = adding ? RES[s - 1]?.[slot] : undefined;
  const end = s === 5 || s >= 7;
  const trap = s === 6;

  return (
    <>
      <SceneTitle sub="keep every key, add the numbers of shared keys">Merge two dictionaries</SceneTitle>
      <CodeBlock x={40} y={125} w={680} lineH={40} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4], 5: [5], 6: [], 7: [] })} />

      <Label x={AX - 48} y={415} anchor="start" size="sm" mono tone="info">a (week 1)</Label>
      {A.map(([k, v], r) => <Entry key={k} x={AX} r={r} k={k} v={v} tone="info" show opacity={s >= 2 && !trap ? 0.35 : 1} />)}
      <Label x={BX - 48} y={415} anchor="start" size="sm" mono tone="accent">b (week 2)</Label>
      {B.map(([k, v], r) => <Entry key={k} x={BX} r={r} k={k} v={v} tone={adding && r === j ? 'accent' : adding || trap || s === 0 ? 'accent' : 'muted'} show opacity={(adding && r !== j) || end || s === 1 ? 0.35 : 1} />)}

      <Label x={RX - 48} y={415} anchor="start" size="sm" mono tone={trap ? 'danger' : end ? 'success' : 'muted'} show={s >= 1}>{trap ? 'Counter(a) + Counter(b)' : 'result'}</Label>
      {!trap && KEYS.map((k, r) => {
        const v = res[r];
        const hit = r === slot;
        const tone: Tone = end ? 'success' : hit ? 'accent' : 'info';
        const fresh = hit && old === undefined;
        return (
          <g key={k}>
            <Box x={RX} y={y(r)} w={W} h={H} label={k} labelSize="sm" mono tone={tone} show={v !== undefined} delay={s === 1 ? 1.1 + r * 0.25 : fresh ? 1.3 : 0} />
            <Box key={`o${s}`} x={RX + 100} y={y(r)} w={W} h={H} label={String(old ?? '')} labelSize="sm" mono tone="info" from="none" show={hit && old !== undefined} />
            <Box key={`b${v}`} x={RX + 100} y={y(r)} w={W} h={H} tone={tone} show={v !== undefined} delay={s === 1 ? 1.1 + r * 0.25 : hit ? 1.4 : 0} />
            <Box key={`v${v}`} x={RX + 100} y={y(r)} w={W} h={H} label={String(v ?? '')} labelSize="sm" mono tone={tone} fill="soft" show={v !== undefined} delay={s === 1 ? 1.1 + r * 0.25 : hit ? 1.4 : 0} />
          </g>
        );
      })}
      {s === 1 && A.map(([k, v], r) => <Travel key={`c${k}`} path={[[AX + 50, y(r)], [RX + 50, y(r)]]} label={`${k} ${v}`} tone="info" delay={0.2 + r * 0.25} duration={0.9} absorb />)}
      {adding && <Travel key={`t${s}`} path={[[BX + 100, y(j)], [RX + 100, y(slot)]]} label={n < 0 ? String(n) : `+${n}`} tone="accent" delay={0.4} duration={1} absorb />}
      <Label key={`g${s}`} x={760} y={200} anchor="start" size="sm" mono tone="muted" show={adding} delay={0.3}>{`get → ${old ?? 0}`}</Label>
      <Label key={`e${s}`} x={760} y={250} anchor="start" size="sm" mono weight={650} tone="accent" show={adding} delay={1.5}>{`${old ?? 0} + ${n < 0 ? `(${n})` : n} = ${(old ?? 0) + n}`}</Label>
      <Label key={`w${s}`} x={760} y={300} anchor="start" size="sm" tone="muted" show={adding} delay={1.5}>{old === undefined ? 'a new key' : 'a shared key'}</Label>

      <Entry x={RX} r={0} k="tea" v={6} tone="muted" show={trap} delay={0.4} />
      <Entry x={RX} r={1} k="milk" v={7} tone="muted" show={trap} delay={0.6} />
      <Box x={RX + 50} y={y(2)} w={196} h={H} dashed tone="danger" fill="none" label="jam?" labelSize="sm" mono show={trap} delay={1.2} />
      <Entry x={RX} r={3} k="egg" v={5} tone="muted" show={trap} delay={0.8} />
      <Label x={760} y={180} anchor="start" size="sm" tone="danger" wrap={215} show={trap} delay={1.4}>jam adds up to 0, so it is dropped</Label>
      <Label x={760} y={200} anchor="start" size="sm" tone="success" wrap={215} show={s >= 7} delay={0.4}>every key kept, one pass over each: O(n + m)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Merge two dictionaries and add up shared keys',
  steps: [
    { caption: 'Stock changes for two weeks. We want **one** dictionary with every product. Milk and jam are in both, so their numbers must be added.', duration: 8500 },
    { caption: 'Start with a **copy** of the first dictionary. Working on `a` itself would change the caller\'s data.', duration: 7000 },
    { caption: 'Now go through `b`. Milk is already in the result with 3, so `get` returns 3. Add 4 and store **7**.', duration: 7500 },
    { caption: 'Jam has 2 and the change is −2. The total is **0**, and it is stored like any other number.', duration: 7000 },
    { caption: 'Egg is new. `result.get("egg", 0)` returns the fallback **0**, and 0 + 5 = 5. The same line handles new and shared keys.', duration: 8000 },
    { caption: 'Tea was only in `a`. It came with the copy, so nothing else is needed. The result is complete.', duration: 6500 },
    {
      caption: 'A trap: `Counter(a) + Counter(b)` also adds key by key, but it keeps only totals **above zero**. Jam silently disappears.',
      duration: 9000,
      checkpoint: {
        prompt: 'A Counter is a dictionary made for counting. Counter(a) + Counter(b) keeps only totals above zero. Which product is missing?',
        options: ['tea', 'jam', 'egg'],
        answer: 1,
        explanation: 'Jam is 2 + (−2) = 0. That is not above zero, so the Counter leaves it out.',
      },
    },
    { caption: 'In the interview: copy one dictionary, add the other with `get(k, 0)`. For n and m entries that is **O(n + m)**. Ask whether zero totals should stay.' },
  ],
  Scene,
});

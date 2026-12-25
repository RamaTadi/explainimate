'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: list items ink · the current item accent · values still waiting for a match info · the result success · the mistake danger
 */

const CODE = 'def common_items(a, b):\n    left = set(b)\n    result = []\n    for x in a:\n        if x in left:\n            result.append(x)\n            left.remove(x)\n    return result';
const A = [3, 8, 5, 8, 1, 3];
const B = [8, 3, 9, 3];
const LEFT = [8, 3, 9];
const RESULT = [3, 8];
const X = 60;
const AY = 520;
const BX = 590;
const BY = 205;
const LX = 590;
const LY = 370;
const RX = 60;
const RY = 675;
const leftX = (v: number) => cellX(LX, LEFT.indexOf(v));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = s - 2;
  const running = c.during(2, 7);
  const x = A[i] ?? 0;
  const match = s === 2 || s === 3;
  const trap = s === 9;
  /** The step in which a value leaves `left`. */
  const takenAt = (v: number) => (v === 3 ? 2 : v === 8 ? 3 : 99);
  const bad = [3, 8, 8, 3];
  const note: Tone = match ? 'success' : 'muted';

  return (
    <>
      <SceneTitle sub="in both lists, each value listed once">Common elements of two lists</SceneTitle>
      <CodeBlock x={40} y={125} w={480} lineH={35} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [4, 5, 6, 7], 4: [4, 5], 8: [8], 9: [] })} />

      <Cells values={B} x={BX} y={BY} label="b" indices={false} dim={s >= 2 && !trap ? [0, 1, 2, 3] : []} />
      <Label x={LX} y={LY - 58} anchor="start" size="sm" mono tone="muted" show={s >= 1 && !trap}>left</Label>
      {LEFT.map((v) => {
        const gone = s >= takenAt(v);
        const now = s === takenAt(v);
        return (
          <g key={v}>
            <Box x={leftX(v)} y={LY} w={72} h={72} dashed tone="faint" fill="none" show={s >= 1 && !trap} delay={s === 1 ? 1.2 : 0} />
            <Box x={leftX(v)} y={LY} w={72} h={72} label={String(v)} mono tone={now ? 'success' : 'info'} fill="soft" show={s >= 1 && (!gone || now) && !trap} delay={s === 1 ? 1.2 + LEFT.indexOf(v) * 0.25 : 0} />
            {/* covers the value once the match has reached it */}
            <Box x={leftX(v)} y={LY} w={74} h={74} dashed tone="faint" show={gone && !trap} delay={now ? 1.3 : 0} />
          </g>
        );
      })}
      {s === 1 && B.map((v, k) => <Travel key={`b${k}`} path={[[cellX(BX, k), BY], [leftX(v), LY]]} label={String(v)} tone="info" delay={0.3 + k * 0.25} duration={0.9} absorb />)}

      <Cells values={A} x={X} y={AY} label="a" indices={false} highlight={running ? { [i]: 'accent' } : {}} dim={running ? A.map((_, k) => k).filter((k) => k < i) : []} />

      <Label x={RX} y={RY - 62} anchor="start" size="sm" mono tone="muted" show={s >= 1}>{trap ? '[x for x in a if x in b]' : 'result'}</Label>
      <Box x={cellX(RX, 0) + 39} y={RY} w={166} h={84} dashed tone="faint" fill="none" show={s >= 1 && s <= 8} />
      {RESULT.map((v, k) => (
        <Box key={v} x={cellX(RX, k)} y={RY} w={72} h={72} label={String(v)} mono tone="success" fill="soft" show={s >= takenAt(v) && !trap} delay={s === takenAt(v) ? 2 : 0} />
      ))}
      {match && <Travel key={`m${s}`} path={[[cellX(X, i), AY], [leftX(x), LY], [cellX(RX, RESULT.indexOf(x)), RY]]} label={String(x)} tone="success" delay={0.3} duration={1.9} absorb />}
      {running && !match && <Travel key={`n${s}`} path={[[cellX(X, i), AY], [LX - 30, LY]]} label={String(x)} tone="accent" delay={0.3} duration={1} absorb />}
      <Label key={`k${s}`} x={590} y={500} anchor="start" size="sm" mono weight={650} tone={note} show={running} delay={1.1}>{`${x} in left → ${match ? 'True' : 'False'}`}</Label>
      <Label key={`w${s}`} x={590} y={550} anchor="start" size="sm" tone={note} wrap={360} show={running} delay={1.3}>
        {match ? `take ${x}, then remove it from left` : s === 4 || s === 6 ? 'not in b: skip' : 'already taken: skip'}
      </Label>

      {trap && bad.map((v, k) => <Box key={`x${k}`} x={cellX(RX, k)} y={RY} w={72} h={72} label={String(v)} mono tone={k < 2 ? 'muted' : 'danger'} fill="soft" delay={0.5 + k * 0.3} />)}
      <Label x={590} y={500} anchor="start" size="sm" tone="danger" wrap={360} show={trap} delay={1.8}>repeats stay in, and each check rereads list b</Label>
      <Label x={590} y={500} anchor="start" size="md" mono weight={650} tone="success" show={s === 8 || s >= 10}>[3, 8]</Label>
      <Label x={590} y={565} anchor="start" size="sm" tone="success" wrap={360} show={s >= 10} delay={0.4}>each list is read once: O(n + m)</Label>
      <Label x={590} y={630} anchor="start" size="sm" mono tone="muted" show={s >= 10} delay={0.8}>{'set(a) & set(b)'}</Label>
      <Label x={590} y={670} anchor="start" size="sm" tone="muted" show={s >= 10} delay={0.8}>shorter, but no fixed order</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the common elements of two lists',
  steps: [
    { caption: 'Two lists. Which values are in **both**? 3 and 8. Each should be listed once, even though both repeat.', duration: 6500 },
    { caption: 'Turn `b` into a **set**: a collection that holds each value once and answers "is x in here?" quickly. Call it `left`, the values still waiting for a match.', duration: 8500 },
    { caption: 'Walk through `a`. 3 is in `left`, so it is in both lists. Add it to the result and **remove** it from `left`.', duration: 7500 },
    { caption: '8 is in `left` as well. Take it and remove it.', duration: 5500 },
    { caption: '5 is not in `left`. Skip it.', duration: 4500 },
    {
      caption: 'A second 8. It was removed when we took it, so it is **no longer in `left`** and is skipped.',
      duration: 6500,
      checkpoint: {
        prompt: 'The result holds 3 and 8, and left holds only 9. The next item in a is 8 again. What happens?',
        options: ['8 is added a second time', '8 is skipped', 'Python raises an error'],
        answer: 1,
        explanation: '8 in left is False, because it was removed after the first match. Nothing is added.',
      },
    },
    { caption: '1 is not in `b` at all. Skip it.', duration: 4500 },
    { caption: 'The second 3 has already been taken too. Skip it.', duration: 4500 },
    { caption: 'The list is finished. The result is **[3, 8]**, in the order of `a`.', duration: 5000 },
    { caption: 'A trap: `[x for x in a if x in b]` looks right but keeps every **repeat**. `b` is also still a list, so each check may read all of it.', duration: 8500 },
    { caption: 'In the interview: a set for the second list, one walk through the first, **O(n + m)** time for n and m items. If order does not matter, `set(a) & set(b)` is enough.' },
  ],
  Scene,
});

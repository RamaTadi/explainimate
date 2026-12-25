'use client';
import { Box, CodeBlock, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: event being read accent · counts info · rows kept success · the tie warning
 */

const CODE = 'def top_k_events(events, k):\n    counts = {}\n    for e in events:\n        counts[e] = counts.get(e, 0) + 1\n    pairs = list(counts.items())\n    pairs.sort(key=lambda p: (-p[1], p[0]))\n    return pairs[:k]';
const EVENTS = ['login', 'view', 'click', 'view', 'buy', 'click', 'view'];
const ex = (i: number) => 112 + i * 129;
const EY = 430;
const ry = (r: number) => 515 + r * 58;
/** Event names in the order they were first seen, and after sorting. */
const SEEN = ['login', 'view', 'click', 'buy'];
const RANKED = ['view', 'click', 'buy', 'login'];
const FINAL: Record<string, number> = { login: 1, view: 3, click: 2, buy: 1 };
/** Which events (indexes) are read in each step. */
const READ: Record<number, number[]> = { 1: [0], 2: [1, 2], 3: [3], 4: [4, 5, 6] };
const UNTIL: Record<number, number> = { 0: 0, 1: 1, 2: 3, 3: 4, 4: 7 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const read = READ[s] ?? [];
  const until = c.pick(UNTIL);
  const order = s >= 6 ? RANKED : SEEN;
  const countOf = (e: string) => EVENTS.slice(0, until).filter((v) => v === e).length;
  /** When an event read in this step reaches its row. */
  const arrive = (idx: number) => (read.includes(idx) ? 1.2 + read.indexOf(idx) * 0.8 : 0);

  return (
    <>
      <SceneTitle sub="the 3 most frequent events, ties in alphabetical order">Top K events: count, rank, cut</SceneTitle>
      <CodeBlock x={40} y={125} w={690} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [3, 4], 5: [5, 6], 6: [6], 7: [7], 8: [] })} />
      <Label x={780} y={150} anchor="start" size="sm" mono tone="muted">k = 3</Label>

      {EVENTS.map((e, i) => (
        <Box key={i} x={ex(i)} y={EY} w={118} h={50} label={e} labelSize="sm" mono tone={read.includes(i) ? 'accent' : 'ink'} fill={read.includes(i) ? 'soft' : 'surface'} show={s <= 4} opacity={i < until && !read.includes(i) ? 0.35 : 1} />
      ))}
      <Label x={55} y={EY} anchor="start" size="sm" mono weight={650} tone="success" show={s >= 7} delay={s === 7 ? 0.8 : 0}>{"[('view', 3), ('click', 2), ('buy', 1)]"}</Label>
      <Label x={55} y={EY} anchor="start" size="sm" tone="muted" show={c.during(5, 6)}>name, count and sort key of each pair</Label>

      {SEEN.map((e) => {
        const n = countOf(e);
        const row = order.indexOf(e);
        const idx = EVENTS.map((v, i) => (v === e ? i : -1)).filter((i) => i >= 0 && i < until);
        const first = arrive(idx[0] ?? -1);
        const cut = s >= 7 && row >= 3;
        const kept = s >= 7 && row < 3;
        const tie = s === 6 && FINAL[e] === 1;
        const tone: Tone = kept ? 'success' : tie ? 'warning' : 'info';
        return (
          <Place key={e} x={0} y={ry(row)} show={n > 0} opacity={cut ? 0.3 : 1} delay={s <= 4 ? first : s === 6 ? 0.5 : 0}>
            <Label x={60} anchor="start" size="sm" mono>{e}</Label>
            {idx.map((i, j) => <Box key={i} x={190 + j * 56} w={48} h={38} tone={tone} fill="soft" delay={arrive(i)} />)}
            <Label key={`c${n}`} x={370} anchor="start" size="sm" mono weight={650} tone={tone} delay={arrive(idx[idx.length - 1] ?? -1)}>{String(n)}</Label>
            <Label x={440} anchor="start" size="sm" mono tone={tie ? 'warning' : 'muted'} show={c.during(5, 6)} delay={s === 5 ? 0.5 : 0}>{`(-${n}, '${e}')`}</Label>
          </Place>
        );
      })}
      {read.map((i) => (
        <Travel key={`t${i}`} path={[[ex(i), EY], [190 + EVENTS.slice(0, i).filter((v) => v === EVENTS[i]).length * 56, ry(SEEN.indexOf(EVENTS[i] ?? ''))]]} label={EVENTS[i]} tone="accent" delay={0.3 + read.indexOf(i) * 0.8} duration={0.9} absorb />
      ))}

      <Label x={690} y={600} anchor="start" size="sm" tone="info" wrap={270} show={s === 5} delay={0.8}>smallest key first, so -3 comes before -2</Label>
      <Label x={690} y={660} anchor="start" size="sm" tone="warning" wrap={270} show={s === 6} delay={1.2}>both have 1: buy comes before login</Label>
      <Label x={480} y={ry(3)} anchor="start" size="sm" tone="muted" show={s === 7} delay={0.8}>not in the first 3: cut</Label>
      <Label x={480} y={590} anchor="start" size="sm" tone="warning" wrap={450} show={s >= 8}>Counter(events).most_common(3) returns login in third place, because it was seen first</Label>
    </>
  );
}

export default defineChapter({
  title: 'Top K most frequent events',
  steps: [
    { caption: 'A log of 7 events. Return the **3** most frequent, each with its count. If two events have the same count, put them in alphabetical order.' },
    { caption: 'First move: **count**. A dictionary maps each event name to its count. login is new, so `get` gives 0 for it, and adding 1 makes 1.', duration: 7500 },
    { caption: 'view and click are new too. Each starts at 1.', duration: 5500 },
    { caption: 'view again. `get` finds the 1 that is already there, so the count becomes **2**.', duration: 5500 },
    { caption: 'buy is new, click goes up to 2, and view goes up to 3. The list is finished.', duration: 6500 },
    { caption: 'Second move: **rank**. Give each pair a sort key: (−count, name). Sorting puts small keys first, so the minus sign brings the **biggest** count to the top.' },
    {
      caption: 'Sort. view leads with 3, then click with 2. buy and login both have 1, so the name decides: **buy** comes first.',
      duration: 8000,
      checkpoint: {
        prompt: 'login was seen first, but buy and login both have count 1. With the key (−count, name), which comes first?',
        options: ['login, it was seen first', 'buy, it is first in the alphabet', 'It is random'],
        answer: 1,
        explanation: 'The counts are equal, so Python compares the second part of the key, the name. "buy" sorts before "login".',
      },
    },
    { caption: 'Third move: **cut**. `pairs[:3]` keeps the first three pairs.', duration: 5500 },
    { caption: 'In the interview: count, rank, cut. `Counter(events).most_common(3)` is shorter, but it leaves ties in the order they were first seen, so it returns login instead of buy. Ask how **ties** should be handled.' },
  ],
  Scene,
});

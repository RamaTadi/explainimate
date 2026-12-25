'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones: dictionary keys ink · the values being compared accent · pairs info · the sorted dictionary success · the mistake danger
 */

const CODE = 'def sort_by_value(d):\n    pairs = d.items()\n    ranked = sorted(pairs, key=lambda p: p[1],\n                    reverse=True)\n    return dict(ranked)';
const STOCK: [string, number][] = [['pen', 4], ['mug', 9], ['bag', 2], ['cap', 7]];
const RANK = [1, 3, 0, 2];
const y = (r: number) => 465 + r * 70;
const KX = 100;
const VX = 200;
const PX = 410;
const SX = 590;
const RK = 775;
const RV = 875;
const H = 56;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const sorted = s >= 3;
  const place = (k: number) => (sorted ? RANK.indexOf(k) : k);

  return (
    <>
      <SceneTitle sub="same entries, largest value first">Sort a dictionary by value</SceneTitle>
      <CodeBlock x={40} y={125} w={740} lineH={40} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3], 3: [3, 4], 4: [5], 6: [], 7: [] })} />

      <Label x={KX - 50} y={410} anchor="start" size="sm" mono tone="muted">d</Label>
      {STOCK.map(([k, v], i) => (
        <g key={k}>
          <Box x={KX} y={y(i)} w={96} h={H} label={k} labelSize="sm" mono opacity={s >= 1 && !trap ? 0.45 : 1} />
          <Box x={VX} y={y(i)} w={96} h={H} label={String(v)} labelSize="sm" mono fill="soft" tone={trap ? 'faint' : 'muted'} opacity={trap ? 0.35 : s >= 1 ? 0.45 : 1} />
        </g>
      ))}

      <Label x={PX - 90} y={410} anchor="start" size="sm" mono tone="info" show={s >= 1 && !trap}>{sorted ? 'ranked' : 'pairs'}</Label>
      <Label x={SX - 42} y={410} anchor="start" size="sm" mono tone="accent" show={c.during(2, 3)}>p[1]</Label>
      {STOCK.map(([k, v], i) => (
        <g key={k}>
          <Box x={PX} y={y(place(i))} w={190} h={H} label={`('${k}', ${v})`} labelSize="sm" mono tone="info" fill="soft" show={s >= 1 && !trap} delay={s === 1 ? 1.1 + i * 0.2 : s === 3 ? 0.4 : 0} />
          <Box x={SX} y={y(place(i))} w={84} h={H} label={String(v)} labelSize="sm" mono tone="accent" fill="soft" show={c.during(2, 3)} delay={s === 2 ? 0.9 + i * 0.2 : s === 3 ? 0.4 : 0} />
          {s === 1 && <Travel key={`t${k}`} path={[[150, y(i)], [PX, y(i)]]} label={`${k} 4`.replace('4', String(v))} tone="info" delay={0.2 + i * 0.2} duration={0.9} absorb />}
          {s === 2 && <Travel key={`u${k}`} path={[[PX + 60, y(i)], [SX, y(i)]]} label={String(v)} tone="accent" delay={0.3 + i * 0.2} duration={0.6} absorb />}
        </g>
      ))}
      <Label x={700} y={500} anchor="start" size="sm" tone="muted" wrap={260} show={s === 2} delay={1.6}>sorted compares only these numbers</Label>
      <Label x={700} y={500} anchor="start" size="sm" tone="accent" wrap={260} show={s === 3} delay={1.2}>the whole pair moves with its number</Label>

      <Label x={RK - 48} y={410} anchor="start" size="sm" mono tone="success" show={s >= 4 && !trap}>dict(ranked)</Label>
      {RANK.map((k, r) => {
        const [name, v] = STOCK[k]!;
        return (
          <g key={name}>
            <Box x={RK} y={y(r)} w={96} h={H} label={name} labelSize="sm" mono tone="success" show={s >= 4 && !trap} delay={s === 4 ? 1.1 + r * 0.45 : 0} />
            <Box x={RV} y={y(r)} w={96} h={H} label={String(v)} labelSize="sm" mono tone="success" fill="soft" show={s >= 4 && !trap} delay={s === 4 ? 1.1 + r * 0.45 : 0} />
            <Label x={RV + 60} y={y(r)} anchor="start" size="xs" tone="muted" show={s === 5} delay={0.3 + r * 0.3}>{['1st', '2nd', '3rd', '4th'][r]}</Label>
            {s === 4 && <Travel key={`r${name}`} path={[[PX, y(r)], [(RK + RV) / 2, y(r)]]} label={`${name} ${v}`} tone="success" delay={0.3 + r * 0.45} duration={0.8} absorb />}
          </g>
        );
      })}

      <Label x={330} y={410} anchor="start" size="sm" mono tone="danger" show={trap}>sorted(d, reverse=True)</Label>
      {['pen', 'mug', 'cap', 'bag'].map((k, r) => {
        const from = STOCK.findIndex((e) => e[0] === k);
        return (
          <g key={`x${k}`}>
            <Box x={400} y={y(r)} w={110} h={H} label={`'${k}'`} labelSize="sm" mono tone="danger" fill="soft" show={trap} delay={1.2} />
            {trap && <Travel path={[[KX, y(from)], [400, y(r)]]} label={k} tone="danger" delay={0.3} duration={0.9} absorb />}
          </g>
        );
      })}
      <Label x={520} y={500} anchor="start" size="sm" tone="danger" wrap={420} show={trap} delay={1.6}>only the names, from Z to A</Label>
      <Label x={520} y={560} anchor="start" size="sm" tone="muted" wrap={420} show={trap} delay={2}>the amounts were never compared</Label>
    </>
  );
}

export default defineChapter({
  title: 'Sort a dictionary by its values',
  steps: [
    { caption: 'A dictionary of product names and amounts. We want the same entries ordered by **amount**, largest first. Dictionaries have no "sort by value" method, so we take a detour.', duration: 9000 },
    { caption: 'Take it apart: `d.items()` gives each entry as a **pair** of name and amount.', duration: 6000 },
    { caption: '`key` tells `sorted` what to compare. `lambda p: p[1]` is a small function: given a pair, return its **second part**, the amount.', duration: 8000 },
    {
      caption: '`reverse=True` puts the largest first: 9, 7, 4, 2. The names travel along, because whole pairs are sorted.',
      duration: 7500,
      checkpoint: {
        prompt: 'The pairs are compared by amount, with reverse=True. Which pair comes first?',
        options: ["('bag', 2)", "('pen', 4)", "('mug', 9)"],
        answer: 2,
        explanation: 'p[1] is 9 for mug, the largest amount, and reverse=True puts the largest first.',
      },
    },
    { caption: 'Put it back: `dict(ranked)` adds the pairs to a new dictionary, one after the other.', duration: 6000 },
    { caption: 'Why does the order survive? A dictionary keeps its entries in the order they were **added**, and we added them from largest to smallest.', duration: 8000 },
    { caption: 'A trap: `sorted(d, reverse=True)`. Looping over a dictionary gives only its **keys**, so this sorts the names and drops the amounts.', duration: 8500 },
    { caption: 'In the interview: sort `d.items()` by the value, then rebuild with `dict`. Sorting n entries takes **O(n log n)** time.' },
  ],
  Scene,
});

'use client';
import { Arrow, BarChart, Box, Counter, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   cheap append (no copy) success · append that triggers a resize danger
 *   saved coins in flight warning · the amortized bound (3 per append) accent
 */

// Capacity starts at 1 and doubles. Cost = 1 write + items copied on a resize.
const COSTS: number[] = [];
{
  let cap = 1;
  let n = 0;
  for (let i = 1; i <= 17; i++) {
    let cost = 1;
    if (n === cap) {
      cost += n;
      cap *= 2;
    }
    n++;
    COSTS.push(cost);
  }
}
// COSTS = [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1, 17]; total 48

const PX = 80;
const PY = 230;
const PW = 840;
const PH = 300;
const MAX = 17;
const GAPW = PW / COSTS.length;
const barCx = (i: number) => PX + i * GAPW + GAPW / 2;
const barTop = (i: number) => PY + PH - (COSTS[i]! / MAX) * PH;
const yOf = (v: number) => PY + PH - (v / MAX) * PH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shown = c.pick({ 0: 0, 1: 4, 2: 8, 3: 16, 4: 17 });
  const total = COSTS.slice(0, shown).reduce((a, b) => a + b, 0);
  const avg = shown ? total / shown : 0;
  const bars = COSTS.slice(0, shown).map((v, i) => ({ label: String(i + 1), value: v, tone: (v > 1 ? 'danger' : 'success') as 'danger' | 'success' }));
  const summary = s >= 7;

  return (
    <>
      <SceneTitle sub="cost of each append to a dynamic array (capacity starts at 1, doubles)">Spikes average out</SceneTitle>

      {!summary && (
        <>
          <Label x={PX} y={160} anchor="start" size="sm" tone="muted">
            cost = 1 write + items copied if the array was full
          </Label>
          <BarChart bars={bars} x={PX} y={PY} w={PW} h={PH} max={MAX} yLabel="steps" />
          <Label x={PX + PW} y={PY + PH + 60} anchor="end" size="xs" tone="faint">
            append number
          </Label>

          <Counter x={PX} y={PY + PH + 120} value={total} size="lg" anchor="start" label="TOTAL STEPS" show={s >= 1} />
          <Counter x={PX + 260} y={PY + PH + 120} value={shown} size="lg" anchor="start" label="APPENDS" show={s >= 1} />
          <Counter x={PX + 500} y={PY + PH + 120} value={avg} size="lg" anchor="start" tone="accent" label="STEPS PER APPEND" format={(v) => v.toFixed(2)} show={s >= 1} />

          {/* banker's view: the 8 cheap-run appends each saved 2 coins, which pay for copying 16 */}
          {s === 5 &&
            [8, 9, 10, 11, 12, 13, 14, 15].map((i, k) => (
              <Travel key={`coin${i}`} path={[[barCx(i), barTop(i) - 40], [barCx(i), PY - 10], [barCx(16), PY - 10], [barCx(16), barTop(16) + 30]]} label="+2" tone="warning" w={46} h={30} duration={1.6} delay={0.4 + k * 0.3} absorb />
            ))}
          <Label x={barCx(16) - 30} y={PY - 45} anchor="end" size="sm" tone="warning" show={s === 5} delay={3}>
            8 appends x 2 saved coins = 16 copies paid
          </Label>

          {/* the amortized bound */}
          <Arrow from={[PX, yOf(3)]} to={[PX + PW, yOf(3)]} tone="accent" head="none" dashed show={s >= 6} />
          <Label x={barCx(9)} y={yOf(3) - 30} anchor="start" size="sm" tone="accent" weight={650} show={s >= 6}>
            3 per append covers it
          </Label>
        </>
      )}

      {summary && (
        <>
          <Label x={500} y={210} size="lg" weight={650}>
            n appends cost under 3n steps
          </Label>
          <Label x={500} y={275} size="sm" tone="muted" mono>
            writes n  +  copies (1 + 2 + 4 + ... &lt; 2n)
          </Label>
          <Box x={270} y={440} w={400} h={170} tone="accent" fill="soft" label="amortized" labelSize="md" sub="a guarantee for ANY sequence" />
          <Box x={730} y={440} w={400} h={170} tone="muted" fill="surface" label="average case" labelSize="md" sub="expected cost over random inputs" />
          <Label x={500} y={600} size="sm" tone="danger" wrap={820}>
            one single append can still take O(n)
          </Label>
          <Label x={500} y={650} size="sm" tone="muted" wrap={820}>
            fixed +10 growth instead of doubling: O(n²) total
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Spikes average out',
  steps: [
    { caption: 'A dynamic array starts with capacity 1 and doubles when full. Each `append` costs **1 write**, plus copying every item if the array was full. The chart will show the cost of each append.', duration: 9500 },
    { caption: 'Appends 1 to 4 cost 1, 2, 3, 1. Appends 2 and 3 found the array full, so they copied 1 and then 2 items. So far: 7 steps for 4 appends.', duration: 9500 },
    { caption: 'Append 5 copies 4 items: a spike of 5. Appends 6, 7 and 8 have free slots: 1 each.', duration: 7500 },
    { caption: 'Append 9 copies 8: a spike of 9. Then **seven** cheap appends. Each spike is bigger, but the cheap run after it is just as much longer.', duration: 9000 },
    {
      caption: 'Append 17 copies 16 items: the biggest spike yet. Yet the total is 48 steps for 17 appends, about **2.8 per append**.',
      checkpoint: {
        prompt: 'Append 17 copies all 16 items. What happens to the average cost per append?',
        options: ['It jumps to about n, so appends are O(n)', 'It stays under 3 steps per append', 'It drops to exactly 1'],
        answer: 1,
        explanation: 'The total is 17 writes plus 1 + 2 + 4 + 8 + 16 = 31 copies, 48 steps. 48 / 17 is about 2.8: still a small constant.',
      },
      duration: 8000,
    },
    { caption: 'The banker\'s view: charge every append 3 coins, spend 1 on its write and save 2. The 8 appends since the last resize saved **16 coins**, exactly enough to copy 16 items.', duration: 11000 },
    { caption: 'So a flat charge of **3 per append** always covers the spikes. Total cost under 3n means each append is **O(1) amortized**.', duration: 8000 },
    { caption: 'Amortized is a **guarantee** for any sequence, not an average over random inputs, and it does not make each single append fast. Doubling is essential: growing by a fixed number of slots costs O(n²).', duration: 11000 },
    { caption: 'Interview answer: one append can cost O(n) on a resize, but capacity doubles, so the copies sum to under 2n and n appends cost under 3n steps: O(1) amortized. That is a guarantee over the whole sequence.', duration: 10500 },
  ],
  Scene,
});

'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: recorded prices info · the row being visited accent · filled prices success · still missing warning · wrong prices danger
 */

const CODE = 'def fill_gaps(df):\n    df = df.sort_values("day")\n    filled = df["price"].ffill()\n    return df.assign(price=filled)';
/** Days in the order the rows arrive. */
const ARRIVE = [2, 5, 3, 1, 6, 4];
const KNOWN: Record<number, number> = { 2: 20, 5: 35 };
const GOOD: Record<number, number> = { 3: 20, 4: 20, 6: 35 };
/** Step in which each gap is filled, when the rows are sorted. */
const AT: Record<number, number> = { 3: 4, 4: 4, 6: 5 };
const DX = 105;
const PX = 235;
const y = (r: number) => 418 + r * 56;
const H = 46;
const MX = 560;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const unsorted = s === 0 || trap;
  const row = (d: number) => (unsorted ? ARRIVE.indexOf(d) : d - 1);
  /** Days visited in this step. */
  const visit = c.pick<number[]>({ 0: [], 2: [1], 3: [2], 4: [3, 4], 5: [5, 6], 6: [] });
  const mem = c.pick<string>({ 0: '', 2: '?', 3: '20', 5: '35', 6: '' });
  const memBefore = c.pick<string>({ 0: '', 2: '?', 3: '?', 4: '20', 5: '20', 6: '' });
  const memRow = c.pick({ 0: 0, 2: 0, 3: 1, 4: 2.5, 5: 4.5, 6: 0 });
  const my = y(memRow);
  const learns = s === 3 || s === 5;

  return (
    <>
      <SceneTitle sub="a price holds until a new one is recorded">Fill gaps with the last known value</SceneTitle>
      <CodeBlock x={40} y={125} w={560} lineH={42} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3], 6: [4], 7: [2], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Label x={DX - 50} y={367} anchor="start" size="sm" mono tone="muted">day</Label>
      <Label x={PX - 60} y={367} anchor="start" size="sm" mono tone="muted">price</Label>
      {[1, 2, 3, 4, 5, 6].map((d) => {
        const k = KNOWN[d];
        const on = visit.includes(d);
        const at = AT[d];
        const filledNow = at === s;
        const filled = at !== undefined && s >= at && !trap;
        const missing: Tone = d === 1 && s >= 2 && !trap ? 'warning' : 'faint';
        const delay = s === 1 || trap ? 0.3 : 0;
        const lateFill = d === 4 ? 1.8 : d === 3 ? 1.2 : 2.6;
        return (
          <g key={d}>
            <Box x={DX} y={y(row(d))} w={100} h={H} label={String(d)} labelSize="sm" mono tone={on ? 'accent' : 'ink'} delay={delay} />
            <Box x={PX} y={y(row(d))} w={130} h={H} label={k ? `${k}.0` : 'NaN'} labelSize="sm" mono tone={k ? 'info' : missing} fill={k ? 'soft' : 'surface'} dashed={!k} delay={delay} />
            <Box key={`bg${d}`} x={PX} y={y(row(d))} w={130} h={H} tone="success" show={filled} delay={filledNow ? lateFill : 0} />
            <Box key={`f${d}`} x={PX} y={y(row(d))} w={130} h={H} label={`${GOOD[d] ?? ''}.0`} labelSize="sm" mono tone="success" fill="soft" show={filled} delay={filledNow ? lateFill : 0} />
          </g>
        );
      })}

      {/* the remembered value walks down beside the rows */}
      <Label x={MX - 105} y={my - 58} anchor="start" size="sm" tone="muted" show={c.during(2, 5)}>last known price</Label>
      <Box x={MX} y={my} w={210} h={62} show={c.during(2, 5)} tone="info" />
      <Label key={`mb${memBefore}`} x={MX} y={my} size="md" mono weight={650} tone="muted" show={learns}>{memBefore === '?' ? 'none yet' : `${memBefore}.0`}</Label>
      <Box key={`mc${s}`} x={MX} y={my} w={210} h={62} tone="info" show={c.during(2, 5)} delay={learns ? 1.4 : 0} />
      <Box key={`mv${s}`} x={MX} y={my} w={210} h={62} label={mem === '?' ? 'none yet' : `${mem}.0`} mono tone="info" fill="soft" show={c.during(2, 5)} delay={learns ? 1.4 : 0} />
      {learns && <Travel key={`l${s}`} path={[[PX, y(row(s === 3 ? 2 : 5))], [MX, my]]} label={`${mem}.0`} tone="info" delay={0.5} duration={0.9} absorb />}
      {s === 4 && [3, 4].map((d, k) => <Travel key={d} path={[[MX - 60, my], [PX, y(d - 1)]]} label="20.0" tone="success" delay={0.4 + k * 0.6} duration={0.8} absorb />)}
      {s === 5 && <Travel path={[[MX - 60, my], [PX, y(5)]]} label="35.0" tone="success" delay={1.8} duration={0.8} absorb />}

      <Label x={330} y={y(0)} anchor="start" size="sm" tone="warning" wrap={600} show={s === 6 || s >= 8} delay={0.3}>nothing before day 1, so it stays missing</Label>
      <Label x={330} y={y(2) + 28} anchor="start" size="sm" tone="success" show={s === 6 || s >= 8} delay={0.6}>20 holds from day 2 to day 4</Label>
      <Label x={330} y={y(4) + 28} anchor="start" size="sm" tone="success" show={s === 6 || s >= 8} delay={0.9}>35 holds from day 5</Label>

      {/* trap: ffill on the rows as they arrived */}
      {trap && [3, 1, 6, 4].map((d, k) => {
        const tone: Tone = d === 6 ? 'success' : 'danger';
        return (
          <g key={`x${d}`}>
            <Box x={PX} y={y(ARRIVE.indexOf(d))} w={130} h={H} tone={tone} delay={1.8 + k * 0.3} />
            <Box x={PX} y={y(ARRIVE.indexOf(d))} w={130} h={H} label="35.0" labelSize="sm" mono tone={tone} fill="soft" delay={1.8 + k * 0.3} />
            <Travel path={[[PX, y(1)], [PX, y(ARRIVE.indexOf(d))]]} label="35.0" tone={tone} delay={1.2 + k * 0.3} duration={0.6} absorb />
            <Label x={330} y={y(ARRIVE.indexOf(d))} anchor="start" size="sm" tone={tone} delay={2 + k * 0.3}>{({ 3: 'wrong: 35 came two days later', 1: 'wrong: no price was known yet', 6: 'right, by luck', 4: 'wrong: should be 20' } as Record<number, string>)[d]!}</Label>
          </g>
        );
      })}
      <Label x={640} y={190} anchor="start" size="sm" tone="danger" wrap={310} show={trap} delay={0.3}>without the sort, the row above is not the day before</Label>
      <Label x={640} y={190} anchor="start" size="sm" tone="success" wrap={310} show={s >= 8} delay={0.3}>sort by time first, then ffill</Label>
    </>
  );
}

export default defineChapter({
  title: 'Fill gaps with the last known value in pandas',
  steps: [
    { caption: 'A price is recorded only when it **changes**. The other days are empty, which pandas shows as `NaN`. The rows also arrive out of order. Fill each gap with the last known price.', duration: 10000 },
    { caption: 'First put the rows in **time order** with `sort_values("day")`.', duration: 5500 },
    { caption: '`ffill` means **forward fill**. It walks down the column and remembers the last price it saw. On day 1 there is nothing to remember yet, so the gap stays.', duration: 9000 },
    { caption: 'Day 2 has a price: 20. Remember it.', duration: 5000 },
    { caption: 'Days 3 and 4 are empty. Each gets the remembered **20**.', duration: 5500 },
    { caption: 'Day 5 has a new price, so 35 replaces 20. Day 6 is empty and gets **35**.', duration: 7000 },
    { caption: '`assign` returns the table with the filled column. Only day 1 is still missing. Ask what should happen there.', duration: 7500 },
    {
      caption: 'Without the sort, `ffill` still uses the row above. Day 3 gets **35**, a price from the future. No error warns you.',
      duration: 9500,
      checkpoint: {
        prompt: 'Now skip the sort. The rows arrive as day 2 (20), day 5 (35), day 3 (empty). Which price does day 3 get?',
        options: ['20, the price of day 2', '35, the price of day 5', 'It stays empty'],
        answer: 1,
        explanation: 'ffill does not look at the day column. It takes the last value above, and that is 35.',
      },
    },
    { caption: 'In the interview: **sort by time, then ffill**. It suits values that hold until they change, such as a price. With several products, fill each product separately.' },
  ],
  Scene,
});

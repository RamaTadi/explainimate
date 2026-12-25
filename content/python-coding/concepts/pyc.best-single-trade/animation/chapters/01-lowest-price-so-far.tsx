'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: today accent · lowest price so far info · best profit success · the wrong shortcut danger
 */

const CODE = 'def max_profit(prices):\n    low, best = prices[0], 0\n    for p in prices:\n        low = min(low, p)\n        best = max(best, p - low)\n    return best';
const P = [52, 48, 60, 41, 50, 57, 45];
/** Day of the lowest price so far, for each day. */
const LOW_DAY = [0, 1, 1, 3, 3, 3, 3];
const BEST = [0, 0, 12, 12, 12, 16, 16];
const px = (d: number) => 110 + d * 125;
const py = (v: number) => 678 - (v - 41) * 12.5;

/** One variable: the name stays, a changed value fades in after `delay` (when the moving item has arrived). */
function Var({ x, y, name, v, tone = 'ink', delay = 0, gap = 130 }: { x: number; y: number; name: string; v?: string | number; tone?: Tone; delay?: number; gap?: number }) {
  return (
    <>
      <Label x={x} y={y} anchor="start" size="sm" mono tone="muted">{name}</Label>
      {v !== undefined && <Label key={String(v)} x={x + gap} y={y} anchor="start" size="sm" mono weight={650} tone={tone} delay={delay}>{String(v)}</Label>}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const day = Math.min(Math.max(s - 1, 0), 6);
  const running = c.during(1, 7);
  const p = P[day] ?? 0;
  const lowDay = LOW_DAY[day] ?? 0;
  const low = P[lowDay] ?? 0;
  const gain = p - low;
  const best = BEST[day] ?? 0;
  const improved = best !== (BEST[day - 1] ?? 0);
  const trap = s === 8;
  const end = s >= 9;
  const toneOf = (d: number): Tone => {
    if (trap) return d === 2 || d === 3 ? 'danger' : 'muted';
    if (end) return d === 3 || d === 5 ? 'success' : 'muted';
    if (!running) return 'ink';
    if (d === lowDay) return 'info';
    return d === day ? 'accent' : 'muted';
  };

  return (
    <>
      <SceneTitle sub="buy once, sell once on a later day">Best profit from one trade</SceneTitle>
      <CodeBlock x={40} y={125} w={550} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [3, 4], 3: [3, 5], 4: [3, 4], 5: [3, 5], 8: [], 9: [6] })} />

      {running && (
        <>
          <Var x={650} y={150} name="p" v={p} tone="accent" gap={150} />
          <Var x={650} y={200} name="low" v={low} tone="info" delay={0.6} gap={150} />
          <Var x={650} y={250} name="p - low" v={gain} tone={improved ? 'success' : 'ink'} delay={1.1} gap={150} />
          <Var x={650} y={300} name="best" v={best} tone="success" delay={1.7} gap={150} />
        </>
      )}
      <Label x={650} y={190} anchor="start" size="sm" tone="danger" wrap={320} show={trap}>max - min = 60 - 41 = 19, but 60 came before 41</Label>
      <Label x={650} y={170} anchor="start" size="md" mono tone="success" weight={650} show={end}>57 - 41 = 16</Label>
      <Label x={650} y={235} anchor="start" size="sm" tone="success" wrap={320} show={end}>one pass: O(n)</Label>

      {P.slice(1).map((v, i) => (
        <Arrow key={i} from={[px(i), py(P[i] ?? 0)]} to={[px(i + 1), py(v)]} tone="faint" head="none" trim={32} />
      ))}
      {running && lowDay < day && <Arrow key={`low${lowDay}`} from={[px(lowDay), py(low)]} to={[px(day), py(low)]} tone="info" head="none" trim={[32, 0]} />}
      {running && gain > 0 && <Arrow key={`g${s}`} from={[px(day), py(low)]} to={[px(day), py(p) + 22]} tone={improved ? 'success' : 'accent'} width="bold" delay={0.7} />}
      {trap && <Arrow from={[px(2), py(60)]} to={[px(3), py(41)]} tone="danger" width="bold" trim={[26, 26]} />}
      {end && <Arrow from={[px(3), py(41)]} to={[px(5), py(57)]} tone="success" width="bold" trim={[34, 34]} />}
      {P.map((v, d) => {
        const tone = toneOf(d);
        return <Box key={d} x={px(d)} y={py(v)} w={58} h={42} label={String(v)} labelSize="sm" mono tone={tone} fill="surface" strokeWidth={tone === 'muted' || tone === 'ink' ? 'base' : 'bold'} opacity={running && d > day ? 0.4 : 1} />;
      })}
      {running && gain > 0 && <Label key={`t${s}`} x={px(day) + (day === 2 ? -12 : day === 6 ? 36 : 14)} y={(py(low) + py(p) + 22) / 2} anchor={day === 2 ? 'end' : 'start'} size="sm" mono weight={650} tone={improved ? 'success' : 'accent'} delay={1.1}>{`+${gain}`}</Label>}
      {P.map((_, d) => <Label key={`d${d}`} x={px(d)} y={728} size="xs" tone="faint">{`day ${d}`}</Label>)}
    </>
  );
}

export default defineChapter({
  title: 'Best profit from one buy and one sell',
  steps: [
    { caption: 'A stock price for each of 7 days. Buy on one day and sell on a **later** day. What is the largest profit?' },
    { caption: 'Walk through the days once and remember two things: `low`, the lowest price so far, and `best`, the largest profit so far. Day 0: `low` is 52, `best` is 0.' },
    { caption: 'Day 1: 48 is cheaper, so `low` drops to 48. Selling today would earn nothing.', duration: 5500 },
    { caption: 'Day 2: selling at 60, after buying at the lowest price so far, earns 60 − 48 = **12**. That beats 0, so `best` is 12.' },
    { caption: 'Day 3: 41 is a new lowest price. `low` becomes 41. `best` stays 12, because that trade was already possible.' },
    {
      caption: 'Day 4: 50 − 41 = 9. That is less than 12, so `best` does not change.',
      duration: 6000,
      checkpoint: {
        prompt: 'low is now 41 and best is 12. Today the price is 50. What happens to best?',
        options: ['It becomes 9', 'It stays 12', 'It becomes 21'],
        answer: 1,
        explanation: 'Selling today earns 50 − 41 = 9. max(12, 9) is 12, so best stays.',
      },
    },
    { caption: 'Day 5: 57 − 41 = **16**. A new best.', duration: 5500 },
    { caption: 'Day 6: 45 − 41 = 4, not better. The walk is over, and the answer is 16.', duration: 5500 },
    { caption: 'The trap: highest price minus lowest price gives 19. But 60 came on day 2 and 41 on day 3, so you would sell **before** buying. The order of days matters.' },
    { caption: 'In the interview: for each day, ask "what if I sell today?" and compare with the lowest price so far. One pass, **O(n)** time, and only two values to remember.' },
  ],
  Scene,
});

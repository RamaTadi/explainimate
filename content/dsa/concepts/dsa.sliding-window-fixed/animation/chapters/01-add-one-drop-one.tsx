'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Sweep, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values               ink
 *   the window           accent (dashed frame)
 *   entering item        success (its "+x" in flight too)
 *   leaving item         danger (its "−x" in flight too)
 *   best so far          info
 */

const A = [2, 1, 5, 1, 3, 2];
const K = 3;
const CODE = `def max_window_sum(a, k):
    window = sum(a[:k])
    best = window
    for i in range(k, len(a)):
        window += a[i] - a[i - k]
        best = max(best, window)
    return best`;

// Window sums, computed by sliding: window w covers a[w .. w+K-1].
const SUMS: number[] = [A.slice(0, K).reduce((x, y) => x + y, 0)];
for (let i = K; i < A.length; i++) SUMS.push(SUMS[SUMS.length - 1]! + A[i]! - A[i - K]!);
const BEST = SUMS.map((_, w) => Math.max(...SUMS.slice(0, w + 1)));

const AX = 266;
const AY = 540;
const SUM_X = 840;
const SUM_Y = 250;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // step 1 shows window 0; steps 2, 3, 4 slide to windows 1, 2, 3
  const w = s <= 1 ? 0 : Math.min(s - 1, SUMS.length - 1);
  const sliding = s >= 2 && s <= 4;
  const enter = w + K - 1;
  const leave = w - 1;
  const winX = (cellX(AX, w) + cellX(AX, w + K - 1)) / 2;
  const hl: Record<number, Tone> = {};
  if (sliding) hl[enter] = 'success';
  const lines = c.pick<number[]>({ 0: [], 1: [2, 3], 2: [5, 6], 5: [] });

  return (
    <>
      <SceneTitle sub="add the item that enters, drop the one that leaves">Fixed-size sliding window</SceneTitle>
      <CodeBlock code={CODE} x={40} y={135} w={580} lineH={34} highlight={lines} focus={lines.length > 0} />

      <Cells values={A} x={AX} y={AY} highlight={hl} dim={sliding ? [leave] : []} indices={false} />
      <Label x={AX} y={AY - 82} anchor="start" size="sm" mono tone="muted">{`a, k = ${K}`}</Label>
      <Box x={winX} y={AY} w={K * 78 + 12} h={92} dashed tone="accent" fill="none" show={s >= 1} />
      <Label x={winX} y={AY + 72} size="sm" tone="accent" show={s >= 1}>window</Label>
      {sliding && (
        <>
          <Label x={cellX(AX, leave)} y={AY + 72} size="sm" tone="danger" weight={620}>leaves</Label>
          <Label x={cellX(AX, enter)} y={AY + 104} size="sm" tone="success" weight={620}>enters</Label>
          <Travel key={`out${s}`} path={[[cellX(AX, leave), AY - 50], [cellX(AX, leave), 420], [SUM_X, 420], [SUM_X, SUM_Y + 40]]} label={`−${A[leave]}`} tone="danger" delay={0.5} duration={1.2} absorb />
          <Travel key={`in${s}`} path={[[cellX(AX, enter), AY - 50], [cellX(AX, enter), 440], [SUM_X, 440], [SUM_X, SUM_Y + 40]]} label={`+${A[enter]}`} tone="success" delay={1.3} duration={1.2} absorb />
        </>
      )}

      {/* the first window is added up once, item by item */}
      <Sweep values={s === 1 ? [0, K] : [s >= 1 ? K : 0]} duration={2.4} delay={0.5} ease="inOut">
        {(v) => {
          const n = Math.round(v);
          const shown = s === 1 ? A.slice(0, n).reduce((x, y) => x + y, 0) : SUMS[w]!;
          return <Box x={SUM_X} y={SUM_Y} w={220} h={90} tag="window sum" mono labelSize="xl" label={s >= 1 ? String(shown) : '?'} tone="accent" fill="soft" key="sum" />;
        }}
      </Sweep>
      <Label x={SUM_X} y={SUM_Y + 70} size="sm" mono tone="muted" show={sliding} key={`f${s}`} delay={2.6}>{sliding ? `${SUMS[w - 1]} + ${A[enter]} − ${A[leave]} = ${SUMS[w]}` : ''}</Label>
      <Box x={SUM_X} y={SUM_Y + 160} w={220} h={70} tag="best" mono labelSize="lg" label={String(BEST[w])} tone="info" fill="soft" show={s >= 1} glow={s === 3} glowTone="info" />

      <Label x={500} y={720} size="sm" tone="danger" show={s === 0} delay={0.5}>re-adding every window: about n windows × k additions = O(n·k)</Label>
      <Label x={500} y={720} size="sm" tone="success" weight={620} show={s >= 5}>every item enters once and leaves once: O(n) time, O(1) space</Label>
    </>
  );
}

export default defineChapter({
  title: 'Add one, drop one',
  steps: [
    { caption: 'Find the largest sum of **3 neighbouring items**. Adding up every window from scratch costs k additions per window, about **O(n·k)** in total.', duration: 8500 },
    { caption: 'Add up the first window once: 2 + 1 + 5 = **8**. That is also the best so far.', duration: 7500 },
    { caption: 'Slide one step right. Two windows next to each other share k − 1 items, so only two things change: **1 enters**, **2 leaves**. 8 + 1 − 2 = 7.', duration: 11000 },
    {
      caption: 'Slide again: 3 enters and 1 leaves. 7 + 3 − 1 = **9**, the new best.',
      duration: 9000,
      checkpoint: {
        prompt: 'The window [1, 5, 1] has sum 7. Sliding right, 3 enters and 1 leaves. What is the new sum?',
        options: ['9', '8', '11'],
        answer: 0,
        explanation: 'Add the entering item and subtract the leaving one: 7 + 3 − 1 = 9. No need to add 5 + 1 + 3 again.',
      },
    },
    { caption: 'Last slide: 2 enters and 5 leaves, 9 + 2 − 5 = 6. The best stays **9**, from `[5, 1, 3]`.', duration: 8000 },
    { caption: 'Each slide is one addition and one subtraction, **O(1)**, however big k is. Every item enters the window once and leaves once: **O(n)** time, and only `window` and `best` are stored: O(1) space.', duration: 10500 },
    { caption: 'Interview answer: keep a running value for the current window of size k. Sliding one step adds the entering item and subtracts the leaving one in O(1), so the whole scan is O(n) time and O(1) space instead of O(n·k).', duration: 11000 },
  ],
  Scene,
});

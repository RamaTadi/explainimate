'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   indices waiting on the stack info · the number being read accent
 *   an index that just got its answer success · "no greater element" muted
 */

const NUMS = [2, 1, 5, 3, 4];

/** Next-greater-element scan, processing indices 0..upto-1. */
function run(upto: number) {
  const ans: (number | null)[] = NUMS.map(() => null);
  const stack: number[] = [];
  const poppedAt: Record<number, number> = {}; // popped index -> index that popped it
  for (let i = 0; i < upto; i++) {
    const x = NUMS[i]!;
    while (stack.length && NUMS[stack[stack.length - 1]!]! < x) {
      const j = stack.pop()!;
      ans[j] = x;
      poppedAt[j] = i;
    }
    stack.push(i);
  }
  return { ans, stack, poppedAt };
}

// steps 1..5 read index step-1; step 6+ is the end of the scan
const UPTO: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };

const BX = (i: number) => 150 + i * 130;
const BASE = 470;
const UNIT = 60;
const SX = 860;
const SBASE = 625;
const ROW = 60;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const upto = c.pick(UPTO);
  const end = s >= 6;
  const { ans, stack, poppedAt } = run(upto);
  const cur = s >= 1 && s <= 5 ? upto - 1 : null;

  const barTone = (i: number): Tone => {
    if (i === cur) return 'accent';
    if (poppedAt[i] === cur && cur !== null) return 'success';
    if (stack.includes(i)) return end ? 'muted' : 'info';
    if (ans[i] !== null) return 'success';
    return 'faint';
  };
  const ansVals = NUMS.map((_, i) => (ans[i] !== null ? ans[i]! : end && stack.includes(i) ? -1 : null));
  const ansHl: Record<number, Tone> = {};
  NUMS.forEach((_, i) => {
    if (poppedAt[i] === cur && cur !== null) ansHl[i] = 'success';
    if (end && stack.includes(i)) ansHl[i] = 'muted';
  });

  return (
    <>
      <SceneTitle sub="for each number, the first bigger number to its right">Monotonic stack: next greater element</SceneTitle>

      {/* bars */}
      {NUMS.map((v, i) => (
        <Box key={`b${i}`} x={BX(i)} y={BASE - (v * UNIT) / 2} w={88} h={v * UNIT} label={String(v)} mono tone={barTone(i)} fill="soft" radius={8} glow={i === cur && s === 3} />
      ))}
      {NUMS.map((_, i) => (
        <Label key={`i${i}`} x={BX(i)} y={BASE + 24} size="xs" mono tone="faint">{`i=${i}`}</Label>
      ))}

      {/* answer arrows: each popped index points at the number that popped it */}
      {Object.entries(poppedAt).map(([j, i]) => {
        const jj = Number(j);
        const fresh = i === cur;
        return (
          <Arrow key={`a${j}`} from={[BX(jj), BASE - NUMS[jj]! * UNIT - 8]} to={[BX(i) - 20, BASE - NUMS[i]! * UNIT - 8]} bend={0.25} tone={fresh ? 'success' : 'faint'} width={fresh ? 'bold' : 'base'} draw delay={fresh ? 0.4 + (cur! - jj) * 0.3 : 0} />
        );
      })}

      {/* answers */}
      <Cells values={ansVals} x={BX(0) - 36} y={585} cell={72} gap={58} highlight={ansHl} indices={false} label="answer" />

      {/* the stack of waiting indices */}
      <Label x={SX} y={SBASE - 3 * ROW - 30} size="xs" tone="faint">stack: waiting indices</Label>
      <Box x={SX} y={SBASE - ROW} w={170} h={3 * ROW + 20} tone="faint" fill="none" dashed radius={14} />
      {stack.map((i, lvl) => (
        <Box key={`s${i}`} x={SX} y={SBASE - lvl * ROW} w={140} h={50} label={`i=${i} (${NUMS[i]})`} labelSize="sm" mono tone={end ? 'muted' : 'info'} fill="soft" from="down" />
      ))}

      <Label x={420} y={700} size="sm" tone="accent" show={s === 7}>pushed once, popped at most once: O(n)</Label>
      <Label x={420} y={700} size="sm" tone="muted" show={s === 0}>checking every pair would cost O(n²)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Knock out the smaller',
  steps: [
    { caption: 'For each number in `[2, 1, 5, 3, 4]`, find the **next greater element**: the first number to its right that is bigger. Scanning right from every number would compare every pair, O(n²). A stack does it in one pass.', duration: 10500 },
    { caption: 'Keep a stack of indices still **waiting** for their answer. Read 2 at index 0: nobody is waiting, so push index 0.', duration: 7500 },
    { caption: 'Read 1: it is not bigger than 2 on top, so it answers nobody. Push index 1. The waiting values go down from bottom to top: 2, then 1. That ordering is why it is called a **monotonic** stack.', duration: 10000 },
    {
      caption: 'Read 5. It beats the top (1), so pop index 1: its answer is 5. It also beats the new top (2): pop index 0, answer 5. Then push index 2.',
      duration: 10000,
      checkpoint: { prompt: 'The stack holds 2 and 1 (top), and 5 arrives. Which waiting numbers get 5 as their answer?', options: ['Only 1, the top', 'Both 1 and 2', 'Neither'], answer: 1, explanation: 'Keep popping while the top is smaller than 5. Both 1 and 2 are smaller, so both get their answer; then 5 waits on the stack.' },
    },
    { caption: 'Read 3. It is smaller than 5 on top, so nothing pops. Push index 3: the stack still goes down, 5 then 3.', duration: 7000 },
    { caption: 'Read 4. It beats 3, so pop index 3: answer 4. It does not beat 5, so popping **stops** there. Push index 4.', duration: 8000 },
    { caption: 'The scan is over. Indices 2 and 4 are still waiting: nothing to their right is bigger, so their answer is -1. Final answer: `[5, 5, -1, 4, -1]`.', duration: 8500 },
    { caption: 'Why is this fast when there is a loop inside a loop? Every index is pushed **once** and popped **at most once**, so all the pops together cost at most n. Total work is O(n).', duration: 9000 },
    { caption: 'Interview answer: keep a stack of indices whose values decrease; each new number pops every smaller top and becomes their next greater element. O(n). Store indices, not values, so you can also answer "how many days until warmer" as i minus the popped index.', duration: 11500 },
  ],
  Scene,
});

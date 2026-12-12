'use client';
import { Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   problem cards ink · signal words in the statement warning · technique buckets muted
 *   the bucket a card lands in accent · too slow danger · fast enough success
 */

const BUCKETS = [
  { name: 'two pointers', pre: 'needs sorted order' },
  { name: 'sliding window', pre: 'rule stays broken as it grows' },
  { name: 'binary search', pre: 'yes/no flips exactly once' },
  { name: 'hash map', pre: 'costs O(n) extra memory' },
  { name: 'BFS', pre: 'every move costs the same' },
];
const BX = 790;
const by = (k: number) => 190 + k * 108;

const CARDS = [
  { text: 'Sorted array: find two numbers that add up to a target.', signals: 'sorted · pair', short: 'pair sum' },
  { text: 'Find the longest substring with no repeated character.', signals: 'contiguous · longest', short: 'substring' },
  { text: 'Find the first bad version; every version after a bad one is also bad.', signals: 'answer flips from no to yes once', short: 'first bad' },
  { text: 'Unsorted array: find two numbers that add up to a target.', signals: 'unsorted · seen before?', short: 'pair sum' },
  { text: 'Fewest moves from start to exit in a grid.', signals: 'fewest steps · equal-cost moves', short: 'fewest moves' },
];
const CX = 290;
const CY = 300;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const k = s >= 1 && s <= 5 ? s - 1 : -1; // current problem card
  const sorted = Math.min(Math.max(s - 1, 0), 5); // buckets that already hold a problem (before this step's card lands)

  return (
    <>
      <SceneTitle sub="the statement's shape names the technique">Picking a pattern</SceneTitle>

      {!card && (
        <>
          {BUCKETS.map((b, i) => {
            const on = i === k;
            const filled = i < sorted;
            return (
              <Box
                key={b.name}
                x={BX}
                y={by(i)}
                w={330}
                h={84}
                label={b.name}
                sub={s === 7 ? b.pre : filled || on ? CARDS[i]!.short : undefined}
                tone={on ? 'accent' : s === 7 ? 'info' : 'muted'}
                fill={on ? 'soft' : 'surface'}
                glow={on}
                delay={on ? 2.6 : 0}
              />
            );
          })}

          {k >= 0 && (
            <g key={`card${k}`}>
              <Box x={CX} y={CY} w={470} h={170} tone="ink" fill="surface" from="left" />
              <Label x={CX} y={CY - 10} size="sm" wrap={420}>
                {CARDS[k]!.text}
              </Label>
              <Label x={CX} y={CY + 140} size="sm" tone="warning" weight={650} wrap={470} delay={0.9}>
                {`signals: ${CARDS[k]!.signals}`}
              </Label>
              <Travel key={`go${k}`} path={[[CX + 235, CY], [BX - 165, by(k)]]} label={CARDS[k]!.short} tone="warning" duration={1} delay={1.6} absorb />
            </g>
          )}

          <Label x={CX} y={300} size="sm" tone="muted" wrap={460} show={s === 0} delay={0.3}>
            brute force often costs O(n²); the right pattern cuts it to O(n) or O(log n)
          </Label>
          <Label x={CX} y={560} size="sm" tone="info" wrap={470} show={s === 4} delay={2.8}>
            same question as the first card, different shape, different tool
          </Label>
          <Label x={CX} y={560} size="sm" tone="muted" wrap={470} show={s === 5} delay={2.8}>
            BFS explores level by level with a queue (a later lesson)
          </Label>

          {/* input size */}
          {s === 6 && (
            <>
              <Label x={CX} y={250} size="md" mono weight={650}>n = 100,000</Label>
              <Label x={CX} y={340} size="sm" mono tone="danger" delay={0.4}>n² ≈ 10,000,000,000 steps</Label>
              <Label x={CX} y={380} size="sm" tone="danger" delay={0.6}>too slow</Label>
              <Label x={CX} y={460} size="sm" mono tone="success" delay={1.2}>n log n ≈ 1,700,000 steps</Label>
              <Label x={CX} y={500} size="sm" tone="success" delay={1.4}>fine</Label>
            </>
          )}
          <Label x={CX} y={330} size="sm" tone="info" wrap={460} show={s === 7}>
            each pattern has a precondition: check it holds before you code
          </Label>
          <Label x={CX} y={430} size="sm" tone="muted" wrap={460} show={s === 7} delay={0.5}>
            negative numbers break a sum window: use prefix sums with a hash map
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={240} size="md" weight={650}>read the shape, then name the pattern</Label>
          <Label x={500} y={310} size="sm" tone="accent" wrap={880}>sorted + pair → two pointers · contiguous → sliding window</Label>
          <Label x={500} y={370} size="sm" tone="accent" wrap={880}>flips once → binary search · seen before → hash map</Label>
          <Label x={500} y={430} size="sm" tone="accent" wrap={880}>fewest steps → BFS</Label>
          <Label x={500} y={510} size="sm" tone="muted" wrap={860}>then check the precondition and the input size</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Read the shape',
  steps: [
    { caption: 'Many problems have an O(n²) brute force. A known **pattern** usually does better, and the problem statement tells you which one. Read its **shape**: what the input looks like and what is asked.', duration: 10000 },
    { caption: '"Sorted array, find two numbers that add up to a target." The signals are **sorted** and **pair**: use **two pointers** from both ends, O(n).', duration: 9500 },
    { caption: '"Longest substring with no repeated character." The signals are **contiguous** (one unbroken stretch) and **longest**: use a **sliding window**, O(n).', duration: 9500 },
    {
      caption: '"First bad version, where every version after a bad one is also bad." The answer flips from no to yes **exactly once**, so halve the range each check: **binary search**, O(log n) checks.',
      duration: 11000,
      checkpoint: {
        prompt: 'Find the first bad version; every version after a bad one is also bad. Which technique fits?',
        options: ['Sliding window', 'Binary search', 'Hash map'],
        answer: 1,
        explanation: 'Is-this-version-bad is a yes/no test that flips once across the range, so each check can discard half of it.',
      },
    },
    { caption: '"**Unsorted** array, find two numbers that add up to a target." Same question as the first card, but not sorted, so two pointers fail. Store seen values in a **hash map** and look up target minus each number: O(n).', duration: 11500 },
    { caption: '"Fewest moves from start to exit in a grid." **Fewest steps** with every move costing the same means **BFS**, breadth-first search, which explores level by level with a queue.', duration: 10000 },
    { caption: 'The input size is a hint too. With n = 100,000, an O(n²) loop is about 10 billion steps: too slow. O(n log n) is under 2 million. A large n asks for an O(n) or O(n log n) pattern.', duration: 11000 },
    { caption: '**Verify** before coding: every pattern has a **precondition**. Two pointers need sorted order; a sum window needs a rule that stays broken as it grows, true only for non-negative numbers; binary search needs one flip. Say why it holds.', duration: 12500 },
    { caption: 'Interview answer: I read the shape. Sorted plus pair means two pointers, a contiguous range means a sliding window, a yes/no that flips once means binary search, lookups mean a hash map, fewest steps means BFS. Then I check the precondition and the input size.', duration: 12500 },
  ],
  Scene,
});

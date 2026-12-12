'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the routine's stages ink · the stage we are on accent · completed stages success
 *   wasted / repeated work danger · the hash map info · the found answer success
 */

const STAGES = ['clarify', 'example', 'brute force', 'find the waste', 'optimize', 'code + test'];
const stageY = (i: number) => 200 + i * 82;
const SX = 150;

// which stage is active per step
const ACTIVE: Record<number, number> = { 0: -1, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6 };

const NUMS = [3, 8, 2, 6];
const WX = 400; // workspace left
const AY = 300;
const ax = (i: number) => cellX(WX, i, 80, 8);

const PAIRS: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

const CODE = 'def two_sum(nums, target):\n    seen = {}  # value -> index\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen:\n            return [seen[need], i]\n        seen[x] = i\n    return None';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const active = c.pick(ACTIVE);
  const card = s >= 7;

  const stageTone = (i: number): Tone => (i === active ? 'accent' : i < active || card ? 'success' : 'ink');
  const arr = s >= 2 && s <= 5;

  return (
    <>
      <SceneTitle sub="Two Sum: indices of two numbers that add up to target">From brute force to optimal</SceneTitle>

      {/* the routine */}
      {STAGES.map((name, i) => {
        const t = stageTone(i);
        return <Box key={name} x={SX} y={stageY(i)} w={220} h={62} label={`${i + 1}. ${name}`} labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} delay={s === 0 ? i * 0.12 : 0} glow={i === active} />;
      })}

      {!card && (
        <>
          {s === 0 && (
            <>
              <Label x={WX} y={230} anchor="start" size="sm" mono>nums = [3, 8, 2, 6]</Label>
              <Label x={WX} y={280} anchor="start" size="sm" mono>target = 8</Label>
              <Label x={WX} y={360} anchor="start" size="sm" tone="muted" wrap={540}>Return the indices of two numbers that add up to target. Don&apos;t jump to a trick: follow the routine.</Label>
            </>
          )}

          {s === 1 && (
            <>
              {['Always exactly one answer?', 'Can one item be used twice?', 'Is the list sorted?', 'What if there is no pair?'].map((q, i) => (
                <Label key={q} x={WX} y={220 + i * 70} anchor="start" size="sm" tone="ink" delay={i * 0.4}>{`? ${q}`}</Label>
              ))}
            </>
          )}

          {arr && (
            <>
              <Label x={WX} y={AY - 80} anchor="start" size="sm" tone="muted">nums, target = 8</Label>
              <Cells values={NUMS} x={WX} y={AY} cell={80} gap={8} highlight={s === 2 || s === 5 ? { 2: 'success', 3: 'success' } : {}} />
            </>
          )}
          <Label x={WX} y={420} anchor="start" size="sm" tone="success" show={s === 2} delay={0.5}>by hand: 2 + 6 = 8 → indices [2, 3]</Label>

          {/* brute force: every pair */}
          {s === 3 &&
            PAIRS.map(([i, j], k) => (
              <Label key={`p${k}`} x={WX + (k % 3) * 190} y={420 + Math.floor(k / 3) * 50} anchor="start" size="sm" mono tone={k === 5 ? 'success' : 'muted'} delay={k * 0.35}>
                {`${NUMS[i]}+${NUMS[j]}=${NUMS[i]! + NUMS[j]!}`}
              </Label>
            ))}
          <Label x={WX} y={560} anchor="start" size="sm" tone="danger" show={s === 3} delay={2.2}>every pair: O(n²) time, O(1) space</Label>

          {/* the waste */}
          {s === 4 && (
            <>
              <Pointer x={ax(0)} y={AY + 50} dir="up" label="x = 3" tone="accent" />
              <Label x={WX} y={490} anchor="start" size="sm" tone="danger" wrap={540}>for x = 3 the inner loop hunts for one value: 8 - 3 = 5</Label>
              <Label x={WX} y={590} anchor="start" size="sm" tone="danger" wrap={540} delay={0.6}>then for 8 it hunts for 0, for 2 it hunts for 6 … each search starts from scratch</Label>
            </>
          )}

          {/* optimize: one pass with a map */}
          {s === 5 && (
            <>
              <Label x={WX} y={420} anchor="start" size="sm" tone="info">seen (hash map: value → index)</Label>
              {[[3, 0], [8, 1], [2, 2]].map(([v, i], k) => (
                <Box key={`m${v}`} x={WX + 60 + k * 140} y={480} w={120} h={56} label={`${v} → ${i}`} mono labelSize="sm" tone="info" fill="soft" delay={0.4 + k * 0.5} />
              ))}
              <Label x={WX} y={560} anchor="start" size="sm" mono tone="success" delay={2}>x = 6: need 2 → in seen → [2, 3]</Label>
              <Label x={WX} y={610} anchor="start" size="sm" tone="success" delay={2.4}>one pass: O(n) time, O(n) space</Label>
            </>
          )}

          {s === 6 && (
            <>
              <CodeBlock x={330} y={170} w={640} lineH={40} code={CODE} highlight={[5, 6]} />
              <Label x={340} y={540} anchor="start" size="sm" tone="ink">trace [3, 8, 2, 6], 8 → [2, 3]</Label>
              <Label x={340} y={590} anchor="start" size="sm" tone="ink" delay={0.4}>edge cases: no pair → None</Label>
              <Label x={340} y={640} anchor="start" size="sm" tone="ink" delay={0.8}>duplicates [4, 4], 8 → [0, 1]</Label>
            </>
          )}
        </>
      )}

      {card && (
        <>
          <Label x={660} y={260} size="sm" tone="ink" wrap={520}>Say the complexity at every stage.</Label>
          <Label x={660} y={360} size="sm" tone="danger" wrap={520} delay={0.3}>brute force O(n²): every pair</Label>
          <Label x={660} y={430} size="sm" tone="success" wrap={520} delay={0.6}>remove the repeated search: O(n)</Label>
          <Label x={660} y={530} size="sm" tone="muted" wrap={520} delay={0.9}>the trade: more memory for less time</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Brute force to optimal',
  steps: [
    { caption: 'A problem you have never seen: **Two Sum**. Given `nums` and `target`, return the indices of two numbers that add up to `target`. Instead of hunting for a trick, follow a fixed routine of six stages.', duration: 11000 },
    { caption: '**Clarify** first. Ask about the input and output: exactly one answer? Can the same item be used twice? Is the list sorted? What if there is no pair? The answers change which solutions are allowed.', duration: 11000 },
    { caption: 'Work a small **example** by hand: `[3, 8, 2, 6]`, target 8. The pair is 2 + 6, so the answer is indices 2 and 3. Now you know exactly what the code must produce.', duration: 9500 },
    { caption: '**Brute force**: try every pair with two nested loops. It is correct, and it is O(n²) time, O(1) extra space. Say it out loud even if you know it is slow: it is your safety net.', duration: 11000 },
    { caption: '**Find the waste.** For each x, the inner loop is searching for one specific value, `target - x`, and it starts that search from scratch every time. Repeated searching is the waste.', duration: 11000 },
    {
      caption: '**Optimize**: remember what you have seen. A **hash map** (a lookup table that finds a key in about one step) stores value → index. At x = 6 we need 2, and 2 is already in the map: answer [2, 3]. One pass, O(n) time, O(n) space.',
      duration: 13000,
      checkpoint: { prompt: 'The waste is "search for target - x again and again". What removes it?', options: ['Sort the list on every step', 'Remember seen values in a hash map, so each search is about one step', 'A third nested loop'], answer: 1, explanation: 'Storing each value with its index as you go makes "have I seen target - x?" a single lookup, turning O(n²) into O(n).' },
    },
    { caption: '**Code and test.** Write it cleanly, trace your example through it, then try edge cases: no pair returns None, and duplicates like [4, 4] with target 8 still give [0, 1] because we check before storing.', duration: 12000 },
    { caption: 'Interview answer: clarify the inputs, work an example, state a brute force with its complexity, find the repeated work, remove it with a better structure, then code and test edge cases, saying time and space at each step.', duration: 11000 },
  ],
  Scene,
});

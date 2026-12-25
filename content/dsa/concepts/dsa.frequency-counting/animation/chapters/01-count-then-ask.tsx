'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   string characters ink · the scanning pointer accent · counts in the map info (in flight too)
 *   repeated characters skipped muted · the answer success · the slow nested approach danger
 */

const S = ['s', 'w', 'i', 's', 's'];
const SX = 60;
const SY = 500;
const CELL = 84;
const GAP = 8;
const CODE = "counts = {}\nfor ch in s:\n    counts[ch] = counts.get(ch, 0) + 1\nfor i, ch in enumerate(s):\n    if counts[ch] == 1:\n        return i";
const ARRAY_CODE = "counts = [0] * 26\nfor ch in s:\n    counts[ord(ch) - ord('a')] += 1";

// Map contents after each step of pass 1 (insertion order).
const MAP: Record<number, [string, number][]> = {
  0: [],
  1: [['s', 1]],
  2: [['s', 1], ['w', 1]],
  3: [['s', 1], ['w', 1], ['i', 1]],
  4: [['s', 3], ['w', 1], ['i', 1]],
};
const PTR: Record<number, number | null> = { 0: null, 1: 0, 2: 1, 3: 2, 4: 4, 5: 0, 6: 1, 7: null };
const ARR = Array.from({ length: 26 }, (_, i) => (i === 18 ? 3 : i === 22 || i === 8 ? 1 : 0));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = c.pick(MAP);
  const ptr = PTR[s] ?? null;
  const pass2 = s >= 5 && s <= 7;
  const arrayView = s >= 8;
  const hl: Record<number, Tone> = {};
  if (s === 4) {
    hl[3] = 'accent';
    hl[4] = 'accent';
  } else if (ptr !== null) hl[ptr] = s === 6 ? 'success' : s === 5 ? 'muted' : 'accent';
  if (s >= 7 && s < 8) hl[1] = 'success';
  const mapHl: Record<number, Tone> = s === 5 ? { 0: 'muted' } : s >= 6 && s <= 7 ? { 1: 'success' } : s >= 1 && s <= 4 ? { [s === 4 ? 0 : map.length - 1]: 'info' } : {};
  const lines = c.pick<number[]>({ 0: [], 1: [2, 3], 5: [4, 5], 6: [5, 6], 7: [] });

  return (
    <>
      <SceneTitle sub="count once, then every question is a lookup">Frequency counting</SceneTitle>

      {!arrayView && (
        <>
          <CodeBlock x={40} y={135} w={620} code={CODE} lineH={38} highlight={lines} focus />
          <Table columns={['char', 'count']} colW={[110, 120]} rowH={52} x={710} y={150} rows={map.map(([k, v]) => [`'${k}'`, v])} rowKeys={map.map(([k]) => k)} highlightRows={mapHl} label="counts" show={s >= 1} />
          <Cells values={S} x={SX} y={SY} cell={CELL} gap={GAP} highlight={hl} label='s = "swiss"' />
          <Pointer x={cellX(SX, ptr ?? 0, CELL, GAP)} y={SY + 66} label={pass2 ? 'i' : 'ch'} tone="accent" length={34} show={ptr !== null} />
          {s >= 1 && s <= 4 && (
            <Travel key={`t${s}`} path={[[cellX(SX, s === 4 ? 4 : s - 1, CELL, GAP), SY - 50], [cellX(SX, s === 4 ? 4 : s - 1, CELL, GAP), 440], [700, 440], [700, 210]]} label="+1" tone="info" delay={0.3} duration={1.2} absorb />
          )}
          <Label x={SX} y={650} anchor="start" size="sm" tone="danger" wrap={880} show={s === 0} delay={0.6}>
            the obvious way re-scans the string for every character: n × n = O(n²)
          </Label>
          <Label x={SX} y={660} anchor="start" size="sm" tone="muted" show={s === 5} delay={0.6}>pass 2: counts['s'] is 3, skip</Label>
          <Label x={SX} y={660} anchor="start" size="sm" tone="success" weight={650} show={s === 6} delay={0.6}>counts['w'] is 1: return 1</Label>
          <Label x={SX} y={640} anchor="start" size="sm" tone="success" show={s === 7}>pass 1: n steps · pass 2: at most n steps</Label>
          <Label x={SX} y={690} anchor="start" size="sm" tone="success" show={s === 7} delay={0.4}>O(n) time instead of O(n²)</Label>
        </>
      )}

      {arrayView && (
        <>
          <CodeBlock x={40} y={135} w={640} code={ARRAY_CODE} lineH={40} highlight={s === 8 ? [3] : []} focus />
          <Label x={60} y={380} anchor="start" size="sm" tone="muted" wrap={880} show={s === 8}>
            only lowercase letters? one slot per letter: 'a' → 0, 'b' → 1, … 'z' → 25
          </Label>
          <Cells values={ARR} x={45} y={520} cell={32} gap={3} highlight={{ 8: 'info', 18: 'info', 22: 'info' }} label="counts: 26 slots" />
          {[['i', 8], ['s', 18], ['w', 22]].map(([ch, i]) => (
            <Label key={ch} x={cellX(45, Number(i), 32, 3)} y={600} size="sm" mono tone="info">{String(ch)}</Label>
          ))}
          <Label x={60} y={670} anchor="start" size="sm" tone="success" wrap={880} show={s >= 9}>
            count once, then each question is an O(1) lookup
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Count, then ask',
  steps: [
    { caption: 'Find the first character that appears **exactly once** in "swiss". Re-counting each character by scanning the whole string again would cost O(n²). Instead, count once.', duration: 9000 },
    { caption: 'Pass 1 walks the string. `counts.get(ch, 0)` gives the count so far, or 0 for a new character, and adds 1. First `s`: counts is now `{s: 1}`.', duration: 9000 },
    { caption: '`w` is new: `{s: 1, w: 1}`.', duration: 4500 },
    { caption: '`i` is new too: `{s: 1, w: 1, i: 1}`.', duration: 4500 },
    { caption: 'The last two characters are both `s`, so its count climbs to 3. One pass, and the map now knows how often every character appears.', duration: 8000 },
    { caption: 'Pass 2 walks the **string** again from the left, because the question is about the first position. `counts[\'s\']` is 3, so skip it.', duration: 8000 },
    {
      caption: 'Index 1 is `w`, and `counts[\'w\']` is **1**, so the answer is index 1. Each check is one O(1) lookup in the map.',
      checkpoint: {
        prompt: 'counts is {s: 3, w: 1, i: 1}. Pass 2 skipped index 0. What does it return?',
        options: ['1 (w)', '2 (i)', '0 (s)'],
        answer: 0,
        explanation: 'Pass 2 scans the string from the left and stops at the first character whose count is 1. That is w at index 1; i also has count 1 but comes later.',
      },
      duration: 8500,
    },
    { caption: 'Two passes of O(1) steps: **O(n)** time instead of O(n²). The map holds one entry per distinct character.', duration: 7500 },
    { caption: 'If the input is only lowercase letters, skip the hash map: use a list of 26 zeros. `ord(ch)` gives a character\'s number code, so `ord(ch) - ord(\'a\')` is the slot: 0 for a, 18 for s, 22 for w.', duration: 11000 },
    { caption: 'Interview answer: count once with `counts[x] = counts.get(x, 0) + 1`, then answer each question with an O(1) lookup, O(n) overall. For lowercase letters, a 26-slot array does the same job.', duration: 9500 },
  ],
  Scene,
});

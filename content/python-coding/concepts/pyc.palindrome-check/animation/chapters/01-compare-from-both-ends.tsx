'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: characters ink · dropped characters and mismatches danger · matched pairs success
 *   left pointer l accent · right pointer r info
 */

const CODE = 'def is_palindrome(s):\n    clean = [c.lower() for c in s\n             if c.isalnum()]\n    l, r = 0, len(clean) - 1\n    while l < r:\n        if clean[l] != clean[r]:\n            return False\n        l += 1\n        r -= 1\n    return True';
const RAW = ['R', 'a', 'c', 'e', "' '", 'c', 'a', 'r', '!'];
const KEEP = [0, 1, 2, 3, 5, 6, 7];
const CLEAN = ['r', 'a', 'c', 'e', 'c', 'a', 'r'];
const X = 60;
const Y = 585;
const PTR: Record<number, [number, number]> = { 0: [0, 6], 4: [1, 5], 5: [2, 4], 6: [3, 3], 7: [0, 3] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const data = s === 7;
  const cleaned = s >= 2;
  const [l, r] = c.pick(PTR);
  const chars = data ? ['d', 'a', 't', 'a'] : cleaned ? CLEAN : RAW;
  const keys = data ? ['d0', 'd1', 'd2', 'd3'] : cleaned ? KEEP : RAW.map((_, i) => i);
  const pointing = c.during(3, 7);
  const comparing = c.during(3, 5);
  const hl: Record<number, Tone> = {};
  if (s === 1) Object.assign(hl, { 4: 'danger', 8: 'danger' });
  if (comparing || s === 6 || s >= 8) for (let i = 0; i <= Math.min(l, 2); i++) Object.assign(hl, { [i]: 'success', [6 - i]: 'success' });
  if (s >= 8) for (let i = 0; i < 7; i++) hl[i] = 'success';
  if (data) Object.assign(hl, { 0: 'danger', 3: 'danger' });
  const watch: [string, string | number][] = [['l', l], ['r', r], ['clean[l]', `"${chars[l]}"`], ['clean[r]', `"${chars[r]}"`]];

  return (
    <>
      <SceneTitle sub="does it read the same forwards and backwards?">Palindrome check</SceneTitle>
      <CodeBlock
        x={40} y={125} w={550} lineH={31} code={CODE} focus
        highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [2], 3: [4, 5, 6], 4: [6, 8, 9], 6: [5, 10], 7: [6, 7], 8: [] })}
        highlightTone={data ? 'danger' : s === 6 ? 'success' : 'accent'}
      />
      <Table columns={['name', 'value']} colW={[180, 130]} rowH={46} x={625} y={140} rows={watch} rowKeys={watch.map(([k]) => k)} highlightRows={data ? { 2: 'danger', 3: 'danger' } : comparing ? { 2: 'success', 3: 'success' } : {}} show={pointing} />

      <Cells key={data ? 'data' : 'race'} values={chars} keys={keys} x={X} y={Y} label={cleaned ? 'clean' : 's'} highlight={hl} dim={s === 1 ? [4, 8] : []} indices={cleaned} stagger={0} delay={comparing ? 0.5 : 0} />
      <Pointer x={cellX(X, l)} y={Y + 74} label={l === r ? 'l, r' : 'l'} tone="accent" length={32} show={pointing} />
      <Pointer x={cellX(X, r)} y={Y + 74} label="r" tone="info" length={32} show={pointing && l !== r} />

      <Label x={60} y={Y + 80} anchor="start" size="sm" tone="danger" show={s === 1} delay={0.5}>the space and the ! are not letters or digits: dropped</Label>
      <Label x={625} y={Y} anchor="start" size="sm" tone="success" weight={650} show={comparing} delay={0.7}>{`"${chars[l]}" and "${chars[r]}" match`}</Label>
      <Label x={625} y={Y} anchor="start" size="sm" tone="success" weight={650} wrap={320} show={s === 6}>pointers met: return True</Label>
      <Label x={400} y={Y} anchor="start" size="sm" tone="danger" weight={650} show={data} delay={0.7}>{'"d" and "a" differ: return False'}</Label>
      <Label x={60} y={Y + 90} anchor="start" size="sm" mono tone="success" show={s >= 8}>{'"Race car!" → True'}</Label>
      <Label x={400} y={Y + 90} anchor="start" size="sm" mono tone="danger" show={s >= 8}>{'"Data!" → False'}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Clean the text, then compare from both ends',
  steps: [
    { caption: 'A **palindrome** reads the same forwards and backwards. Is `"Race car!"` one, if we ignore capital letters, spaces and punctuation?' },
    { caption: 'Clean it first. `isalnum()` is true only for letters and digits, so the space and the `!` are dropped.', duration: 7000 },
    { caption: '`lower()` turns `R` into `r`, so the two compare as equal. What remains is `clean`: r a c e c a r.', duration: 7500 },
    { caption: 'Put one pointer, `l`, on the first character and another, `r`, on the last. A **pointer** here is just an index. `"r"` and `"r"` match.' },
    { caption: 'After a match both pointers move one step inwards. `"a"` and `"a"` match.', duration: 6000 },
    { caption: 'Inwards again: `"c"` and `"c"` match.', duration: 4500 },
    {
      caption: 'Both pointers are on the middle `"e"`. `l < r` is now false, so the loop ends. Every pair matched: return **True**.',
      checkpoint: {
        prompt: 'l and r both move to index 3, the middle "e". What happens?',
        options: ['"e" is compared with itself', 'The loop ends and the function returns True', 'It returns False: "e" has no partner'],
        answer: 1,
        explanation: 'The loop runs only while l < r, and 3 < 3 is false. A middle character needs no partner.',
      },
    },
    { caption: 'Now `"Data!"`, cleaned to d a t a. The very first pair is `"d"` and `"a"`. They differ, so line 7 returns **False** without looking any further.' },
    { caption: 'In the interview: keep letters and digits in lower case, then compare from both ends inwards. **O(n)** time for n characters. The short version is `clean == clean[::-1]`.' },
  ],
  Scene,
});

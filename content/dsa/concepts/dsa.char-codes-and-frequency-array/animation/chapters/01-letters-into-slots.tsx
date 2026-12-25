'use client';
import { Box, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   string characters ink · the character being scanned info · a letter travelling to its slot warning
 *   a count just bumped accent · second string (silent) info · match success
 */

const ALPHA = 'abcdefghijklmnopqrstuvwxyz'.split('');
const WORD1 = 'listen'.split('');
const WORD2 = 'silent'.split('');
const idx = (ch: string) => ch.charCodeAt(0) - 'a'.charCodeAt(0);

const SX = 60; // string cells
const SY = 230;
const SCELL = 64;
const SGAP = 8;
const AX = 32; // count arrays
const ACELL = 34;
const AGAP = 2;
const A1Y = 480;
const A2Y = 620;

const MATCH: Record<number, 'success'> = {};
for (const ch of 'silent') MATCH[ch.charCodeAt(0) - 97] = 'success';

function counts(chars: readonly string[]) {
  const c = Array<number>(26).fill(0);
  for (const ch of chars) c[idx(ch)]! += 1;
  return c;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // how many letters of "listen" have been counted before / after this step
  const before = c.pick({ 0: 0, 3: 1, 4: 6 });
  const after = c.pick({ 0: 0, 2: 1, 3: 6 });
  const fresh = WORD1.slice(before, after); // letters landing during this step
  const base = counts(WORD1.slice(0, before));
  const final = counts(WORD1.slice(0, after));
  const word2 = s >= 5;
  const c2 = counts(WORD2);
  const summary = s >= 7;

  const formula = c.pick({
    0: "ord('a') = 97   ord('b') = 98   ...   ord('z') = 122",
    1: "slot = ord(ch) - ord('a')        'a' → 0 ... 'z' → 25",
    2: "'l':  ord('l') - ord('a') = 108 - 97 = 11  →  count[11] += 1",
    3: "i → 8   s → 18   t → 19   e → 4   n → 13",
    4: 'listen: six slots hold 1, the other twenty hold 0',
    5: 'now count "silent" the same way',
    6: 'one pass, one O(1) bump per letter; always 26 slots',
  });

  const strHl: Record<number, 'info'> = {};
  if (s === 2) strHl[0] = 'info';
  if (s === 3) [1, 2, 3, 4, 5].forEach((i) => (strHl[i] = 'info'));

  if (summary)
    return (
      <>
        <SceneTitle sub="character codes turn letters into array indices">Counting letters in 26 slots</SceneTitle>
        <Label x={500} y={230} size="lg" weight={650}>
          {'count[ord(ch) - ord(\'a\')] += 1'}
        </Label>
        <Box x={270} y={390} w={400} h={130} tone="success" fill="soft" label="O(n) time" labelSize="md" sub="one pass, one bump per character" />
        <Box x={730} y={390} w={400} h={130} tone="success" fill="soft" label="O(1) extra space" labelSize="md" sub="always 26 slots" />
        <Label x={500} y={560} size="sm" tone="muted" wrap={820}>
          anagrams: equal count arrays (sorting instead costs O(n log n))
        </Label>
        <Label x={500} y={630} size="sm" tone="warning" wrap={820}>
          small known alphabet only; else count in a hash map
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="character codes turn letters into array indices">Counting letters in 26 slots</SceneTitle>

      <Cells values={word2 ? WORD2 : WORD1} keys={word2 ? ['s2', 'i2', 'l2', 'e2', 'n2', 't2'] : WORD1} x={SX} y={SY} cell={SCELL} gap={SGAP} highlight={word2 ? { 0: 'info', 1: 'info', 2: 'info', 3: 'info', 4: 'info', 5: 'info' } : strHl} label={word2 ? 'word = "silent"' : 'word = "listen"'} />

      <Label x={SX} y={340} anchor="start" size="sm" mono tone={s === 2 ? 'accent' : 'muted'} weight={600}>
        {formula}
      </Label>

      {/* slot letters */}
      {ALPHA.map((ch, i) => (
        <Label key={ch} x={cellX(AX, i, ACELL, AGAP)} y={A1Y - 40} size="xs" mono tone={s >= 1 && (final[i]! > 0 || (s === 1 && (i === 0 || i === 25))) ? 'accent' : 'faint'} show={s >= 1}>
          {ch}
        </Label>
      ))}
      <Cells values={s >= 1 ? base : ALPHA.map(() => null)} x={AX} y={A1Y} cell={ACELL} gap={AGAP} stagger={0.01} show={s >= 1} />
      <Label x={AX} y={A1Y + 60} anchor="start" size="xs" tone="faint" show={s >= 1}>
        count for "listen" (index under each slot)
      </Label>

      {/* letters travel from the word to their slot */}
      {!word2 &&
        fresh.map((ch, k) => {
          const from = before + k;
          return (
            <Travel key={`t-${ch}-${from}`} path={[[cellX(SX, from, SCELL, SGAP), SY + 40], [cellX(SX, from, SCELL, SGAP), 395], [cellX(AX, idx(ch), ACELL, AGAP), 395], [cellX(AX, idx(ch), ACELL, AGAP), A1Y - 20]]} label={ch} tone="warning" w={34} h={30} duration={1.3} delay={0.5 + k * 0.6} absorb />
          );
        })}
      {fresh.map((ch, k) => (
        <Box key={`b-${ch}`} x={cellX(AX, idx(ch), ACELL, AGAP)} y={A1Y} w={ACELL} h={ACELL} radius={8} tone="accent" fill="solid" label="1" mono labelSize="sm" glow delay={1.7 + k * 0.6} from="scale" />
      ))}

      {/* second word */}
      {word2 &&
        WORD2.map((ch, k) => (
          <Travel key={`t2-${ch}`} path={[[cellX(SX, k, SCELL, SGAP), SY + 40], [cellX(SX, k, SCELL, SGAP), 395], [cellX(AX, idx(ch), ACELL, AGAP), 395], [cellX(AX, idx(ch), ACELL, AGAP), A2Y - 20]]} label={ch} tone="info" w={34} h={30} duration={1.5} delay={0.4 + k * 0.4} absorb show={s === 5} />
        ))}
      <Cells values={c2} x={AX} y={A2Y} cell={ACELL} gap={AGAP} indices={false} show={word2} delay={s === 5 ? 3.6 : 0} highlight={s >= 6 ? MATCH : {}} />
      <Label x={AX} y={A2Y + 45} anchor="start" size="xs" tone="faint" show={word2}>
        count for "silent"
      </Label>
      <Label x={968} y={A2Y + 45} anchor="end" size="sm" tone="success" weight={650} show={s >= 6}>
        arrays equal → anagrams
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Letters into slots',
  steps: [
    { caption: 'Computers store every character as a number, its **character code**. `ord(\'a\')` is 97, `ord(\'b\')` is 98, up to `ord(\'z\')` = 122. The lowercase letters are consecutive.', duration: 9000 },
    { caption: 'Subtract the code of `\'a\'` and the letters become **0 to 25**: exactly the indices of a 26-slot array. Start one with every slot at 0.', duration: 8500 },
    { caption: 'Scan "listen". The first letter `\'l\'` has code 108; 108 − 97 = **11**, so `count[11] += 1`. One subtraction, one array update: O(1).', duration: 9000 },
    { caption: 'The rest of the word goes the same way: each letter lands in its own slot and bumps it by one.', duration: 7500 },
    { caption: 'After one pass the array holds the letter counts of "listen": six slots at 1, twenty at 0.', duration: 6500 },
    {
      caption: 'Now count "silent" into a second array the same way. Same letters, different order.',
      duration: 8000,
    },
    {
      caption: 'Every slot matches, so the words are **anagrams**: the same letters the same number of times. Compare 26 pairs of numbers and you are done.',
      checkpoint: {
        prompt: 'Will the count arrays for "listen" and "silent" be equal?',
        options: ['Yes: same letters, same counts', 'No: the letters are in a different order'],
        answer: 0,
        explanation: 'Counting forgets order. Both words have one each of e, i, l, n, s and t, so all 26 slots match.',
      },
      duration: 8500,
    },
    { caption: 'Cost: one pass with an O(1) update per character is **O(n)** time, and the array is always 26 slots, so extra space is **O(1)**. For a big or unknown alphabet, count in a hash map instead.', duration: 10000 },
    { caption: 'Interview answer: characters are numbers, so `ord(ch) - ord(\'a\')` maps a–z to 0–25. A 26-slot array counts letters with one O(1) update each; two strings are anagrams when their count arrays match.', duration: 10500 },
  ],
  Scene,
});

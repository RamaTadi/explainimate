'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the word being handled accent · finished groups info · final groups success · a key that is too loose danger
 */

const CODE = 'def group_anagrams(words):\n    groups = defaultdict(list)\n    for word in words:\n        key = [0] * 26\n        for ch in word:\n            key[ord(ch) - ord("a")] += 1\n        groups[tuple(key)].append(word)\n    return list(groups.values())';
const WORDS = ['pool', 'stop', 'loop', 'plop', 'post'];
/** Only the counters that are used by these words; the other 21 stay 0. */
const LETTERS = ['l', 'o', 'p', 's', 't'];
const COUNTS = [[1, 2, 1, 0, 0], [0, 1, 1, 1, 1], [1, 2, 1, 0, 0], [1, 1, 2, 0, 0], [0, 1, 1, 1, 1]];
const KEYS = ['l1 o2 p1', 'o1 p1 s1 t1', 'l1 o1 p2'];
/** Group, and place in it, of each word. */
const DEST: [number, number][] = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1]];
const WX = (i: number) => 115 + i * 125;
const WY = 455;
const GX = (g: number) => 185 + g * 310;
const GY = 630;
const CX = (k: number) => 724 + k * 54;
const CY = 235;
const chip = (g: number, k: number): [number, number] => [GX(g) - 60 + k * 120, GY + 32];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Word handled in this step (steps 2..6). */
  const i = s - 2;
  const running = c.during(2, 6);
  const counting = c.during(1, 6);
  const w = s === 1 ? 0 : i;
  const arrived = s < 2 ? -1 : running ? i : 4;
  const end = s >= 8;
  const seen = new Set(WORDS.slice(0, arrived + 1).map((_, k) => DEST[k]![0]));

  return (
    <>
      <SceneTitle sub="same letters, same number of times">Group the anagrams</SceneTitle>
      <CodeBlock x={30} y={125} w={645} lineH={32} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5, 6], 2: [7], 3: [4, 5, 6, 7], 7: [7], 8: [8], 9: [] })} highlightTone={s === 7 ? 'danger' : s === 8 ? 'success' : 'accent'} />

      {WORDS.map((word, k) => {
        const now = counting && k === w;
        return <Box key={word} x={WX(k)} y={WY} w={108} h={48} label={word} labelSize="sm" mono tone={now ? 'accent' : k <= arrived ? 'faint' : 'muted'} fill={now ? 'soft' : 'surface'} />;
      })}

      <Label x={700} y={160} anchor="start" size="sm" mono tone="muted" show={counting}>{`key for "${WORDS[w] ?? ''}"`}</Label>
      {LETTERS.map((ch, k) => (
        <g key={ch}>
          <Box key={`${w}${ch}`} x={CX(k)} y={CY} w={48} h={48} label={String(COUNTS[w]?.[k] ?? 0)} labelSize="sm" mono tone={(COUNTS[w]?.[k] ?? 0) > 0 ? 'accent' : 'faint'} fill={(COUNTS[w]?.[k] ?? 0) > 0 ? 'soft' : 'surface'} show={counting} delay={s === 2 ? 0 : 0.3 + k * 0.15} />
          <Label x={CX(k)} y={CY + 42} size="sm" mono tone="faint" show={counting}>{ch}</Label>
        </g>
      ))}
      <Label x={700} y={325} anchor="start" size="sm" tone="faint" show={counting}>the other 21 letters: 0</Label>

      {KEYS.map((key, g) => (
        <g key={key}>
          <Box x={GX(g)} y={GY} w={290} h={136} tone={end ? 'success' : 'muted'} show={seen.has(g)} delay={running && DEST[i]![0] === g && DEST[i]![1] === 0 ? 1 : 0} />
          <Label x={GX(g)} y={GY - 38} size="sm" mono tone="muted" show={seen.has(g)} delay={running && DEST[i]![0] === g && DEST[i]![1] === 0 ? 1 : 0}>{key}</Label>
        </g>
      ))}
      {WORDS.map((word, k) => {
        if (k > arrived) return null;
        const [x, y] = chip(...DEST[k]!);
        const now = running && k === i;
        const wrong = s === 7 && (word === 'pool' || word === 'loop' || word === 'plop');
        const tone: Tone = end ? 'success' : wrong ? 'danger' : now ? 'accent' : 'info';
        return <Box key={word} x={x} y={y} w={108} h={48} label={word} labelSize="sm" mono tone={tone} fill="soft" delay={now ? 1.9 : 0} />;
      })}
      {running && <Travel key={`t${s}`} path={[[WX(i), WY], chip(...DEST[i]!)]} label={WORDS[i]} tone="accent" delay={1} duration={1} absorb />}

      <Label x={700} y={165} anchor="start" size="sm" mono tone="danger" show={s === 7} delay={0.3}>{'set("pool"): l o p'}</Label>
      <Label x={700} y={210} anchor="start" size="sm" mono tone="danger" show={s === 7} delay={0.8}>{'set("plop"): l o p'}</Label>
      <Label x={700} y={285} anchor="start" size="sm" weight={650} tone="danger" wrap={280} show={s === 7} delay={1.4}>equal keys, but these are not anagrams</Label>
      <Label x={700} y={190} anchor="start" size="sm" weight={650} tone="success" wrap={280} show={end} delay={0.3}>three keys, three groups</Label>
      <Label x={700} y={265} anchor="start" size="sm" tone="muted" wrap={280} show={s >= 9} delay={0.3}>n words of k letters: O(n × k)</Label>
      <Label x={60} y={535} anchor="start" size="sm" mono tone="muted" show={s >= 2}>groups</Label>
    </>
  );
}

export default defineChapter({
  title: 'Group words that are anagrams',
  steps: [
    { caption: '**Anagrams** use the same letters, each the same number of times: "pool" and "loop". Put all anagrams from this list together.', duration: 8000 },
    { caption: 'Give each word a **key** that all its anagrams share. Here the key counts the letters: "pool" has one l, two o and one p.', duration: 8500 },
    { caption: 'The counts become the key in a dictionary. This key is new, so a new group starts, and "pool" goes in. A list cannot be a key, so `tuple` turns it into a fixed value.', duration: 11000 },
    { caption: '"stop" has other counts, so it gets another key and a second group.', duration: 6500 },
    { caption: '"loop" has one l, two o and one p, the same counts as "pool". Same key, **same group**. The order of the letters never mattered.', duration: 8500 },
    {
      caption: '"plop" has **two p and one o**. "pool" has it the other way round. The keys differ, so "plop" starts its own group.',
      duration: 8000,
      checkpoint: {
        prompt: 'The next word is "plop". Does it join "pool" and "loop"?',
        options: ['Yes, it uses the same three letters', 'No, its letter counts are different'],
        answer: 1,
        explanation: 'pool: one l, two o, one p. plop: one l, one o, two p. Same letters, but not the same number of each.',
      },
    },
    { caption: '"post" matches the counts of "stop" and joins it.', duration: 6000 },
    { caption: 'A trap is using a **set** of letters as the key. A set forgets how many there are, so "plop" would land in the same group as "pool".', duration: 9000 },
    { caption: 'The values of the dictionary are the answer: `[pool, loop]`, `[stop, post]` and `[plop]`.', duration: 6500 },
    { caption: 'In the interview: build a key that is equal **exactly** for anagrams, then group with a dictionary. Sorted letters work as a key too, and are shorter to write.', duration: 9000 },
  ],
  Scene,
});

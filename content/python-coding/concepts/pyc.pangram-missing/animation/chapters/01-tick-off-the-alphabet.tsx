'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones: words in flight and the letters being checked accent · letters present info · letters missing danger · the answer success
 */

const CODE = 'from string import ascii_lowercase\n\ndef missing_letters(text):\n    present = set(text.lower())\n    missing = []\n    for letter in ascii_lowercase:\n        if letter not in present:\n            missing.append(letter)\n    return missing';
const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
const WORDS = ['Pack', 'my', 'box', 'with', 'six', 'dozen', 'jugs'];
const WX = [720, 800, 870, 720, 800, 720, 820];
const WY = [195, 195, 195, 240, 240, 285, 285];
const GX = 75;
const CELL = 55;
const idx = (ch: string) => ABC.indexOf(ch);
const pos = (ch: string): [number, number] => [cellX(GX, idx(ch) % 13, CELL, 10), idx(ch) < 13 ? 502 : 575];
const FIRST = [...new Set('packmybox')];
const SECOND = [...new Set('withsixdozenjugs')].filter((x) => !FIRST.includes(x));
const MISSING = ['f', 'l', 'q', 'r', 'v'];
const MX = 230;
const MY = 685;
/** Step → [first, last] alphabet index checked, missing letters found. */
const WALK: Record<number, [number, number, string[]]> = { 4: [0, 5, ['f']], 5: [6, 11, ['l']], 6: [12, 25, ['q', 'r', 'v']] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 8;
  const low = s >= 1 && !trap;
  const sent = s === 2 ? [0, 1, 2] : s === 3 ? [3, 4, 5, 6] : [];
  const walk = WALK[s];
  const fresh = walk?.[2] ?? [];
  const found = c.pick({ 0: 0, 4: 1, 5: 2, 6: 5 });
  /** Seconds until the walk reaches a letter in this step. */
  const reach = (ch: string) => (walk ? 0.4 + (idx(ch) - walk[0]) * 0.13 : 0);

  return (
    <>
      <SceneTitle sub="which letters of the alphabet does the text not use?">Missing letters of a pangram</SceneTitle>
      <CodeBlock x={40} y={125} w={590} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 4: [6, 7, 8], 7: [9], 8: [4], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Label x={685} y={148} anchor="start" size="sm" tone="muted" mono>{low ? 'text.lower()' : 'text'}</Label>
      {WORDS.map((w, k) => {
        const first = k === 0 && (s === 1 || trap);
        return <Label key={k === 0 ? (low ? 'p' : 'P') : w} x={WX[k]!} y={WY[k]!} size="sm" mono tone={first ? (trap ? 'danger' : 'accent') : 'ink'} weight={first || sent.includes(k) ? 700 : 500}>{low ? w.toLowerCase() : w}</Label>;
      })}

      <Label x={GX} y={450} anchor="start" size="sm" tone="muted" show={s >= 1}>blue: this letter is in present</Label>
      {ABC.map((ch) => (
        <Box key={ch} x={pos(ch)[0]} y={pos(ch)[1]} w={CELL} h={CELL} mono label={ch} tone="muted" show={s >= 1} />
      ))}
      {[...FIRST, ...SECOND].map((ch) => (
        <Box key={`p${ch}`} x={pos(ch)[0]} y={pos(ch)[1]} w={CELL} h={CELL} mono label={ch} tone="info" fill="soft" show={s >= (FIRST.includes(ch) ? 2 : 3) && !(trap && ch === 'p')} delay={s === 2 || s === 3 ? 1.6 : 0} />
      ))}
      {MISSING.map((ch, k) => (
        <Box key={`x${ch}`} x={pos(ch)[0]} y={pos(ch)[1]} w={CELL} h={CELL} mono label={ch} tone="danger" fill="soft" show={k < found} delay={fresh.includes(ch) ? reach(ch) + 0.1 : 0} />
      ))}
      {walk && ABC.slice(walk[0], walk[1] + 1).map((ch) => (
        <Box key={`w${s}${ch}`} x={pos(ch)[0]} y={pos(ch)[1] + 34} w={CELL - 8} h={5} radius={2} tone="accent" fill="solid" delay={reach(ch)} />
      ))}
      <Box x={pos('p')[0]} y={pos('p')[1]} w={CELL} h={CELL} mono label="p" tone="danger" fill="soft" glow glowTone="danger" show={trap} delay={0.8} />
      {sent.map((k, n) => <Travel key={`t${k}`} path={[[WX[k]!, WY[k]!], [230 + (n * 520) / (sent.length - 1), 538]]} label={WORDS[k]!.toLowerCase()} tone="accent" delay={0.4 + n * 0.12} duration={1} absorb />)}

      <Label x={GX} y={MY} anchor="start" size="sm" mono tone="muted" show={s >= 4 && !trap}>missing</Label>
      {MISSING.map((ch, k) => (
        <Box key={`m${ch}`} x={MX + k * 70} y={MY} w={56} h={56} mono label={ch} tone={s >= 7 ? 'success' : 'danger'} fill={s >= 7 ? 'soft' : 'surface'} show={k < found && !trap} delay={fresh.includes(ch) ? reach(ch) + 1.1 : 0} />
      ))}
      {fresh.map((ch) => <Travel key={`d${ch}`} path={[pos(ch), [MX + MISSING.indexOf(ch) * 70, MY]]} label={ch} tone="danger" delay={reach(ch) + 0.4} duration={0.7} absorb />)}
      <Label x={GX} y={MY} anchor="start" size="sm" tone="danger" weight={600} show={trap} delay={1}>only &quot;P&quot; is in the set, so p looks missing</Label>
      <Label x={600} y={MY} anchor="start" size="sm" tone="success" weight={600} show={s >= 9}>O(n) for n characters</Label>
    </>
  );
}

export default defineChapter({
  title: 'List the letters missing from a pangram',
  steps: [
    { caption: 'A **pangram** is a text that uses every letter of the alphabet. This one does not. Which letters are missing?' },
    { caption: 'First make everything lower case, so that `P` and `p` are the same letter.', duration: 5500 },
    { caption: 'Put the characters in a **set**, a collection that keeps each value once. On the alphabet below, a letter turns blue once it is in the set.', duration: 8000 },
    { caption: 'The other words add more letters. A repeated letter, like the `i` in "six", changes nothing. Spaces go into the set too, but we never ask about them.', duration: 9000 },
    { caption: 'Now walk through the **alphabet**, not the text. `a` to `e` are in the set. `f` is not, so it is missing.', duration: 7500 },
    { caption: '`g` to `k` are there. `l` is not, so it joins the list.', duration: 6500 },
    { caption: 'On to `z`: three more are missing, `q`, `r` and `v`.', duration: 7000 },
    { caption: 'The answer is **f, l, q, r, v**. It is already sorted, because we walked the alphabet from a to z.', duration: 6500 },
    {
      caption: 'The trap is forgetting `.lower()`. The only p in this text is a capital `P`. That is a different character, so `p` would be reported as missing.',
      duration: 9000,
      checkpoint: {
        prompt: 'Leave out .lower(). The text starts with "Pack" and has no other p. What changes?',
        options: ['Nothing', 'p is reported as missing', 'P is reported as missing'],
        answer: 1,
        explanation: 'The set holds "P", the loop asks for "p", and those are two different characters.',
      },
    },
    { caption: 'In the interview: a set of the lower-case characters, then **one check per letter of the alphabet**. That is O(n) for n characters, and an empty answer means the text is a pangram.' },
  ],
  Scene,
});

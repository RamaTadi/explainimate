'use client';
import { Arrow, Box, Cells, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the cut being decided accent · a word that links two cuts warning
 *   reachable cut (True) success · unreachable cut (False) faint
 *   palindrome table: palindrome success · not a palindrome faint
 */

const S = 'catsanddog';
const WORDS = ['cat', 'cats', 'and', 'sand', 'dog'];
const n = S.length;
const OK: boolean[] = [true, ...Array(n).fill(false)];
const LINKS: { j: number; i: number; w: string }[] = [];
for (let i = 1; i <= n; i++)
  for (let j = 0; j < i; j++)
    if (OK[j] && WORDS.includes(S.slice(j, i))) {
      OK[i] = true;
      LINKS.push({ j, i, w: S.slice(j, i) });
    }

const P = 'abba';
const PAL: boolean[][] = P.split('').map(() => P.split('').map(() => false));
for (let len = 1; len <= P.length; len++)
  for (let i = 0; i + len - 1 < P.length; i++) {
    const j = i + len - 1;
    PAL[i]![j] = P[i] === P[j] && (len <= 2 || PAL[i + 1]![j - 1]!);
  }

const CELL = 68;
const GAP = 14;
const X0 = 90;
const LY = 250;
const CUTY = 372;
const cutX = (p: number) => X0 + p * (CELL + GAP) - GAP / 2;

// step -> highest cut decided
const DECIDED: Record<number, number> = { 0: -1, 1: 0, 2: 3, 3: 4, 4: 7, 5: 10 };
const FOCUS: Record<number, number> = { 2: 3, 3: 4, 4: 7, 5: 10 };

const PX = 380;
const PY = 260;
const PC = 76;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const decided = c.pick(DECIDED);
  const focus = FOCUS[s];
  const wordView = s <= 6;
  const links = LINKS.filter((l) => (s >= 6 ? true : l.i === focus));

  const cutTone = (p: number): Tone => {
    if (p === focus) return OK[p] ? (s === 5 ? 'success' : 'accent') : 'accent';
    if (p > decided) return 'muted';
    return OK[p] ? 'success' : 'faint';
  };
  const letterHl: Record<number, Tone> = {};
  links.forEach((l) => {
    for (let k = l.j; k < l.i; k++) if (s < 6) letterHl[k] = 'warning';
  });

  const palLen = s === 7 ? 2 : s >= 8 ? 4 : 0;
  const palData = PAL.map((row, i) => row.map((v, j) => (j < i ? '' : j - i + 1 <= palLen ? (v ? 'T' : 'F') : '·')));
  const palHl: { r: number; c: number; tone: Tone }[] = [];
  PAL.forEach((row, i) => row.forEach((v, j) => j >= i && j - i + 1 <= palLen && v && palHl.push({ r: i, c: j, tone: 'success' })));
  if (s === 8) palHl.push({ r: 1, c: 2, tone: 'warning' });

  return (
    <>
      <SceneTitle sub="which cut positions can the pieces reach?">Word break and palindrome DP</SceneTitle>

      {wordView && (
        <>
          <Label x={60} y={170} size="sm" mono tone="muted" anchor="start">{`words = {${WORDS.join(', ')}}`}</Label>
          <Cells values={S.split('')} x={X0} y={LY} cell={CELL} gap={GAP} highlight={letterHl} indices={false} />
          {OK.map((v, p) => (
            <Box key={`cut${p}`} x={cutX(p)} y={CUTY} w={44} h={44} radius={22} label={p <= decided || p === focus ? (v ? 'T' : 'F') : '·'} labelSize="sm" mono tone={cutTone(p)} fill={p <= decided && v ? 'soft' : 'surface'} show={s >= 1} glow={s === 5 && p === n} glowTone="success" />
          ))}
          {OK.map((_, p) => (
            <Label key={`cl${p}`} x={cutX(p)} y={CUTY + 40} size="xs" mono tone="faint" show={s >= 1}>{String(p)}</Label>
          ))}
          {links.map((l, k) => (
            <Arrow key={`l${s}-${l.j}-${l.i}`} from={[cutX(l.j), CUTY + 60]} to={[cutX(l.i), CUTY + 60]} bend={l.w.length === 4 ? 0.34 : 0.16} tone={s >= 6 ? 'success' : 'warning'} label={l.w} labelSize="xs" labelOffset={-18} draw delay={k * 0.35} />
          ))}
        </>
      )}

      <Label x={500} y={660} size="sm" tone="muted" show={s === 0}>can the string be cut into dictionary words?</Label>
      <Label x={500} y={660} size="sm" mono tone="success" show={s === 1}>ok[i]: can the first i letters be split? · ok[0] = True</Label>
      <Label x={500} y={660} size="sm" mono tone="accent" show={s === 2}>ok[3]: ok[0] is True and "cat" is a word → True</Label>
      <Label x={500} y={660} size="sm" mono tone="accent" show={s === 3}>ok[4]: ok[0] and "cats" → True · cuts 1, 2 stay False</Label>
      <Label x={500} y={660} size="sm" mono tone="accent" show={s === 4}>ok[7]: ok[3] + "sand", or ok[4] + "and" → True</Label>
      <Label x={500} y={660} size="sm" mono tone="success" show={s === 5}>ok[10]: ok[7] + "dog" → True: the whole string splits</Label>
      <Label x={500} y={660} size="sm" tone="muted" show={s === 6}>about n² (j, i) pairs, each one set lookup · each cut decided once</Label>

      {/* palindrome table */}
      {!wordView && (
        <>
          {P.split('').map((ch, j) => (
            <Label key={`pc${j}`} x={PX + j * PC + PC / 2} y={PY - 28} size="md" mono weight={650} tone="muted">{ch}</Label>
          ))}
          {P.split('').map((ch, i) => (
            <Label key={`pr${i}`} x={PX - 26} y={PY + i * PC + PC / 2} size="md" mono weight={650} tone="muted">{ch}</Label>
          ))}
          <Label x={PX + 2 * PC} y={PY - 80} size="sm" mono tone="muted">is_pal[i][j]: is s[i..j] a palindrome?</Label>
          <Matrix data={palData} x={PX} y={PY} cell={PC} brackets={false} highlight={palHl} />
          <Arrow from={[PX + 1.5 * PC + 22, PY + 1.5 * PC + 22]} to={[PX + 3.5 * PC - 18, PY + 0.5 * PC + 18]} tone="warning" show={s === 8} draw delay={0.3} />
        </>
      )}
      <Label x={500} y={660} size="sm" tone="success" show={s === 7}>length 1: always · length 2: two equal letters ("bb")</Label>
      <Label x={500} y={660} size="sm" mono tone="success" show={s === 8}>"abba": a = a and inside "bb" is a palindrome → T</Label>
      <Label x={500} y={660} size="sm" tone="success" weight={620} show={s === 9}>ok[i] = some true cut j with s[j:i] valid · ok[0] = True</Label>
    </>
  );
}

export default defineChapter({
  title: 'Reachable cuts',
  steps: [
    { caption: 'Can `"catsanddog"` be split into dictionary words? Trying every split by plain recursion keeps re-solving the same leftover endings. DP decides each **cut position** once.', duration: 10000 },
    { caption: 'A cut sits between letters: cut `i` means "after the first i letters". State: `ok[i]` = can the first i letters be split into words? Base case: `ok[0] = True`, the empty prefix needs no words.', duration: 12000 },
    { caption: 'Transition: a split of the first i letters ends with a last word `s[j:i]`, and the part before it must already split: `ok[j]` True. At cut 3, `ok[0]` is True and "cat" is a word, so `ok[3] = True`.', duration: 12500 },
    { caption: 'Cut 4: `ok[0]` and "cats" make it True. Cuts 1 and 2 stay False: "c" and "ca" are not words.', duration: 9500 },
    { caption: 'Cuts 5 and 6 fail. Cut 7 is reachable two ways: "sand" after cut 3, or "and" after cut 4. One is enough.', duration: 10500 },
    {
      caption: 'Cut 10 is the whole string. `ok[7]` is True and "dog" is a word, so `ok[10]` = **True**: "cat sand dog" or "cats and dog".',
      duration: 10500,
      checkpoint: { prompt: 'Cuts 0, 3, 4 and 7 are True; 8 and 9 are False. Is the whole string (cut 10) splittable?', options: ['Yes: cut 7 is True and "dog" is a word', 'No: cut 9 is False', 'Only if cut 8 is True'], answer: 0, explanation: 'ok[10] needs just one earlier True cut j with s[j:10] in the dictionary. j = 7 gives "dog".' },
    },
    { caption: 'Every arrow is one word joining two reachable cuts. The loops try about n² pairs `(j, i)`, each a lookup in a **set** of words. Limiting `j` to the longest word length speeds it up.', duration: 11000 },
    { caption: 'Cutting into **palindromes** uses the same reachable cuts, but first needs a fast "is `s[i..j]` a palindrome?" table. Fill it from **short ranges to long**: every single letter is one; two letters are one if they are equal.', duration: 12000 },
    { caption: 'A longer range is a palindrome if its two end letters match and the **inside**, a shorter range already in the table, is one. "abba": a = a, and "bb" is a palindrome, so "abba" is too.', duration: 11000 },
    { caption: 'Interview answer: `ok[i]` says whether the first i letters can be split. `ok[0]` is True, and `ok[i]` is True if some earlier True cut j has `s[j:i]` in the word set. About n² checks.', duration: 10500 },
  ],
  Scene,
});

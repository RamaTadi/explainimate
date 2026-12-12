'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   characters           ink
 *   centre marker        warning
 *   pointer l            accent
 *   pointer r            info
 *   matched palindrome   success
 *   mismatch             danger
 */

const S = 'cabbad';
const CH = S.split('');
const N = CH.length;
const CODE = `def expand(s, l, r):
    while l >= 0 and r < len(s) and s[l] == s[r]:
        l -= 1
        r += 1
    return s[l + 1:r]`;

/** Every comparison made when expanding from (l0, r0): which pair, and whether it matched. */
function expansion(l0: number, r0: number) {
  const out: { l: number; r: number; ok: boolean }[] = [];
  let l = l0;
  let r = r0;
  while (l >= 0 && r < N) {
    const ok = CH[l] === CH[r];
    out.push({ l, r, ok });
    if (!ok) break;
    l--;
    r++;
  }
  return out;
}
const AT_A = expansion(1, 1); // a matches itself, then c vs b fails
const AT_B = expansion(2, 2); // b, then a vs b fails
const AT_GAP = expansion(2, 3); // b=b, a=a, then c vs d fails

const AX = 266;
const AY = 470;
const gapX = (c: number) => AX + (c + 1) * 78 - 3; // centre of the gap after index c

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const run = s === 2 ? AT_A : s === 3 ? AT_B : s >= 4 ? AT_GAP : null;
  const centre = s === 2 ? { kind: 'char', at: 1 } : s === 3 ? { kind: 'char', at: 2 } : { kind: 'gap', at: 2 };
  const best = s >= 4 ? 'abba' : s >= 2 ? 'a' : '';

  return (
    <>
      <SceneTitle sub="every palindrome mirrors around a centre">Expand around centre</SceneTitle>
      <CodeBlock code={CODE} x={40} y={135} w={820} lineH={34} highlight={s >= 2 && s <= 4 ? [2, 3, 4] : s === 5 ? [5] : []} focus={s >= 2 && s <= 5} />
      <Box x={880} y={420} w={200} h={70} tag="best so far" mono labelSize="md" label={best ? `"${best}"` : '""'} tone="success" fill="soft" show={s >= 2} glow={s === 4 || s === 5} glowTone="success" />

      <Sweep values={run && run.length > 1 && s <= 4 ? run.map((_, x) => x) : [run ? run.length - 1 : 0]} duration={run ? run.length * 1.5 : 1} delay={0.6} ease="inOut">
        {(v) => {
          const hl: Record<number, Tone> = {};
          if (!run || s >= 5) {
            if (s >= 5) for (let x = 1; x <= 4; x++) hl[x] = 'success';
            return <Cells values={CH} x={AX} y={AY} highlight={hl} />;
          }
          const k = Math.min(run.length - 1, Math.round(v));
          const cur = run[k]!;
          for (let x = cur.l + 1; x < cur.r; x++) hl[x] = 'success';
          if (cur.ok) (hl[cur.l] = 'success'), (hl[cur.r] = 'success');
          else (hl[cur.l] = 'danger'), (hl[cur.r] = 'danger');
          const matched = cur.ok ? S.slice(cur.l, cur.r + 1) : S.slice(cur.l + 1, cur.r);
          return (
            <>
              <Cells values={CH} x={AX} y={AY} highlight={hl} indices={false} />
              <Pointer x={cellX(AX, cur.l)} y={AY - 40} dir="down" label="l" tone="accent" length={26} show={s <= 4} />
              <Pointer x={cellX(AX, cur.r)} y={AY + 58} label="r" tone="info" length={26} show={s <= 4} />
              <Label x={500} y={650} size="sm" tone={cur.ok ? 'success' : 'danger'} weight={620} show={s <= 4}>
                {cur.ok ? `s[${cur.l}] == s[${cur.r}]: grow` : `${CH[cur.l]} ≠ ${CH[cur.r]}: stop, palindrome "${matched}"`}
              </Label>
            </>
          );
        }}
      </Sweep>

      {/* centre markers */}
      <Place show={s === 1}>
        {CH.map((_, x) => (
          <Label key={`c${x}`} x={cellX(AX, x)} y={AY + 90} size="md" tone="warning" weight={700} delay={0.3 + x * 0.15}>•</Label>
        ))}
        {CH.slice(0, -1).map((_, x) => (
          <Box key={`g${x}`} x={gapX(x)} y={AY} w={6} h={86} tone="warning" fill="solid" radius={3} delay={1.4 + x * 0.15} />
        ))}
        <Label x={500} y={600} size="sm" tone="warning" wrap={860} delay={2.2}>6 letter centres (odd lengths) + 5 gap centres (even lengths) = 2n − 1</Label>
      </Place>
      <Box x={centre.kind === 'gap' ? gapX(centre.at) : cellX(AX, centre.at)} y={centre.kind === 'gap' ? AY : AY + 47} w={centre.kind === 'gap' ? 6 : 40} h={centre.kind === 'gap' ? 86 : 8} tone="warning" fill="solid" radius={3} show={s >= 2 && s <= 4} />
      <Label x={196} y={AY} anchor="start" size="sm" mono tone="muted">s =</Label>
      <Label x={500} y={360} size="sm" tone="danger" show={s === 0} delay={0.5}>every substring × check each one = O(n³)</Label>
      <Label x={500} y={600} size="sm" tone="muted" show={s === 5}>the remaining centres all stop early: nothing longer</Label>
      <Label x={500} y={600} size="sm" tone="success" weight={620} wrap={860} show={s >= 6}>2n − 1 centres × at most n/2 steps = O(n²) time · O(1) space</Label>
    </>
  );
}

export default defineChapter({
  title: 'Grow from the middle',
  steps: [
    { caption: 'Find the longest **palindrome**, a piece that reads the same both ways, inside "cabbad". Testing every substring, a run of neighbouring characters, costs O(n³). There is a better way.', duration: 9500 },
    { caption: 'Every palindrome mirrors around a **centre**. Odd lengths like "aba" centre on a letter; even lengths like "abba" centre on the **gap** between two letters. That gives 2n − 1 centres to try.', duration: 12000 },
    { caption: 'Centre on `a`. Start `l` and `r` there and move them apart while `s[l] == s[r]`. The next pair is `c` and `b`: no match, so stop. The palindrome here is just "a".', duration: 11000 },
    { caption: 'Centre on the first `b`: the next pair is `a` and `b`, a mismatch at once. Every single-letter centre in this string stops after one letter.', duration: 9000 },
    {
      caption: 'Now the **gap** between the two `b`s: `b == b`, grow; `a == a`, grow; `c` vs `d` fails. The palindrome is "abba", the new best.',
      duration: 12500,
      checkpoint: {
        prompt: 'Every single-letter centre in "cabbad" stopped after one letter. Would letter centres alone ever find "abba"?',
        options: ['No: a letter centre only makes odd lengths, so the gap centres are needed', 'Yes: centre on the first b', 'Yes: centre on the second a'],
        answer: 0,
        explanation: 'Expanding from one letter adds a character on each side, so lengths stay odd: 1, 3, 5. "abba" has length 4 and centres on the gap between the b\'s.',
      },
    },
    { caption: 'Keep the longest seen. The remaining centres stop early, so the answer is **"abba"**. `s[l + 1:r]` is the last window that matched before the pointers stopped.', duration: 9500 },
    { caption: 'Cost: 2n − 1 centres, each growing at most n/2 steps, so **O(n²)** time and **O(1)** extra space, instead of O(n³) for testing every substring.', duration: 9000 },
    { caption: 'Interview answer: every palindrome mirrors around a centre, a character for odd length or a gap for even length. Try all 2n − 1 centres and expand two pointers outward while the characters match. O(n²) time, O(1) space.', duration: 11500 },
  ],
  Scene,
});

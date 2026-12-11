'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   + points and "predict +" regions info · − points and "predict −" regions warning
 *   the current stump's cut accent · misclassified points danger · the final vote success
 */

const LABELS = [1, 1, 1, -1, -1, -1, -1, 1, 1, -1];
const N = LABELS.length;
interface Stump { t: number; left: number; err: number; alpha: number; pred: number[]; w: number[] }

// Real AdaBoost: each round picks the stump x < t → left (else −left) with the lowest weighted error.
const ROUNDS: Stump[] = [];
{
  let w = Array<number>(N).fill(1 / N);
  for (let r = 0; r < 3; r++) {
    let best: Omit<Stump, 'alpha' | 'w'> | null = null;
    for (let t = 0.5; t <= N + 0.5; t += 1)
      for (const left of [1, -1]) {
        const pred = LABELS.map((_, i) => (i + 1 < t ? left : -left));
        const err = pred.reduce((a, p, i) => a + (p !== LABELS[i] ? w[i]! : 0), 0);
        if (!best || err < best.err - 1e-12) best = { t, left, err, pred };
      }
    const alpha = 0.5 * Math.log((1 - best!.err) / best!.err);
    ROUNDS.push({ ...best!, alpha, w });
    const nw = w.map((v, i) => v * Math.exp(-alpha * LABELS[i]! * best!.pred[i]!));
    const z = nw.reduce((a, b) => a + b, 0);
    w = nw.map((v) => v / z);
  }
}
const W_AFTER = [ROUNDS[0]!.w, ROUNDS[1]!.w, ROUNDS[2]!.w];
const SCORE = LABELS.map((_, i) => ROUNDS.reduce((a, r) => a + r.alpha * r.pred[i]!, 0));

const px = (v: number) => 100 + (v - 0.5) * 80;
const PY = 280;
const size = (w: number) => 12 + 130 * w;
const signTone = (v: number): Tone => (v > 0 ? 'info' : 'warning');

// which round's stump is on screen, and which weights the points show, per step
const ROUND: Record<number, number> = { 0: -1, 1: 0, 3: -1, 4: 1, 5: -1, 6: 2, 7: -1 };
const WEIGHTS: Record<number, number> = { 0: 0, 3: 1, 5: 2 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const r = c.pick(ROUND);
  const w = W_AFTER[c.pick(WEIGHTS)]!;
  const st = r >= 0 ? ROUNDS[r] : undefined;
  const final = s >= 7;
  return (
    <>
      <SceneTitle sub="each round, the points it got wrong count more">AdaBoost</SceneTitle>

      {/* current stump: cut, predicted sides */}
      {st && (
        <>
          <Arrow key={`cut${r}`} from={[px(st.t), 200]} to={[px(st.t), 360]} tone="accent" head="none" dashed width="bold" />
          <Box key={`l${r}`} x={(px(0.5) + px(st.t)) / 2} y={390} w={px(st.t) - px(0.5) - 8} h={36} label={`predict ${st.left > 0 ? '+' : '−'}`} labelSize="xs" tone={signTone(st.left)} fill="soft" delay={0.3} />
          <Box key={`r${r}`} x={(px(st.t) + px(N + 0.5)) / 2} y={390} w={px(N + 0.5) - px(st.t) - 8} h={36} label={`predict ${st.left > 0 ? '−' : '+'}`} labelSize="xs" tone={signTone(-st.left)} fill="soft" delay={0.3} />
        </>
      )}

      {/* the ten points: size = weight */}
      {LABELS.map((y, i) => {
        const wrong = st ? st.pred[i] !== y : false;
        return (
          <Box key={`ring${i}`} x={px(i + 1)} y={PY} w={size(w[i]!) + 16} h={size(w[i]!) + 16} radius={1000} tone="danger" fill="none" strokeWidth="bold" show={wrong} delay={0.8} />
        );
      })}
      {LABELS.map((y, i) => (
        <Box key={i} x={px(i + 1)} y={PY} w={size(w[i]!)} h={size(w[i]!)} radius={1000} tone={signTone(y)} fill="solid" delay={0.2} />
      ))}
      {LABELS.map((y, i) => (
        <Label key={`s${i}`} x={px(i + 1)} y={218} size="sm" mono tone={signTone(y)}>{y > 0 ? '+' : '−'}</Label>
      ))}
      {LABELS.map((_, i) => (
        <Label key={`w${i}`} x={px(i + 1)} y={340} size="xs" mono tone="faint" show={!final}>{w[i]!.toFixed(2)}</Label>
      ))}
      <Label x={60} y={340} anchor="end" size="xs" tone="faint" show={!final}>w</Label>

      {/* the stumps so far, with their say */}
      {ROUNDS.map((rd, k) => {
        const shownFrom = [1, 4, 6][k]!;
        return (
          <Label key={`row${k}`} x={100} y={470 + k * 55} anchor="start" size="sm" mono tone={r === k ? 'accent' : 'muted'} show={s >= shownFrom} delay={0.6}>
            {`stump ${k + 1}: x ${rd.left > 0 ? '<' : '>'} ${rd.t} → +   error ${rd.err.toFixed(2)}   α ${rd.alpha.toFixed(2)}`}
          </Label>
        );
      })}

      {/* the final weighted vote, region by region */}
      {final &&
        LABELS.map((_, i) => (
          <Box key={`f${i}`} x={px(i + 1)} y={660} w={74} h={50} label={(SCORE[i]! > 0 ? '+' : '') + SCORE[i]!.toFixed(2)} labelSize="xs" mono tone={signTone(SCORE[i]!)} fill="soft" delay={0.3 + i * 0.08} />
        ))}
      <Label x={100} y={615} anchor="start" size="xs" tone="faint" show={final}>sum of α × vote at each point</Label>
      <Label x={500} y={720} size="sm" tone="success" show={final} delay={1.3}>every sign matches its label: 10 of 10 correct</Label>

      <Label x={500} y={470} size="sm" tone="muted" wrap={800} show={s === 0} delay={0.4}>
        Ten points on a line. Dot size = weight; all start at 0.10.
      </Label>
      <Label x={500} y={640} size="sm" tone="danger" wrap={800} show={s === 2}>
        Points 8 and 9 were misclassified. What happens to their weight?
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Mistakes get heavier',
  steps: [
    { caption: 'Ten points on a line, labelled + or −. **AdaBoost** gives every point a **weight**, drawn as its size. At the start all ten weigh the same: 0.10.', duration: 8500 },
    { caption: 'Round 1 trains a **decision stump**: a tree with one question. The best one is "x < 3.5 → +". It gets points 8 and 9 wrong, a weighted error of 0.20, so its say is α = ½ ln(0.8 / 0.2) ≈ 0.69.', duration: 11500 },
    {
      caption: 'Now AdaBoost updates the weights before training the next stump.',
      duration: 5000,
    },
    { caption: 'Points 8 and 9 **grow** to 0.25 each; the eight correct points shrink to about 0.06. Together the two mistakes now carry half of all the weight.', checkpoint: { prompt: 'What happens to the weights of the two misclassified points?', options: ['They grow', 'They shrink', 'They are removed from the data'], answer: 0, explanation: 'Misclassified weights are multiplied by e^α and correct ones by e^−α, then all are rescaled to sum to 1. Points 8 and 9 grow from 0.10 to 0.25 each.', }, duration: 9000 },
    { caption: 'Round 2 trains on the new weights. The best stump is now "x > 7.5 → +": it gets the heavy points right. It misses points 1, 2, 3 and 10, weighted error 0.25, α ≈ 0.55.', duration: 10500 },
    { caption: 'Reweight again: points 1, 2, 3 and 10 grow, points 4 to 7, right twice, shrink to about 0.04.', duration: 7500 },
    { caption: 'Round 3: "x < 9.5 → +" misses only the light points 4 to 7, weighted error 0.17, so it earns the biggest say, α ≈ 0.80.', duration: 8500 },
    { caption: 'To predict, each stump votes +1 or −1, the votes are multiplied by α and summed. Each stump alone got at least two points wrong; the **weighted vote** gets all ten right.', duration: 10500 },
    { caption: 'Interview answer: AdaBoost trains stumps in sequence. Misclassified points get more weight so the next stump focuses on them, and each stump\'s say α grows as its weighted error falls. The prediction is the α-weighted vote.', duration: 10000 },
  ],
  Scene,
});

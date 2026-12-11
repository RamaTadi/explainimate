'use client';
import { Fragment } from 'react';
import { Arrow, Box, Dim, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class + info · class − warning · current stump (weak learner) accent
 *   mistakes danger · final combined model success
 * Illustrative points. AdaBoost (decision stumps, 3 rounds) is computed below; dot area ∝ weight.
 */

type Pt = readonly [number, number, 1 | -1];
const PTS: readonly Pt[] = [[1.5, 6.5, 1], [2.5, 3.5, 1], [3.5, 1.5, -1], [4, 5.5, -1], [5, 8, 1], [6, 4.5, -1], [6.5, 8.8, 1], [7.5, 6.5, -1], [8.5, 2.5, -1], [9, 7.5, -1]];
interface Stump {
  axis: 0 | 1;
  t: number;
  sign: 1 | -1; // prediction when value < t
}
const predict = (st: Stump, p: Pt) => (p[st.axis] < st.t ? st.sign : -st.sign);

// AdaBoost: each round pick the stump with the lowest weighted error, give it a say, re-weight.
function adaboost(rounds: number) {
  let w = PTS.map(() => 1 / PTS.length);
  const out: { stump: Stump; err: number; say: number; before: number[]; after: number[] }[] = [];
  for (let r = 0; r < rounds; r++) {
    let best: { stump: Stump; err: number } | null = null;
    for (const axis of [0, 1] as const) {
      const vals = [...new Set(PTS.map((p) => p[axis]))].sort((a, b) => a - b);
      for (let i = 1; i < vals.length; i++) {
        for (const sign of [1, -1] as const) {
          const stump = { axis, t: (vals[i - 1]! + vals[i]!) / 2, sign };
          const err = PTS.reduce((e, p, k) => e + (predict(stump, p) !== p[2] ? w[k]! : 0), 0);
          if (!best || err < best.err - 1e-9) best = { stump, err };
        }
      }
    }
    const { stump, err } = best!;
    const say = 0.5 * Math.log((1 - err) / err);
    const raw = w.map((wi, k) => wi * Math.exp(-say * PTS[k]![2] * predict(stump, PTS[k]!)));
    const z = raw.reduce((a, b) => a + b, 0);
    out.push({ stump, err, say, before: w, after: raw.map((v) => v / z) });
    w = raw.map((v) => v / z);
  }
  return out;
}
const ROUNDS = adaboost(3);
const combined = (p: readonly [number, number]) => ROUNDS.reduce((a, r) => a + r.say * (p[r.stump.axis] < r.stump.t ? r.stump.sign : -r.stump.sign), 0);

const sx = (v: number) => 90 + v * 48;
const sy = (v: number) => 640 - v * 46;
const size = (w: number) => 12 + 80 * Math.sqrt(w);
const describe = (st: Stump) => `${st.axis === 0 ? 'x' : 'y'} < ${st.t.toFixed(st.axis === 0 ? 0 : 2)} → ${st.sign > 0 ? '+' : '−'}`;

// The three stumps cut the square into rectangles; shade each by the sign of the weighted vote.
const XS = [0, ...ROUNDS.filter((r) => r.stump.axis === 0).map((r) => r.stump.t).sort((a, b) => a - b), 10];
const YS = [0, ...ROUNDS.filter((r) => r.stump.axis === 1).map((r) => r.stump.t).sort((a, b) => a - b), 10];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  // which round's stump is on screen, and which weights the dots show
  const round = c.pick<number>({ 0: -1, 1: 0, 3: 1, 4: 2, 5: -1 });
  const weights = c.pick<number[]>({ 0: ROUNDS[0]!.before, 2: ROUNDS[0]!.after, 4: ROUNDS[1]!.after, 5: ROUNDS[0]!.before });
  const r = round >= 0 ? ROUNDS[round] : undefined;
  const combinedOn = c.during(5, 7);
  const sideBySide = c.during(6, 7);

  return (
    <>
      <SceneTitle sub="each new weak model focuses on the last one's mistakes">Boosting</SceneTitle>

      <Dim when={final || sideBySide} to={final ? 0.12 : 0}>
        {/* plot frame */}
        <Box x={sx(5)} y={sy(5)} w={480} h={460} radius={4} fill="none" tone="faint" strokeWidth="hair" />

        {/* combined model regions */}
        {combinedOn &&
          XS.slice(1).map((x1, i) =>
            YS.slice(1).map((y1, j) => {
              const x0 = XS[i]!;
              const y0 = YS[j]!;
              const tone: Tone = combined([(x0 + x1) / 2, (y0 + y1) / 2]) > 0 ? 'info' : 'warning';
              return <Box key={`${i}-${j}`} x={sx((x0 + x1) / 2)} y={sy((y0 + y1) / 2)} w={(x1 - x0) * 48} h={(y1 - y0) * 46} radius={0} fill="soft" tone={tone} strokeWidth="hair" delay={0.3} />;
            }),
          )}

        {/* the current stump */}
        {r && (
          <Arrow
            key={`stump-${round}`}
            from={r.stump.axis === 0 ? [sx(r.stump.t), sy(10)] : [sx(0), sy(r.stump.t)]}
            to={r.stump.axis === 0 ? [sx(r.stump.t), sy(0)] : [sx(10), sy(r.stump.t)]}
            head="none"
            tone="accent"
            width="bold"
            trim={0}
          />
        )}

        {/* points, sized by weight; mistakes of the current stump ringed */}
        {PTS.map((p, k) => {
          const d = size(weights[k]!);
          const wrong = r !== undefined && predict(r.stump, p) !== p[2] && s !== 2;
          return (
            <Fragment key={k}>
              <Box x={sx(p[0])} y={sy(p[1])} w={d + 14} h={d + 14} radius={(d + 14) / 2} fill="none" tone="danger" strokeWidth="bold" show={wrong} delay={0.8} />
              <Box x={sx(p[0])} y={sy(p[1])} w={d} h={d} radius={d / 2} fill="solid" tone={p[2] > 0 ? 'info' : 'warning'} label={p[2] > 0 ? '+' : '−'} labelSize="sm" />
            </Fragment>
          );
        })}

        {/* right panel: rounds so far */}
        {ROUNDS.map((rd, i) => {
          const visible = round >= i || combinedOn;
          return (
            <Fragment key={i}>
              <Label x={640} y={220 + i * 90} anchor="start" size="sm" weight={650} mono tone={round === i ? 'accent' : 'muted'} show={visible}>
                {`stump ${i + 1}: ${describe(rd.stump)}`}
              </Label>
              <Label x={640} y={252 + i * 90} anchor="start" size="xs" mono tone="muted" show={visible} delay={0.4}>
                {`error ${rd.err.toFixed(2)}${combinedOn ? ` · say ${rd.say.toFixed(2)}` : ''}`}
              </Label>
            </Fragment>
          );
        })}
        <Label x={640} y={520} anchor="start" size="sm" tone="danger" wrap={330} show={c.during(2, 2)}>
          missed points grow, correct ones shrink
        </Label>
        <Label x={640} y={520} anchor="start" size="sm" tone="success" wrap={330} show={c.during(5, 5)} delay={0.6}>
          weighted vote of all three: 0 mistakes
        </Label>
        <Label x={640} y={160} anchor="start" size="xs" tone="muted" show={s === 0} wrap={320}>
          a stump = a one-question tree: one straight cut
        </Label>
      </Dim>

      {/* bagging vs boosting */}
      <Box x={290} y={400} w={400} h={330} fill="soft" tone="info" show={sideBySide} />
      <Label x={290} y={275} size="md" weight={650} tone="info" show={sideBySide}>
        bagging
      </Label>
      <Label x={290} y={420} size="sm" wrap={360} lineHeight={1.5} show={sideBySide}>
        {'independent models\nin parallel\nrandom samples of rows\nequal votes\nmainly cuts variance'}
      </Label>
      <Box x={710} y={400} w={400} h={330} fill="soft" tone="accent" show={sideBySide} delay={0.15} />
      <Label x={710} y={275} size="md" weight={650} tone="accent" show={sideBySide} delay={0.15}>
        boosting
      </Label>
      <Label x={710} y={420} size="sm" wrap={380} lineHeight={1.5} show={sideBySide} delay={0.15}>
        {'one after another\nfixes earlier mistakes\nall rows, re-weighted\nweighted votes\nmainly cuts bias'}
      </Label>
      <Box x={500} y={640} w={820} h={60} fill="soft" tone="danger" show={c.during(7, 7)} />
      <Label x={500} y={640} size="sm" wrap={780} show={c.during(7, 7)}>
        risk: it keeps chasing mislabelled points → limit rounds
      </Label>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Weak models in sequence, each fixing the last one's mistakes
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        A weighted vote turns weak learners into a strong one.
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Each round fixes the last one's mistakes",
  steps: [
    { caption: 'Ten points, two classes. Our **weak learner** is a decision **stump**: a tree with one question, so it can draw only one straight cut. No single cut separates these classes.', duration: 9000 },
    { caption: 'Round 1: every point has the same weight. The best stump says "left of x = 3 is +". It misses the **two** + points on the upper right.', duration: 8500 },
    { caption: '**Re-weight**: the two missed points become heavier and every correct point lighter. The next stump is scored on these weights, so a heavy point is expensive to get wrong.', duration: 10000 },
    {
      caption: 'Round 2: the new stump cuts horizontally, "above y = 7.75 is +". It gets both heavy points right, at the cost of two light ones.',
      checkpoint: {
        prompt: 'Which points will stump 2 try hardest to classify correctly?',
        options: ['All points equally', 'The two heavy points stump 1 missed', 'The points stump 1 already got right'],
        answer: 1,
        explanation: 'Mistakes are scored by weight, and the missed points now carry the most weight, so the next stump focuses on them.',
      },
      duration: 9500,
    },
    { caption: 'Re-weight again, and round 3 cuts at x = 7. Each stump alone still makes two or three mistakes. Each one focused on what came before.', duration: 9000 },
    { caption: 'Combine them: each stump gets a **say**, a vote weight that grows as its weighted error shrinks. The **weighted vote** of three weak stumps classifies every point correctly.', duration: 11000 },
    { caption: 'Bagging trains independent models in parallel on random samples, with equal votes: it mainly cuts **variance**. Boosting trains in sequence, each fixing earlier mistakes, with weighted votes: it mainly cuts **bias**.', duration: 11000 },
    { caption: 'The risk: boosting keeps chasing whatever it gets wrong. If those points are mislabelled noise, later models bend to fit them. Limit the number of rounds and watch validation error.', duration: 9500 },
    { caption: 'Interview answer: boosting trains weak learners one after another, each focusing on the examples earlier ones got wrong, and combines them in a weighted vote. It mainly reduces bias, unlike bagging.', duration: 10000 },
  ],
  Scene,
});

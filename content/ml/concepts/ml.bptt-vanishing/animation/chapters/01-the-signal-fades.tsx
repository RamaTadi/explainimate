'use client';
import { Arrow, Box, Label, Place, SceneTitle, Sweep, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unrolled RNN steps (one cell, same weights) ink · the early word "cats" warning · the late word "were" accent
 *   vanishing (factor 0.5 per step) info · exploding (factor 1.5 per step) danger · fixes success
 * Illustrative factors. Gradient at step i, counting back from "were" (step 11): factor^(11 − i).
 * 0.5^9 = 0.002, 1.5^9 = 38.4 (checked in Python).
 */

const WORDS = ['The', 'cats', 'that', 'we', 'saw', 'yesterday', 'near', 'the', 'old', 'station', 'were', 'hungry'];
const CATS = 2; // 1-based step of "cats"
const WERE = 11; // 1-based step of "were"
const CX = (t: number) => 72 + (t - 1) * 78;
const CY = 250;

type Row = { id: string; title: string; factor: number; tone: Tone; y: number; step: number };
const ROWS: Row[] = [
  { id: 'v', title: 'each step back × 0.5 (illustrative)', factor: 0.5, tone: 'info', y: 350, step: 2 },
  { id: 'e', title: 'each step back × 1.5 (illustrative)', factor: 1.5, tone: 'danger', y: 520, step: 5 },
];
const RH = 150;
const grad = (f: number, t: number) => f ** (WERE - t);
function fmt(v: number) {
  if (v >= 10) return v.toFixed(0);
  if (v >= 0.01) return v.toFixed(2).replace(/\.?0+$/, '');
  return v.toFixed(3);
}
const level = (v: number) => Math.max(0.15, Math.min(1, (Math.log10(v) + 3) / 3));

// sweep target per step: reveal steps from WERE down to v
const SWEEP: Record<string, Record<number, number[]>> = {
  v: { 0: [WERE + 1], 2: [WERE + 1, 6], 3: [6, CATS], 4: [CATS] },
  e: { 0: [WERE + 1], 5: [WERE + 1, CATS] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 6;

  return (
    <>
      <SceneTitle sub="backpropagation through time multiplies once per step">Why RNNs forget</SceneTitle>

      <Place show={!card}>
        {/* the unrolled sequence */}
        {WORDS.map((w, i) => {
          const t = i + 1;
          const tone: Tone = t === CATS ? 'warning' : t === WERE ? 'accent' : 'ink';
          return (
            <g key={t}>
              <Box x={CX(t)} y={CY} w={66} h={56} tone={tone} fill={t === CATS || t === WERE ? 'soft' : 'surface'} label={String(t)} mono labelSize="xs" glow={(t === CATS && (s === 0 || s === 3)) || (t === WERE && s === 1)} glowTone={tone} />
              <Label x={CX(t)} y={i % 2 ? CY - 50 : CY - 72} size="xs" tone={tone === 'ink' ? 'muted' : tone}>
                {w}
              </Label>
              {t < 12 && <Arrow from={[CX(t) + 33, CY]} to={[CX(t + 1) - 33, CY]} tone="faint" width="hair" />}
            </g>
          );
        })}
        <Arrow from={[CX(WERE), CY + 30]} to={[CX(CATS), CY + 30]} bend={-0.18} tone="warning" dashed show={s === 0} delay={0.8} label="depends on" labelSize="xs" labelOffset={-18} />

        {/* loss at "were", gradient leaving */}
        <Label x={CX(WERE)} y={CY + 62} size="xs" tone="accent" show={s >= 1}>
          loss
        </Label>
        <Label x={500} y={CY + 95} size="sm" tone="muted" wrap={900} show={s === 1}>
          unrolled: one layer per step, the same weights in each
        </Label>
        {s === 1 && <Travel key="g1" path={[[CX(WERE), CY + 40], [CX(CATS), CY + 40]]} duration={2.4} delay={0.6} tone="accent" w={16} h={16} absorb />}

        {ROWS.map((r) => {
          const mine = s === r.step || (r.id === 'v' && (s === 3 || s === 4));
          const started = s >= r.step;
          const values = c.pick(SWEEP[r.id]!);
          return (
            <g key={r.id}>
              <Swimlane x={30} y={r.y} w={940} h={RH} title={r.title} tone={r.tone} active={mine} dim={started && !mine} show={started} />
              <Sweep values={values} duration={values.length > 1 ? (values[0]! - values[1]!) * 0.5 : 0} delay={0.4} ease="linear">
                {(v) => (
                  <Place show={started}>
                    {WORDS.map((_, i) => {
                      const t = i + 1;
                      if (t > WERE || t < CATS) return null;
                      const g = grad(r.factor, t);
                      const on = t >= v - 0.001;
                      return (
                        <Box key={t} x={CX(t)} y={r.y + 95} w={70} h={52} tone={on ? r.tone : 'faint'} fill={on ? 'soft' : 'none'} dashed={!on} opacity={on ? (r.factor < 1 ? level(g) : 1) : 0.4} label={on ? fmt(g) : ''} mono labelSize="xs" glow={on && t === CATS && (s === 3 || s === 5)} glowTone={r.tone} />
                      );
                    })}
                  </Place>
                )}
              </Sweep>
            </g>
          );
        })}
      </Place>

      <Label x={500} y={712} size="sm" tone="info" wrap={900} show={s === 3} delay={3}>
        “cats” gets about 0.002 of the gradient
      </Label>
      <Label x={500} y={712} size="sm" tone="info" wrap={900} show={s === 4}>
        the link “cats → were” is never learned: the RNN forgets
      </Label>
      <Label x={500} y={712} size="sm" tone="danger" wrap={900} show={s === 5} delay={4.6}>
        × 38: huge, unstable updates, the loss can become NaN
      </Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={840} h={380} tone="ink" fill="surface" />
        <Label x={120} y={290} anchor="start" size="sm" tone="ink" weight={650}>
          Fixes
        </Label>
        <Label x={120} y={350} anchor="start" size="sm" tone="success">
          gradient clipping: cap the size (fixes exploding)
        </Label>
        <Label x={120} y={405} anchor="start" size="sm" tone="muted">
          truncated BPTT: only the last k steps (cheaper,
        </Label>
        <Label x={120} y={440} anchor="start" size="sm" tone="muted">
          but links longer than k still can’t be learned)
        </Label>
        <Label x={120} y={500} anchor="start" size="sm" tone="success">
          LSTM / GRU: gates and an additive memory path
        </Label>
        <Label x={120} y={535} anchor="start" size="sm" tone="success">
          keep the gradient alive (fixes vanishing)
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The signal fades',
  steps: [
    { caption: '“The **cats** that we saw yesterday near the old station **were** hungry.” To choose “were” over “was”, the network must remember “cats”, nine words earlier: a **long-range link**.', duration: 10500 },
    { caption: 'To train a recurrent neural network (RNN), unroll it: one layer per word, all sharing the same weights. Compute the loss at “were” and send the gradient back step by step. This is **backpropagation through time (BPTT)**.', duration: 12000 },
    { caption: 'Each step back multiplies the gradient by a local factor: roughly the recurrent weight times the slope of tanh, which is at most 1. Say **0.5** per step: 1, 0.5, 0.25, 0.13…', duration: 11000 },
    {
      caption: 'By the time it reaches “cats”, nine steps back, the gradient is 0.5⁹ ≈ **0.002**: it has **vanished**.',
      checkpoint: {
        prompt: 'The gradient is multiplied by 0.5 at each of the 9 steps from “were” back to “cats”. Roughly how much arrives?',
        options: ['About 0.5', 'About 0.05', 'About 0.002'],
        answer: 2,
        explanation: 'The factors multiply: 0.5⁹ = 1/512 ≈ 0.002. Repeated multiplication shrinks it exponentially.',
      },
      duration: 9500,
    },
    { caption: 'So the part of the update that would teach “remember the subject” is almost zero. The weights learn mostly from **nearby** words, and a plain RNN in practice **forgets** everything more than a few steps back.', duration: 11000 },
    { caption: 'The opposite also happens. With factors above 1, say 1.5, the gradient **explodes**: 1.5⁹ ≈ **38** at “cats”. Updates become huge and training becomes unstable.', duration: 10500 },
    { caption: 'Fixes: **gradient clipping** caps the gradient’s size and tames exploding. **Truncated BPTT** stops after the last k steps, which is cheaper but can’t learn longer links. **LSTM and GRU** cells use gates to keep the gradient alive across many steps.', duration: 12500 },
    { caption: 'Interview answer: RNNs are trained by backpropagation through time, which multiplies the gradient by a factor at every step. Below 1 it vanishes, so long-range links are never learned and early words are forgotten; above 1 it explodes. Clipping fixes exploding, LSTM/GRU fix vanishing.', duration: 12000 },
  ],
  Scene,
});

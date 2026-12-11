'use client';
import { Arrow, Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   real data info · generator and its fakes warning · discriminator and its "says real" zones success
 *   failure (mode collapse) danger · noise muted
 * Colour says WHO; brightness says WHERE TO LOOK.
 * A one-dimensional toy GAN: each sample is a single number on a line from 0 to 10.
 * Real data has two clusters (near 3 and near 7). Positions are ILLUSTRATIVE, chosen to show the typical dynamics.
 */

const X0 = 100;
const U = 80; // pixels per unit
const vx = (v: number) => X0 + v * U;
const LY = 500;

const REAL = [2.6, 3.0, 3.3, 6.7, 7.0, 7.4];
const FAKE: Record<number, number[]> = {
  0: [0.4, 0.7, 0.9, 1.1, 1.3, 1.6],
  2: [1.8, 2.1, 2.3, 2.5, 2.8, 3.1],
  3: [2.5, 2.9, 3.2, 5.6, 6.6, 7.1],
  4: [2.7, 3.1, 3.4, 6.6, 6.9, 7.3],
  5: [6.9, 7.0, 7.05, 7.1, 7.15, 7.2],
  6: [2.7, 3.1, 3.4, 6.6, 6.9, 7.3],
};
// where the discriminator currently says "real": [from, to] ranges
const ZONES: Record<number, [number, number][]> = {
  0: [],
  1: [[2.1, 9.8]],
  3: [[2.3, 3.7], [6.3, 7.8]],
  4: [],
  5: [[2.3, 3.7]],
  6: [],
};
const STAGE: Record<number, [string, Tone]> = {
  0: ['round 0: the forger is clueless', 'warning'],
  1: ['discriminator step: learn to catch fakes', 'success'],
  2: ['generator step: move toward “real”', 'warning'],
  3: ['next round: tighter zones, better fakes', 'ink'],
  4: ['fakes match real data: D(x) ≈ 0.5 everywhere', 'ink'],
  5: ['mode collapse: every fake in one cluster', 'danger'],
  6: ['two players, alternating updates', 'ink'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fakes = c.pick(FAKE);
  const zones = ZONES[s] ?? [];
  const [stage, stTone] = STAGE[s] ?? STAGE[6]!;
  const dActive = s === 1 || s === 3;
  const gActive = s === 2 || s === 3;
  return (
    <>
      <SceneTitle sub="a forger and a detective, trained against each other">GAN</SceneTitle>

      {/* the two networks */}
      <Box x={125} y={210} w={180} h={64} label="noise" sub="random numbers" labelSize="sm" tone="muted" fill="surface" />
      <Arrow from={[218, 210]} to={[278, 210]} tone="faint" />
      <Box x={380} y={210} w={200} h={76} label="generator" sub="the forger" labelSize="sm" tone="warning" fill={gActive ? 'soft' : 'surface'} glow={gActive} glowTone="warning" />
      <Arrow from={[480, 210]} to={[600, 210]} tone="warning" label="fakes" labelSize="xs" />
      <Box x={720} y={210} w={220} h={76} label="discriminator" sub="the detective" labelSize="sm" tone="success" fill={dActive ? 'soft' : 'surface'} glow={dActive} glowTone="success" />
      <Arrow from={[720, 300]} to={[720, 250]} tone="info" label="real data" labelSize="xs" labelOffset={-60} />
      <Arrow from={[832, 210]} to={[888, 210]} tone="success" />
      <Label x={940} y={210} size="xs" tone="success" mono>
        P(real)
      </Label>
      {/* gradient back through D into G */}
      <Arrow from={[640, 270]} to={[440, 270]} tone="accent" dashed bend={-0.25} label="gradient: “look more real”" labelSize="xs" labelOffset={-26} show={s === 2} delay={0.2} />

      <Label key={`st${s}`} x={500} y={345} size="sm" tone={stTone} weight={650}>
        {stage}
      </Label>

      {/* the 1-D data line */}
      {zones.map(([a, b], i) => (
        <Box key={`z${i}`} x={(vx(a) + vx(b)) / 2} y={LY} w={vx(b) - vx(a)} h={170} radius={12} tone="success" fill="soft" strokeWidth="hair" delay={0.3} />
      ))}
      <Arrow from={[80, LY]} to={[920, LY]} tone="faint" width="hair" draw={false} />
      {[0, 2, 4, 6, 8, 10].map((t) => (
        <Label key={t} x={vx(t)} y={LY + 104} size="xs" tone="faint" mono>
          {String(t)}
        </Label>
      ))}
      {REAL.map((v, i) => (
        <Box key={`r${i}`} x={vx(v)} y={LY - 38} w={26} h={26} radius={13} tone="info" fill="solid" />
      ))}
      {fakes.map((v, i) => (
        <Box key={`f${i}`} x={vx(v)} y={LY + 38} w={26} h={26} radius={4} tone={s === 5 ? 'danger' : 'warning'} fill="soft" delay={s === 2 || s === 3 ? 0.4 : 0} />
      ))}
      <Label x={60} y={LY - 38} size="xs" tone="info" anchor="end">
        real
      </Label>
      <Label x={60} y={LY + 38} size="xs" tone="warning" anchor="end">
        fake
      </Label>
      <Label x={500} y={680} size="xs" tone="success" show={zones.length > 0}>
        shaded: where the detective says “real”
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Forger and detective',
  steps: [
    { caption: 'Two networks. The **generator** (forger) turns random noise into fake samples. The **discriminator** (detective) looks at a sample and outputs the probability it is real. In this toy, each sample is one number: real data sits in two clusters, near 3 and near 7. The forger starts clueless.', duration: 13500 },
    { caption: '**Discriminator step**: show it real samples labelled 1 and fakes labelled 0, and train it by backpropagation. It learns that everything right of about 2 is real. Every fake is caught.', duration: 10500 },
    { caption: '**Generator step**: freeze the detective, pass fakes through it, and update only the generator so the detective scores them as real. The gradient flows **back through the detective** into the forger, pointing toward “more real”. The fakes move right.', duration: 13000 },
    { caption: 'Next round. The detective tightens its “real” zones around the two clusters; the forger follows into them. Each time the detective finds a tell-tale difference, the forger learns to remove it.', duration: 11000 },
    {
      caption: 'Eventually the fakes match the real data. The detective cannot tell them apart, so its best answer is **0.5** for every sample: a coin flip. The generator now produces realistic new samples.',
      checkpoint: {
        prompt: 'If the generator’s fakes perfectly match the real data, what does the best possible discriminator output?',
        options: ['1 for everything', '0.5 for everything', '0 for everything'],
        answer: 1,
        explanation: 'Real and fake are indistinguishable, so any sample is equally likely to be either. The best the detective can do is say 0.5.',
      },
      duration: 11500,
    },
    { caption: 'Why training is unstable: there is no single loss going down; each network chases a target the other keeps moving, so it can oscillate. And **mode collapse**: the forger finds one spot that fools the detective and puts every fake there, ignoring the other cluster. The detective then flags that spot, the forger jumps elsewhere, and the chase goes round in circles.', duration: 15000 },
    { caption: 'Interview answer: a GAN trains a generator that turns noise into fakes against a discriminator that classifies real vs fake. They alternate; the generator learns through the discriminator’s gradient. It is unstable because each chases a moving target, and it can mode-collapse.', duration: 12500 },
  ],
  Scene,
});

'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   words ink · the looking word "it" accent · the cat (animal) info · the mat (object) success
 *   attention lines accent, brightness = weight
 * Meaning vectors [animal, object] and relevance scores are illustrative; the weights (softmax)
 * and the mixed vectors are computed below.
 */

type Vec = readonly [number, number];
const VEC: Record<string, Vec> = {
  the: [0.1, 0.1], cat: [0.9, 0.1], sat: [0.3, 0.2], on: [0.1, 0.2], mat: [0.1, 0.9],
  as: [0.1, 0.1], it: [0.5, 0.5], was: [0.2, 0.2], tired: [0.6, 0.1], soft: [0.1, 0.6],
};
const BASE = ['the', 'cat', 'sat', 'on', 'the', 'mat', 'as', 'it', 'was'];
const IT = 7;
const SCORES = {
  tired: [-1, 3, 0.5, -1, -1, 1, -0.5, 1, 0, 1.5],
  soft: [-1, 1, 0.5, -1, -1, 3, -0.5, 1, 0, 1.5],
};
const softmax = (xs: readonly number[]) => {
  const e = xs.map(Math.exp);
  const z = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / z);
};
const words = (last: 'tired' | 'soft') => [...BASE, last];
const WEIGHTS = { tired: softmax(SCORES.tired), soft: softmax(SCORES.soft) };
const mix = (last: 'tired' | 'soft'): Vec => {
  const ws = words(last);
  const w = WEIGHTS[last];
  return [0, 1].map((d) => ws.reduce((acc, t, i) => acc + w[i]! * VEC[t]![d]!, 0)) as unknown as Vec;
};
const MIX = { tired: mix('tired'), soft: mix('soft') };
const pct = (v: number) => `${Math.round(v * 100)}%`;

const WX = (i: number) => 64 + i * 97;
const WY = 300;
const wordTone = (t: string, i: number): Tone => (i === IT ? 'accent' : t === 'cat' ? 'info' : t === 'mat' ? 'success' : 'ink');

// small meaning map, bottom left
const MX = (v: number) => 140 + v * 340;
const MY = (v: number) => 690 - v * 220;

function Sentence({ last, y, weights }: { last: 'tired' | 'soft'; y: number; weights?: readonly number[] }) {
  return (
    <>
      {words(last).map((t, i) => (
        <Fragment key={`${y}-${i}`}>
          <Box x={WX(i)} y={y} w={86} h={54} label={t} labelSize="sm" mono tone={wordTone(t, i)} fill={i === IT || t === 'cat' || t === 'mat' ? 'soft' : 'surface'} />
          {weights && <Label x={WX(i)} y={y + 52} size="xs" mono tone={weights[i]! > 0.3 ? 'accent' : 'muted'} weight={weights[i]! > 0.3 ? 700 : 400}>{pct(weights[i]!)}</Label>}
        </Fragment>
      ))}
    </>
  );
}

function Lines({ w }: { w: readonly number[] }) {
  const max = Math.max(...w);
  return (
    <>
      {w.map((v, i) =>
        i === IT ? null : (
          <Place key={`l${i}`} opacity={0.12 + 0.88 * (v / max)}>
            <Arrow from={[WX(IT), WY - 28]} to={[WX(i), WY - 28]} bend={i > IT ? -0.32 : 0.32} tone="accent" width={v / max > 0.5 ? 'bold' : 'base'} trim={[4, 4]} />
          </Place>
        ),
      )}
    </>
  );
}

function MeaningMap({ from, to }: { from: Vec; to: Vec }) {
  return (
    <Sweep values={[0, 1]} duration={2.4} delay={1}>
      {(t) => {
        const p: Vec = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
        return (
          <>
            <Arrow from={[MX(0), MY(0)]} to={[MX(1.05), MY(0)]} tone="faint" width="hair" />
            <Arrow from={[MX(0), MY(0)]} to={[MX(0), MY(1.05)]} tone="faint" width="hair" />
            <Label x={MX(0.5)} y={MY(0) + 26} size="xs" tone="faint">animal →</Label>
            <Label x={MX(0) - 14} y={MY(0.95)} size="xs" tone="faint" anchor="end">object</Label>
            <Box x={MX(VEC.cat![0])} y={MY(VEC.cat![1])} w={20} h={20} radius={10} fill="solid" tone="info" />
            <Label x={MX(VEC.cat![0])} y={MY(VEC.cat![1]) + 28} size="sm" mono tone="info">cat</Label>
            <Box x={MX(VEC.mat![0])} y={MY(VEC.mat![1])} w={20} h={20} radius={10} fill="solid" tone="success" />
            <Label x={MX(VEC.mat![0]) + 22} y={MY(VEC.mat![1])} size="sm" mono anchor="start" tone="success">mat</Label>
            <Box x={MX(p[0])} y={MY(p[1])} w={24} h={24} radius={12} fill="solid" tone="accent" glow={t === 1} />
            <Label x={MX(p[0]) + 22} y={MY(p[1])} size="sm" mono anchor="start" tone="accent">it</Label>
          </>
        );
      }}
    </Sweep>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const last = s === 5 ? 'soft' : 'tired';
  const w = WEIGHTS[last];

  return (
    <>
      <SceneTitle sub="each word looks at the words that matter to it">Attention</SceneTitle>

      {/* 0: one fixed vector for "it" */}
      {s === 0 && (
        <>
          <Box x={300} y={330} w={120} h={64} label="it" labelSize="md" mono tone="accent" fill="soft" />
          <Arrow from={[365, 330]} to={[500, 330]} tone="muted" label="embedding" labelSize="xs" />
          <Cells values={[...VEC.it!]} x={530} y={330} cell={90} indices={false} label="[animal?, object?]" delay={0.4} />
          <Label x={500} y={480} size="sm" tone="muted" wrap={760} delay={0.9}>the same vector in every sentence: half animal, half object, no idea which</Label>
        </>
      )}

      {/* 1: two sentences, two meanings */}
      <Place show={s === 1}>
        <Sentence last="tired" y={300} />
        <Sentence last="soft" y={470} />
        <Arrow from={[WX(IT), 270]} to={[WX(1), 270]} bend={0.3} tone="info" trim={[4, 4]} delay={0.6} />
        <Arrow from={[WX(IT), 440]} to={[WX(5), 440]} bend={0.4} tone="success" trim={[4, 4]} delay={1} />
        <Label x={500} y={600} size="sm" tone="muted" wrap={780} delay={1.4}>one word changed at the end, and "it" now means something else</Label>
      </Place>

      {/* 2–6: one sentence with attention lines */}
      <Place show={c.during(2, 5)}>
        <Sentence last={last} y={WY} weights={s >= 2 ? w : undefined} />
      </Place>
      {c.during(2, 5) && <Lines key={last} w={w} />}

      {/* 3: weights add up to 100% */}
      {s === 3 && (
        <>
          <Label x={500} y={470} size="sm" mono tone="accent" weight={650} delay={0.4}>{w.map(pct).join(' + ')}</Label>
          <Label x={500} y={540} size="lg" mono tone="accent" weight={700} delay={0.8}>{`= ${pct(w.reduce((a, b) => a + b, 0))}`}</Label>
          <Label x={500} y={660} size="sm" tone="muted" wrap={800} delay={0.9}>softmax turns any scores into positive weights that add up to 1</Label>
        </>
      )}

      {/* 4–5: the blend moves "it" on the meaning map */}
      {(s === 4 || s === 5) && <MeaningMap key={last} from={VEC.it!} to={MIX[last]} />}
      {(s === 4 || s === 5) && (
        <>
          <Label x={600} y={470} size="sm" anchor="start" tone="muted">new "it" = weighted mix</Label>
          <Label x={600} y={520} size="sm" mono anchor="start" tone={s === 4 ? 'info' : 'success'} delay={0.4}>{`${pct(w[s === 4 ? 1 : 5]!)} × ${s === 4 ? 'cat' : 'mat'}`}</Label>
          <Label x={600} y={565} size="sm" mono anchor="start" tone="muted" delay={0.6}>+ small shares of the rest</Label>
          <Label x={600} y={630} size="sm" mono anchor="start" tone="accent" weight={650} delay={1.2}>{`= [${MIX[last][0].toFixed(2)}, ${MIX[last][1].toFixed(2)}]`}</Label>
        </>
      )}

      {/* 6: learned, and every word does it */}
      {s === 6 && (
        <>
          <Box x={500} y={290} w={820} h={90} tone="ink" fill="surface" label="scores come from parameters learned in training" sub="nobody writes them by hand" labelSize="sm" />
          {BASE.concat('tired').map((t, i) => (
            <Box key={`n${i}`} x={WX(i)} y={470} w={86} h={54} label={t} labelSize="sm" mono tone="accent" fill="soft" delay={0.5 + i * 0.06} />
          ))}
          <Label x={500} y={560} size="sm" tone="accent" wrap={800} delay={1.2}>every word runs the same step at the same time</Label>
          <Label x={500} y={610} size="sm" tone="muted" wrap={800} delay={1.5}>and leaves with a vector that reflects its context</Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(7)}>
        Score every word, weight, then mix
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(7)} delay={0.2}>
        Each token's new vector is a weighted average of all the tokens' vectors, weighted by learned relevance.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What does "it" mean?',
  steps: [
    { caption: 'An embedding gives every word one fixed vector. The word "it" gets the same numbers in every sentence: here, half "animal", half "object" (illustrative). On its own it cannot know what it refers to.', duration: 11000 },
    { caption: 'Its meaning lives in the other words. "The cat sat on the mat as it was **tired**": it is the cat. Change the last word to **soft**, and it is the mat.', duration: 10500 },
    { caption: '**Attention** lets "it" look at every word in the sentence and score how relevant each one is right now. Brighter lines mean more attention. Most of it goes to "cat", some to "tired".', duration: 12000 },
    { caption: 'A function called softmax turns the scores into **weights**: all positive, adding up to 100%. "Cat" gets about 58%; filler words like "the" get almost nothing.', duration: 11000 },
    { caption: 'The new vector for "it" is the **weighted mix** of all the words\' vectors. With most of the weight on "cat", the point for "it" slides toward "cat" on the meaning map.', duration: 12500 },
    {
      caption: 'Swap "tired" for "soft". Now "mat" gets most of the weight, and the same word "it" slides toward the mat instead. Same word, same starting vector, different meaning.',
      checkpoint: {
        prompt: 'The sentence becomes "the cat sat on the mat as it was soft". Which word should "it" now give most of its attention to?',
        options: ['"cat", as before', '"mat"', '"soft", because it is closest'],
        answer: 1,
        explanation: 'Something soft is the mat, not the cat. The learned scores shift, so "mat" gets the biggest weight and the mix moves toward "mat".',
      },
      duration: 12500,
    },
    { caption: 'Nobody writes these weights. The scores come from **parameters learned in training** on huge amounts of text. And not only "it": every word does this at the same time, so every word leaves with a context-aware vector.', duration: 12500 },
    { caption: 'Interview answer: attention lets each token build a new representation as a weighted average of all the tokens\' vectors, with weights that score how relevant each token is. So "it" can take its meaning from "cat" or "mat" depending on the sentence.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Cells, Label, Place, SceneTitle, Sweep, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class A info · class B warning · unlabelled points faint
 *   the hidden word / self-made label accent · fine-tune and verdicts success
 */

type Cls = 'A' | 'B';
// Two clusters of points (illustrative). hop = how many waves of spreading reach the point
// (neighbours within 1.25 units), computed by a breadth-first spread from the two labelled points.
const PTS: readonly [number, number, number, Cls][] = [
  [2.67, 3.76, 0, 'A'], [2.7, 2.85, 1, 'A'], [1.87, 2.98, 1, 'A'], [4.28, 3.61, 2, 'A'], [4.23, 3.45, 2, 'A'],
  [3.52, 3.4, 1, 'A'], [1.45, 3.86, 1, 'A'], [3.65, 3.73, 1, 'A'], [1.7, 2.08, 2, 'A'], [1.93, 2.73, 2, 'A'],
  [3.41, 3.15, 1, 'A'], [3.65, 2.53, 2, 'A'], [3.41, 3.63, 1, 'A'],
  [6.58, 7.35, 0, 'B'], [7.82, 7.11, 2, 'B'], [6.45, 5.25, 2, 'B'], [6.74, 5.88, 2, 'B'], [8.01, 6.27, 2, 'B'],
  [6.67, 5.05, 3, 'B'], [6.62, 7.13, 1, 'B'], [6.19, 6.25, 1, 'B'], [7.64, 4.71, 4, 'B'], [7.25, 7.21, 1, 'B'],
  [5.43, 5.76, 2, 'B'], [7.07, 5.15, 3, 'B'], [7.85, 5.93, 3, 'B'],
];
const TONE: Record<Cls, Tone> = { A: 'info', B: 'warning' };
const sx = (x: number) => 90 + (x - 1) * 62;
const sy = (y: number) => 650 - (y - 1.5) * 70;

const WORDS = ['the', 'cat', 'sat', 'on', 'the', 'mat'];
const MASKED = ['the', 'cat', '?', 'on', 'the', 'mat'];
const CELL = 120;
const WX = 125;
const RX = 620;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const semi = s <= 3;
  const wave = c.pick<number[]>({ 0: [0], 2: [0, 1, 2, 3, 4], 3: [4] });

  return (
    <>
      <SceneTitle sub={semi ? 'a few labels plus many unlabelled points' : 'the data labels itself'}>
        {semi ? 'Semi-supervised learning' : 'Self-supervised learning'}
      </SceneTitle>

      {/* ── semi-supervised: spread labels through close neighbours ── */}
      <Place show={semi}>
        <Sweep values={wave} duration={3.2} delay={0.4} ease="linear">
          {(v) => (
            <>
              {PTS.map(([x, y, hop, cls], i) => {
                const known = hop === 0;
                const got = !known && hop <= v + 0.001;
                return (
                  <Box
                    key={i}
                    x={sx(x)}
                    y={sy(y)}
                    w={known ? 34 : 22}
                    h={known ? 34 : 22}
                    radius={known ? 17 : 11}
                    tone={known || got ? TONE[cls] : 'faint'}
                    fill={known || got ? 'solid' : 'soft'}
                    glow={known && s <= 1}
                    glowTone={TONE[cls]}
                  />
                );
              })}
            </>
          )}
        </Sweep>
        <Box x={sx(2.85)} y={sy(3.05)} w={250} h={175} radius={90} tone="info" fill="none" dashed show={s === 1} />
        <Box x={sx(6.95)} y={sy(6.0)} w={230} h={220} radius={110} tone="warning" fill="none" dashed show={s === 1} />
      </Place>

      <Label x={RX} y={220} anchor="start" size="sm" tone="info" show={s === 0}>● labelled A (1 point)</Label>
      <Label x={RX} y={265} anchor="start" size="sm" tone="warning" show={s === 0}>● labelled B (1 point)</Label>
      <Label x={RX} y={310} anchor="start" size="sm" tone="muted" show={s === 0}>○ unlabelled (24 points)</Label>
      <Label x={RX} y={400} anchor="start" size="sm" tone="muted" wrap={350} show={s === 0} delay={0.6}>
        Two labels are far too few to train a normal supervised model.
      </Label>
      <Label x={RX} y={260} anchor="start" size="sm" tone="ink" wrap={350} show={s === 1}>
        Assumption: points that are close together usually share a label.
      </Label>
      <Label x={RX} y={380} anchor="start" size="sm" tone="muted" wrap={350} show={s === 1} delay={0.5}>
        The unlabelled points show where the groups are.
      </Label>
      <Label x={RX} y={260} anchor="start" size="sm" tone="ink" wrap={350} show={s === 2}>
        Each labelled point passes its label to close neighbours, wave by wave.
      </Label>
      <Box x={RX + 170} y={390} w={340} h={70} label="label propagation" labelSize="sm" tone="accent" fill="soft" show={s === 2} delay={3.4} />
      <Box x={RX + 170} y={250} w={340} h={90} label="26 points to learn from" sub="2 real labels + 24 guessed" labelSize="sm" tone="success" fill="soft" show={s === 3} />
      <Label x={RX} y={380} anchor="start" size="sm" tone="danger" wrap={350} show={s === 3} delay={0.4}>
        Risk: if the groups overlap, wrong labels spread too.
      </Label>
      <Label x={RX} y={470} anchor="start" size="sm" tone="muted" wrap={350} show={s === 3} delay={0.8}>
        Check the result on held-back labelled data.
      </Label>

      {/* ── self-supervised: hide a word, predict it ── */}
      <Cells values={WORDS} x={WX} y={260} cell={CELL} indices={false} label="raw text (no labels)" highlight={s === 5 ? { 2: 'accent' } : {}} show={!semi && s <= 5} />
      <Cells values={MASKED} x={WX} y={470} cell={CELL} indices={false} highlight={{ 2: s === 5 ? 'success' : 'accent' }} show={s >= 4 && s <= 5} delay={0.3} />
      <Label x={500} y={625} size="sm" tone="muted" wrap={760} show={s === 4} delay={0.8}>
        Training input: the same sentence with one word hidden. Task: predict it.
      </Label>
      {s === 5 && <Travel key="sat" path={[[cellX(WX, 2, CELL), 300], [cellX(WX, 2, CELL), 470]]} label="sat" tone="accent" w={96} duration={1.4} delay={0.4} glow />}
      <Label x={500} y={615} size="sm" tone="accent" weight={650} show={s === 5} delay={1.9}>
        label = &quot;sat&quot;, taken free from the text itself
      </Label>

      {/* pretrain, then fine-tune */}
      <Place show={s >= 6}>
        <Box x={180} y={300} w={280} h={110} label="billions of sentences" sub="no human labels" labelSize="sm" tone="accent" fill="soft" />
        <Arrow from={[320, 300]} to={[400, 300]} tone="muted" delay={0.3} />
        <Box x={540} y={300} w={260} h={110} label="pretrain" sub="predict hidden words" labelSize="sm" tone="ink" fill="surface" delay={0.3} />
        <Arrow from={[670, 300]} to={[745, 300]} tone="muted" delay={0.6} />
        <Box x={855} y={300} w={200} h={110} label="model" sub="general patterns" labelSize="sm" tone="ink" fill="surface" delay={0.6} />
        <Arrow from={[855, 355]} to={[855, 455]} tone="success" delay={1.2} />
        <Box x={855} y={520} w={240} h={110} label="fine-tune" sub="500 labelled emails" labelSize="sm" tone="success" fill="soft" delay={1.2} glow={s === 6} glowTone="success" />
        <Label x={130} y={520} anchor="start" size="sm" tone="muted" wrap={520} delay={1.6}>
          Filling blanks well forces the model to learn which words go together.
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Labels from few or none',
  steps: [
    { caption: 'Labels cost money: a person has to mark every example. Here only **2 of 26** points are labelled, one A and one B. The other 24 are unlabelled, and plain supervised learning would ignore them.', duration: 10000 },
    { caption: '**Semi-supervised learning** uses the unlabelled points too. It rests on one assumption: points that sit **close together** usually share a label. The unlabelled points reveal where the groups are.', duration: 9500 },
    { caption: 'So spread the labels. Each labelled point passes its label to its close neighbours, they pass it on, and the waves fill both groups. This is **label propagation**.', duration: 10000 },
    { caption: 'Now a model can train on 26 labelled points instead of 2. The danger: if the groups overlap, a wrong guess spreads just as fast, so check the result on held-back labelled data.', duration: 10000 },
    { caption: '**Self-supervised learning** needs no human labels at all. Take raw text and hide one word. The training task is to predict the hidden word from the words around it.', duration: 9500 },
    {
      caption: 'The correct answer, "sat", comes **from the original sentence**. The data labels itself, so every sentence ever written becomes a free training example. That is why it scales.',
      checkpoint: {
        prompt: 'The model must predict the hidden word. Where does the correct answer for training come from?',
        options: ['A person labels each sentence', 'The original sentence before the word was hidden', 'A separate labelled dataset'],
        answer: 1,
        explanation: 'The label is made from the data itself: we hid "sat", so we already know the answer. No human labelling is needed.',
      },
      duration: 10500,
    },
    { caption: 'This first stage is **pretraining**: to fill blanks well, the model must learn general patterns. Then it is **fine-tuned**, trained a little more on a small labelled set for the real task, such as spam detection.', duration: 11000 },
    { caption: 'Interview answer: semi-supervised learning spreads a few labels to similar unlabelled points. Self-supervised learning creates labels from the data itself, like a masked word, so it pretrains on huge unlabelled data before a small labelled fine-tune.', duration: 11000 },
  ],
  Scene,
});

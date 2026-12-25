'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the photo and its raw scores ink / info · multi-class softmax (one winner) accent
 *   multi-label sigmoids (independent yes/no) success · the 0.5 threshold warning · missed true tags danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const TAGS = ['dog', 'beach', 'sunset', 'cat'] as const;
const TRUE = [1, 1, 1, 0];
const SCORES = [2.2, 1.6, 0.9, -2.0];
const E = SCORES.map(Math.exp);
const TOTAL = E.reduce((a, b) => a + b, 0);
const SOFT = E.map((x) => x / TOTAL); // 0.55 0.30 0.15 0.01
const SIG = SCORES.map((z) => 1 / (1 + Math.exp(-z))); // 0.90 0.83 0.71 0.12

const LX = 40;
const RX = 520;
const LW = 440;
const LY = 300;
const LH = 400;
const rowY = (i: number) => LY + 110 + i * 70;
const MW = 300;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const intro = s === 0;
  const card = s === 5;
  const lanes = s >= 1 && s <= 4;
  return (
    <>
      <SceneTitle sub="exactly one answer, or any number of tags?">Multi-class vs multi-label</SceneTitle>

      {/* step 0: the two kinds of problem */}
      <Place show={intro}>
        <Swimlane x={LX} y={150} w={LW} h={460} title="multi-class" sub="exactly one class is right" tone="accent" active />
        <Box x={LX + LW / 2} y={330} w={140} h={140} label="7" labelSize="xl" mono tone="ink" fill="surface" delay={0.3} />
        <Label x={LX + LW / 2} y={480} size="sm" tone="accent" wrap={LW - 40} delay={0.6}>
          which digit, 0 to 9? one answer
        </Label>
        <Swimlane x={RX} y={150} w={LW} h={460} title="multi-label" sub="any number of tags can be right" tone="success" active />
        <Box x={RX + LW / 2} y={330} w={300} h={140} label="dog on a beach" sub="at sunset" labelSize="sm" tone="ink" fill="surface" delay={0.8} />
        <Label x={RX + LW / 2} y={480} size="sm" tone="success" wrap={LW - 40} delay={1.1}>
          dog? beach? sunset? cat? several yeses
        </Label>
      </Place>

      {/* the photo and its four raw scores */}
      <Place show={(lanes && s !== 4) || card}>
        <Box x={500} y={195} w={360} h={90} label="photo: dog on a beach at sunset" labelSize="sm" tone="ink" fill="surface" />
      </Place>
      <Place show={lanes && s !== 4}>
        {TAGS.map((t, i) => (
          <Label key={t} x={350 + i * 100} y={268} size="xs" mono tone="info" delay={0.3 + i * 0.1}>
            {`${t} ${SCORES[i]!.toFixed(1)}`}
          </Label>
        ))}
      </Place>

      {/* left lane: softmax, the tags compete */}
      <Swimlane x={LX} y={LY} w={LW} h={LH} title="softmax (multi-class)" sub="shares of one total, sum = 1" tone="accent" active={s === 2} dim={s === 3} show={lanes} />
      {s === 2 && <Travel key="toSoft" path={[[500, 290], [260, 290], [260, 330]]} duration={1} delay={0.2} label="scores" tone="info" absorb />}
      {TAGS.map((t, i) => (
        <Meter key={t} x={LX + 30} y={rowY(i)} w={MW} h={18} value={s >= 2 ? SOFT[i]! : 0} tone={s >= 2 && i > 0 && TRUE[i] ? 'danger' : 'accent'} label={t} valueLabel={SOFT[i]!.toFixed(2)} delay={1.2 + i * 0.15} show={lanes && s >= 2} dim={s === 3} />
      ))}
      <Box x={LX + LW - 50} y={rowY(0) + 2} w={70} h={36} label="pick" labelSize="xs" tone="accent" fill="soft" glow show={lanes && s >= 2} delay={2.2} />

      {/* right lane: one sigmoid per tag */}
      <Swimlane x={RX} y={LY} w={LW} h={LH} title="sigmoid per tag (multi-label)" sub="each tag its own yes/no" tone="success" active={s === 3} show={lanes} />
      {s === 3 && <Travel key="toSig" path={[[500, 290], [740, 290], [740, 330]]} duration={1} delay={0.2} label="scores" tone="info" absorb />}
      {TAGS.map((t, i) => (
        <Meter key={t} x={RX + 30} y={rowY(i)} w={MW} h={18} value={s >= 3 ? SIG[i]! : 0} tone="success" label={t} valueLabel={SIG[i]!.toFixed(2)} delay={1.2 + i * 0.15} show={lanes && s >= 3} />
      ))}
      <Arrow from={[RX + 30 + MW * 0.5, rowY(0) - 40]} to={[RX + 30 + MW * 0.5, rowY(3) + 30]} tone="warning" head="none" dashed width="base" show={lanes && s >= 3} delay={2} />
      <Label x={RX + 30 + MW * 0.5} y={rowY(3) + 52} size="xs" tone="warning" show={lanes && s >= 3} delay={2}>
        threshold 0.5
      </Label>
      {TAGS.map((t, i) => (
        <Label key={`y${t}`} x={RX + LW - 40} y={rowY(i) + 10} size="sm" weight={650} tone={SIG[i]! >= 0.5 ? 'success' : 'faint'} show={lanes && s >= 3} delay={2.6 + i * 0.15}>
          {SIG[i]! >= 0.5 ? 'yes' : 'no'}
        </Label>
      ))}

      {/* step 4: labels and losses */}
      <Place show={s === 4} delay={0.2}>
        <Box x={LX + LW / 2} y={215} w={LW - 20} h={56} label="label: [1, 0, 0, 0] one-hot" labelSize="xs" mono tone="accent" fill="soft" />
        <Box x={RX + LW / 2} y={215} w={LW - 20} h={56} label="label: [1, 1, 1, 0] multi-hot" labelSize="xs" mono tone="success" fill="soft" />
      </Place>
      <Label x={LX + LW / 2} y={LY + LH + 25} size="xs" tone="accent" show={s === 4} delay={0.6}>
        loss: cross-entropy over the softmax
      </Label>
      <Label x={RX + LW / 2} y={LY + LH + 25} size="xs" tone="success" show={s === 4} delay={0.6}>
        loss: log loss per tag, averaged
      </Label>

      <Label x={500} y={720} size="sm" tone="danger" wrap={940} show={s === 2} delay={2.6}>
        one winner: beach and sunset are true but squeezed below 0.5
      </Label>
      <Label x={500} y={720} size="sm" tone="success" wrap={940} show={s === 3} delay={3.4}>
        three tags pass the threshold: dog, beach, sunset
      </Label>

      <Place show={card} delay={0.3}>
        <Box x={500} y={450} w={800} h={260} tone="ink" fill="surface" />
        <Label x={130} y={375} anchor="start" size="sm" weight={650}>
          Exactly one right answer?
        </Label>
        <Label x={130} y={425} anchor="start" size="sm" tone="accent">
          yes: multi-class → softmax + cross-entropy
        </Label>
        <Label x={130} y={475} anchor="start" size="sm" tone="success">
          no: multi-label → one sigmoid per label + log loss
        </Label>
        <Label x={130} y={520} anchor="start" size="xs" tone="muted">
          multi-label: a threshold per label, often tuned separately
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One winner or many tags',
  steps: [
    { caption: 'Two kinds of classification. **Multi-class**: exactly one class is right, like which digit, 0 to 9, a picture shows. **Multi-label**: any number of labels can be right at once, like the tags on a photo or the genres of a film.', duration: 11000 },
    { caption: 'A photo shows a dog on a beach at sunset. The model computes one raw score per tag: dog 2.2, beach 1.6, sunset 0.9, cat −2.0. Three tags are true. How should the scores become answers?', duration: 10000 },
    { caption: 'With **softmax**, the tags share one total that sums to 1, so they compete: dog 0.55, beach 0.30, sunset 0.15, cat 0.01. It picks **one winner**, dog. Beach and sunset are true, but they lose.', duration: 11000 },
    {
      caption: 'Multi-label instead gives **each tag its own sigmoid**, independent of the others: 0.90, 0.83, 0.71, 0.12. Every tag above the 0.5 threshold is predicted, so the photo gets **dog, beach and sunset**.',
      checkpoint: {
        prompt: 'With softmax over the four tags, can dog, beach and sunset all get a probability above 0.5?',
        options: ['No: the probabilities must sum to 1', 'Yes, if their scores are high enough', 'Only if the cat score is negative'],
        answer: 0,
        explanation: 'Softmax shares one total of 1 between all tags, so at most one can exceed 0.5. Independent sigmoids have no shared total, so several can.',
      },
      duration: 11500,
    },
    { caption: 'The labels and the loss change too. Multi-class uses a **one-hot** label, a single 1, and cross-entropy over the softmax. Multi-label uses a **multi-hot** label, a 1 for every true tag, and log loss computed for each tag separately, then averaged.', duration: 12000 },
    { caption: 'Interview answer: in multi-class exactly one label is true, so use softmax with cross-entropy. In multi-label several can be true, so use an independent sigmoid per label with binary log loss, and a threshold per label.', duration: 10000 },
  ],
  Scene,
});

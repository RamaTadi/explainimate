'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Illustrative card-payment examples: inputs, then the known answer (the label).
const CARDS: { id: string; text: string; label: string; tone: Tone }[] = [
  { id: 'a', text: '$12 · 2pm · usual phone', label: 'ok', tone: 'success' },
  { id: 'b', text: '$950 · 3am · new phone', label: 'fraud', tone: 'danger' },
  { id: 'c', text: '$40 · 6pm · usual phone', label: 'ok', tone: 'success' },
  { id: 'd', text: '$870 · 2am · new phone', label: 'fraud', tone: 'danger' },
];
const CX = 215;
const LX = 600; // learner
const LY = 400;
const MX = 860; // model / prediction

function Scene() {
  const c = useLessonClock();
  const fed = c.at(1);
  const learn = c.during(1, 5);
  return (
    <>
      <SceneTitle sub="learn from examples that come with the right answer">Supervised learning</SceneTitle>

      {/* labelled examples */}
      {CARDS.map((k, i) => (
        <Box
          key={k.id}
          x={fed ? LX : CX}
          y={fed ? LY : 230 + i * 100}
          w={fed ? 60 : 330}
          h={fed ? 40 : 76}
          label={fed ? '' : k.text}
          sub={fed ? undefined : `label: ${k.label}`}
          mono
          labelSize="xs"
          tone={k.tone}
          fill="soft"
          opacity={fed ? 0 : 1}
          delay={fed ? i * 0.12 : 0}
          show={c.during(0, 1)}
        />
      ))}
      <Label x={CX} y={175} size="sm" weight={650} tone="muted" show={c.during(0, 0)}>
        inputs + known answer
      </Label>

      {/* the learner */}
      <Box x={LX} y={LY} w={240} h={130} label={c.at(3) ? 'model' : 'learner'} sub={c.at(3) ? 'learned rules' : 'guess, compare, adjust'} labelSize="md" tone={c.at(3) ? 'accent' : 'ink'} fill={c.at(3) ? 'soft' : 'surface'} glow={c.during(3, 3)} show={learn} />
      <Arrow from={[LX + 60, LY - 65]} to={[LX - 60, LY - 65]} bend={0.9} tone="warning" label="error → adjust" labelOffset={-20} show={c.during(2, 2)} />
      <Label x={LX} y={LY + 120} size="sm" tone="muted" wrap={340} show={c.during(2, 2)}>
        guess "ok" for $950 at 3am? the label says fraud: adjust
      </Label>

      {/* a new, unlabelled example */}
      <Box x={CX} y={LY} w={330} h={76} label="$900 · 4am · new phone" sub="label: ?" mono labelSize="xs" tone="info" fill="soft" show={c.during(4, 5)} />
      <Arrow from={[CX + 170, LY]} to={[LX - 125, LY]} tone="info" show={c.during(4, 5)} />
      <Arrow from={[LX + 125, LY]} to={[MX - 100, LY]} tone="accent" show={c.during(5, 5)} />
      <Box x={MX} y={LY} w={200} h={90} label="fraud" sub="probability 0.91" labelSize="md" tone="danger" fill="soft" glow show={c.during(5, 5)} />

      {/* two flavours */}
      <Box x={290} y={300} w={400} h={80} label="classification" tone="accent" fill="soft" show={c.during(6, 6)} />
      <Label x={290} y={400} size="sm" tone="muted" wrap={380} show={c.during(6, 6)}>
        label is a category: fraud or ok, spam or not
      </Label>
      <Box x={710} y={300} w={400} h={80} label="regression" tone="info" fill="soft" show={c.during(6, 6)} delay={0.15} />
      <Label x={710} y={400} size="sm" tone="muted" wrap={380} show={c.during(6, 6)} delay={0.15}>
        label is a number: a house price
      </Label>

      {/* checking it and the cost of labels */}
      <Box x={290} y={300} w={400} h={80} label="check it" tone="success" fill="soft" show={c.during(7, 7)} />
      <Label x={290} y={410} size="sm" tone="muted" wrap={380} show={c.during(7, 7)}>
        score it on labelled examples it never trained on
      </Label>
      <Box x={710} y={300} w={400} h={80} label="the cost" tone="warning" fill="soft" show={c.during(7, 7)} delay={0.15} />
      <Label x={710} y={410} size="sm" tone="muted" wrap={380} show={c.during(7, 7)} delay={0.15}>
        labels take people and time; wrong labels teach wrong rules
      </Label>

      <Box x={500} y={400} w={760} h={90} label="labelled examples → model → label for new inputs" labelSize="sm" tone="accent" fill="soft" show={c.at(8)} />
    </>
  );
}

export default defineChapter({
  title: 'Learning from answers',
  steps: [
    { caption: '**Supervised learning** starts from examples that come with the right answer. Each card is a card payment: its inputs, plus a **label** saying whether it turned out to be fraud.' },
    { caption: 'All the labelled examples go to a learning algorithm. The labels act like a teacher\'s answer key: that is why it is called "supervised".' },
    { caption: 'The learner makes a guess for each example, compares it with the label, and adjusts its parameters to shrink the error. It repeats this many times.', duration: 8000 },
    { caption: 'What comes out is a **model**: rules learned from the examples, for example "large amount at night on a new phone looks like fraud".' },
    {
      caption: 'A new payment arrives with no label: $900 at 4am from a new phone.',
      checkpoint: {
        prompt: 'What will the model most likely predict?',
        options: ['fraud', 'ok', 'It cannot answer without a label'],
        answer: 0,
        explanation: 'The new payment looks like the labelled fraud examples, and predicting labels for unlabelled inputs is exactly what the model is for.',
      },
    },
    { caption: 'The model predicts **fraud**, with probability 0.91. Supervised learning in one sentence: learn from inputs with known answers, then predict the answer for new inputs.', duration: 8000, notes: 'The payments and the 0.91 probability are illustrative.' },
    { caption: 'Two flavours, depending on the label. A category (fraud or ok, spam or not) makes it **classification**. A number (a house price) makes it **regression**.' },
    { caption: 'Check it by scoring the model on labelled examples it never trained on. And know the cost: labels need people and time (an investigator confirming each fraud), and wrong labels teach wrong rules.', duration: 9000 },
    { caption: 'The interview line: supervised learning trains a model on examples whose correct outputs (labels) are known, so it can predict labels for new inputs; classification predicts categories, regression predicts numbers.' },
  ],
  Scene,
});

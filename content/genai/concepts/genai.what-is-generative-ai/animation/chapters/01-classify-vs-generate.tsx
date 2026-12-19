'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   classifier (traditional ML) info · generative model success · inputs ink
 *   the thing to look at now accent
 */

const LX = 260; // classifier lane centre
const RX = 740; // generative lane centre
const IN_Y = 250;
const MODEL_Y = 375;
const OUT_Y = 500;

const leftPath: readonly Point[] = [[LX, IN_Y + 32], [LX, MODEL_Y - 40]];
const leftOut: readonly Point[] = [[LX, MODEL_Y + 40], [LX, OUT_Y - 30]];
const rightPath: readonly Point[] = [[RX, IN_Y + 32], [RX, MODEL_Y - 40]];
const rightOut: readonly Point[] = [[RX, MODEL_Y + 40], [RX, OUT_Y - 34]];

const CARDS = [
  { t: 'spam / not spam', gen: false },
  { t: 'price: 312,000', gen: false },
  { t: 'a drafted reply email', gen: true },
];

const OUTPUTS = ['new image: a cat in a hat', 'new poem: four lines about cats', 'new song: a 20-second tune'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = c.during(0, 4);
  const pipeline = c.during(5, 6);

  return (
    <>
      <SceneTitle sub="pick an answer vs make something new">What is generative AI</SceneTitle>

      {/* two lanes */}
      <Swimlane x={40} y={140} w={440} h={450} title="Classifier (traditional ML)" tone="info" active={s === 1} dim={s >= 2 && s <= 3} show={lanes} />
      <Swimlane x={520} y={140} w={440} h={450} title="Generative model" tone="success" active={s >= 2 && s <= 3} dim={s === 1} show={lanes} delay={0.15} />

      {/* classifier lane */}
      <Box x={LX} y={IN_Y} w={300} h={60} label="photo of a cat" labelSize="sm" show={lanes} />
      <Box x={LX} y={MODEL_Y} w={200} h={76} label="model" tone="info" fill="soft" show={lanes} />
      <Arrow from={[LX, IN_Y + 30]} to={[LX, MODEL_Y - 38]} tone="faint" show={lanes} />
      <Arrow from={[LX, MODEL_Y + 38]} to={[LX, OUT_Y - 28]} tone="faint" show={lanes} />
      <Travel key={`l-${s}`} path={leftPath} label="pixels" tone="info" show={s === 1} duration={0.9} absorb />
      <Travel key={`lo-${s}`} path={leftOut} label="cat" tone="info" show={s === 1} delay={1.1} duration={0.7} absorb />
      <Box x={LX} y={OUT_Y} w={140} h={56} label="cat" tone="info" glow={s === 1} show={c.at(1) && lanes} delay={s === 1 ? 1.8 : 0} mono />
      <Label x={LX} y={OUT_Y + 60} size="sm" tone="muted" show={c.at(1) && lanes} delay={s === 1 ? 2 : 0}>one of: cat · dog · bird</Label>

      {/* generative lane */}
      <Box x={RX} y={IN_Y} w={340} h={60} label="prompt: a cat in a hat" labelSize="sm" show={lanes} />
      <Box x={RX} y={MODEL_Y} w={200} h={76} label="model" tone="success" fill="soft" show={lanes} />
      <Arrow from={[RX, IN_Y + 30]} to={[RX, MODEL_Y - 38]} tone="faint" show={lanes} />
      <Arrow from={[RX, MODEL_Y + 38]} to={[RX, OUT_Y - 28]} tone="faint" show={lanes} />
      <Travel key={`r-${s}`} path={rightPath} label="words" tone="success" show={s === 2} duration={0.9} absorb />
      <Travel key={`ro-${s}`} path={rightOut} label="new" tone="success" show={s === 2} delay={1.1} duration={0.7} absorb />
      {lanes &&
        c.at(2) &&
        OUTPUTS.map((o, i) => (
          <Box
            key={o}
            x={RX}
            y={OUT_Y + (s >= 3 ? i * 30 - 6 : 4)}
            w={400}
            h={s >= 3 ? 26 : 64}
            label={s >= 3 ? undefined : o}
            labelSize="sm"
            tone="success"
            fill="soft"
            glow={s === 2 && i === 0}
            show={i === 0 || s >= 3}
            delay={s === 2 ? 1.8 : i * 0.3}
          >
            {s >= 3 && <Label x={0} y={0} size="xs" tone="success">{o}</Label>}
          </Box>
        ))}
      <Label x={RX} y={OUT_Y + 74} size="sm" tone="muted" show={s === 2} delay={2}>never existed before</Label>

      {/* checkpoint reveal */}
      {s === 4 &&
        CARDS.map((k, i) => (
          <Box key={k.t} x={180 + i * 320} y={670} w={290} h={58} label={k.t} labelSize="sm" tone={k.gen ? 'success' : 'info'} fill="soft" glow={k.gen} delay={i * 0.2} />
        ))}

      {/* how it creates */}
      <Box x={180} y={330} w={260} h={120} label="many examples" sub="texts, images, songs" labelSize="sm" show={pipeline} />
      <Box x={500} y={330} w={240} h={120} label="learned patterns" sub="the trained model" labelSize="sm" tone="success" fill="soft" show={pipeline} delay={0.3} />
      <Box x={820} y={330} w={240} h={120} label="new sample" sub="fits the patterns" labelSize="sm" tone="success" glow={s === 5} show={pipeline} delay={0.6} />
      <Arrow from={[310, 330]} to={[380, 330]} tone="faint" show={pipeline} delay={0.3} />
      <Arrow from={[620, 330]} to={[700, 330]} tone="faint" show={pipeline} delay={0.6} />
      <Travel key={`p-${s}`} path={[[310, 330], [380, 330]]} label="learn" tone="success" show={s === 5} delay={0.5} duration={0.8} absorb />
      <Travel key={`q-${s}`} path={[[620, 330], [700, 330]]} label="create" tone="success" show={s === 5} delay={1.6} duration={0.8} absorb />
      <Label x={500} y={490} size="sm" tone="muted" wrap={760} show={s === 5} delay={2.2}>
        it builds a fresh output piece by piece; it is not looking up a stored copy
      </Label>
      <Box x={500} y={570} w={760} h={150} tone="danger" fill="soft" show={s === 6} />
      <Label x={500} y={527} size="sm" weight={650} tone="danger" show={s === 6}>fits the patterns ≠ true</Label>
      <Label x={500} y={592} size="sm" tone="muted" wrap={700} show={s === 6} delay={0.2}>
        output varies run to run and can be fluent but wrong, so check it
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={840} h={230} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={760} show={c.at(7)}>
        Generative AI creates new content
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(7)} delay={0.2}>
        It learns patterns from many examples and produces a fresh text, image or code sample. A classifier only picks a label from a fixed list.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Classify versus generate',
  steps: [
    { caption: 'Two AI models, side by side. Each gets an input. Watch what kind of **output** each one gives back: that is the whole difference.', duration: 8000 },
    { caption: 'A traditional **classifier** looks at the photo and picks one answer from a fixed list: `cat`. It judges the input. It can never answer anything outside its list.', duration: 11000 },
    { caption: 'A **generative model** gets a short instruction, a **prompt**, and produces an image that did not exist before: a cat wearing a hat.', duration: 10000 },
    { caption: 'The same idea works for any kind of content: a new poem, a new tune, new code. **Generative AI** means AI that creates new content.', duration: 9500 },
    {
      caption: 'Only the drafted email is new content. The spam flag and the price are answers about an input: classic prediction, not generation.',
      checkpoint: {
        prompt: 'Which of these outputs comes from a generative model?',
        options: ['spam / not spam', 'a predicted price: 312,000', 'a drafted reply email'],
        answer: 2,
        explanation: 'A label or a number about the input is prediction. A newly written email is generated content.',
      },
      duration: 10000,
    },
    { caption: 'How can a model create? It is trained on a huge set of examples and learns their patterns: which words follow which, what cats look like. Then it builds a new sample that fits those patterns.', duration: 13000 },
    { caption: 'Two consequences. The same prompt can give a different output each time. And "fits the patterns" is not the same as "true": generated content can sound right and be wrong.', duration: 11500 },
    { caption: 'Interview answer: generative AI creates new content such as text, images or code by learning patterns from many examples and producing a fresh sample. A traditional classifier only picks a label from a fixed list.', duration: 12000 },
  ],
  Scene,
});

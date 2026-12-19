'use client';
import { Arrow, Box, Callout, Label, Meter, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the model and its weights ink · pretraining text info · fine-tuning examples warning
 *   weights nudged by fine-tuning accent · the specialised answer success · gibberish danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const MX = 280;
const MY = 420;
const COLS = 5;
const ROWS = 4;
const DOT = 30;
const GAP = 52;
const dots = Array.from({ length: COLS * ROWS }, (_, i) => ({
  i,
  x: MX - ((COLS - 1) * GAP) / 2 + (i % COLS) * GAP,
  y: MY - ((ROWS - 1) * GAP) / 2 + Math.floor(i / COLS) * GAP + 20,
}));
const NUDGED = [1, 7, 8, 12, 18];

const Q = 'My invoice shows the wrong address.';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = s <= 3;
  const nudged = s >= 2 && s <= 3;
  return (
    <>
      <SceneTitle sub="keep training a pretrained model on a small, specific dataset">Fine-tuning</SceneTitle>

      {/* the model with its weights */}
      <Place show={single}>
        <Box x={MX} y={MY} w={340} h={300} tone="ink" fill="surface" tag="pretrained LLM" />
        <Label x={MX} y={MY - 115} size="sm" tone="muted">
          weights
        </Label>
        {dots.map((d) => (
          <Box
            key={d.i}
            x={d.x}
            y={d.y}
            w={DOT}
            h={DOT}
            radius={DOT / 2}
            tone={nudged && NUDGED.includes(d.i) ? 'accent' : 'muted'}
            fill={nudged && NUDGED.includes(d.i) ? 'solid' : 'soft'}
            glow={s === 2 && NUDGED.includes(d.i)}
            delay={s === 2 ? 1.6 : 0}
          />
        ))}
      </Place>

      {/* step 0: pretraining already happened */}
      <Travel key="pre" path={[[MX, 150], [MX, MY - 160]]} label="huge web text" tone="info" show={s === 0} absorb duration={1.4} />
      <Label x={MX} y={MY + 195} size="sm" tone="info" wrap={360} show={s === 0} delay={1.2}>
        pretraining: general language is learned
      </Label>

      {/* the support question */}
      <Box x={710} y={230} w={500} h={70} label={Q} labelSize="sm" tone="ink" fill="surface" tag="user" show={single && s >= 1} />
      <Arrow from={[720, 268]} to={[MX + 175, MY]} tone="muted" bend={0.15} show={single && s >= 1} delay={0.3} />
      <Callout at={[720, 470]} text="There could be several reasons an invoice address is wrong. Many companies store addresses in different systems, and in general you may wish to…" tone="muted" width={440} show={s === 1} delay={0.8} />
      <Label x={720} y={600} size="sm" tone="muted" show={s === 1} delay={1.2}>
        base model: fluent, but generic
      </Label>

      {/* step 2: the small dataset flows in */}
      {[0, 1, 2].map((k) => (
        <Travel key={`ex${k}`} path={[[720, 640], [MX + 30, 640], [MX + 30, MY + 150]]} label="prompt → reply" tone="warning" show={s === 2} absorb delay={k * 0.45} duration={1.3} />
      ))}
      <Label x={720} y={470} size="sm" tone="warning" wrap={430} show={s === 2} delay={0.3}>
        2,000 past tickets with the replies the best agents wrote (illustrative)
      </Label>
      <Label x={MX} y={MY + 210} size="sm" tone="accent" wrap={460} show={s === 2} delay={1.8}>
        same loop, small learning rate: each weight moves a little
      </Label>

      {/* step 3: specialised answer */}
      <Callout at={[720, 470]} text="Sorry about that! 1. Open Billing. 2. Edit the address. Help: /billing" tone="success" width={440} show={s === 3} delay={0.5} />
      <Label x={720} y={590} size="sm" tone="success" show={s === 3} delay={0.9}>
        fine-tuned: the company's format
      </Label>

      {/* step 4: from scratch vs fine-tuning */}
      <Place show={s === 4}>
        <Swimlane x={60} y={150} w={420} h={480} title="fine-tune" sub="pretrained weights + 2,000 examples" tone="success" active />
        <Swimlane x={520} y={150} w={420} h={480} title="from scratch" sub="random weights + 2,000 examples" tone="danger" active focusDelay={0.6} />
        <Box x={270} y={370} w={340} h={130} label="Sorry about that!" sub="1. Open Billing  2. Edit…" labelSize="sm" tone="success" fill="soft" delay={0.4} />
        <Box x={730} y={370} w={340} h={130} label="the the invoice of of" sub="no language learned" labelSize="sm" mono tone="danger" fill="soft" delay={1.2} glow glowTone="danger" />
      </Place>
      <Label x={500} y={680} size="sm" tone="ink" wrap={900} show={s === 4} delay={1.8}>
        a few thousand examples are far too few to learn language itself
      </Label>

      {/* step 5: scale of data */}
      <Place show={s === 5}>
        <Meter x={120} y={260} w={760} h={28} value={1} tone="info" label="pretraining: a large slice of the public web" valueLabel="huge" duration={1.6} />
        <Meter x={120} y={400} w={760} h={28} value={0.012} tone="warning" label="fine-tuning: 2,000 examples" valueLabel="tiny" duration={0.6} delay={1.2} />
        <Label x={500} y={540} size="sm" tone="ink" wrap={820} delay={2}>
          the expensive part, general language, is done once and reused
        </Label>
      </Place>

      {/* step 6: good for / not for */}
      <Place show={s === 6}>
        <Swimlane x={60} y={150} w={420} h={470} title="good for: behaviour" tone="success" active />
        <Swimlane x={520} y={150} w={420} h={470} title="poor for: changing facts" tone="danger" />
        {['output format', 'tone and house style', 'a narrow task (sort tickets)'].map((t, i) => (
          <Box key={t} x={270} y={270 + i * 100} w={360} h={70} label={t} labelSize="sm" tone="success" fill="soft" delay={0.3 + i * 0.25} />
        ))}
        {["today's prices", 'new product docs'].map((t, i) => (
          <Box key={t} x={730} y={270 + i * 100} w={360} h={70} label={t} labelSize="sm" tone="danger" fill="soft" delay={1.1 + i * 0.25} />
        ))}
        <Label x={730} y={520} size="sm" tone="muted" wrap={360} delay={1.8}>
          look these up at question time instead
        </Label>
      </Place>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={330} anchor="start" size="sm" weight={650}>
          Fine-tuning = continue training a pretrained model
        </Label>
        <Label x={110} y={385} anchor="start" size="sm" tone="warning">
          on a small, task-specific dataset
        </Label>
        <Label x={110} y={435} anchor="start" size="sm" tone="accent">
          from the learned weights, with a small learning rate
        </Label>
        <Label x={110} y={485} anchor="start" size="sm" tone="success">
          changes behaviour cheaply; scratch would need far more data
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A pretrained model specialises',
  steps: [
    { caption: 'Start from a **pretrained** large language model (LLM). Pretraining on a huge amount of web text, predicting the next token, has already set its weights: it knows grammar, facts and many styles.', duration: 10000 },
    { caption: 'Ask it a support question. The answer is fluent but **generic**: it rambles like a general writer, not like this company\'s support team.', duration: 8500 },
    {
      caption: '**Fine-tuning**: feed it 2,000 example tickets with the replies the best agents wrote. It is the same training loop as pretraining, but the weights **start from their pretrained values** and a small learning rate moves each one only a little.',
      duration: 13000,
    },
    { caption: 'After a few passes over the data, the same question gets an answer in the company\'s format: a short apology, numbered steps, a help link. The model has **specialised**.', duration: 9500 },
    {
      caption: 'Train a model from **random** weights on the same 2,000 examples and it produces gibberish. A few thousand examples cannot teach language itself; fine-tuning works because that part was already learned.',
      checkpoint: {
        prompt: 'Same 2,000 examples, but this time the model starts from random weights. What does it write?',
        options: ['The same specialised reply', 'Gibberish: it never learned language', 'A generic but fluent reply'],
        answer: 1,
        explanation: 'All the fluency came from pretraining. Starting from random weights, 2,000 examples are far too few to learn language, so the output is nonsense.',
      },
      duration: 12000,
    },
    { caption: 'That is the trade: pretraining needs a vast amount of data and compute, done once. Fine-tuning reuses it with a **tiny** dataset. It is transfer learning applied to LLMs.', duration: 10000 },
    { caption: 'Fine-tuning is best at changing **behaviour**: format, tone, house style, a narrow task. It is a poor way to add facts that change often, such as prices; those are better looked up at question time.', duration: 11000 },
    { caption: 'Interview answer: fine-tuning continues training a pretrained model on a small, task-specific dataset, from its learned weights with a small learning rate. It adapts behaviour cheaply, where training from scratch would need vastly more data.', duration: 10000 },
  ],
  Scene,
});

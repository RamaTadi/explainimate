'use client';
import { BarChart, Box, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   frozen weights faint · trainable weights accent · gradients warning
 *   optimizer state info · storage per task danger (full) / success (PEFT)
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const COLS = 5;
const ROWS = 4;
const GAP = 52;
const grid = (cx: number, cy: number) =>
  Array.from({ length: COLS * ROWS }, (_, i) => ({
    i,
    x: cx - ((COLS - 1) * GAP) / 2 + (i % COLS) * GAP,
    y: cy - ((ROWS - 1) * GAP) / 2 + Math.floor(i / COLS) * GAP,
  }));
const LEFT = grid(270, 400);
const RIGHT = grid(730, 360);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 2;
  return (
    <>
      <SceneTitle sub="update every weight, or freeze them and train a few small parts">Full fine-tuning vs PEFT</SceneTitle>

      {/* steps 0–2: the two ways, side by side */}
      <Place show={lanes}>
        <Swimlane x={60} y={150} w={420} h={500} title="full fine-tuning" sub="every weight trains" tone="accent" active={s === 1} dim={s === 2} />
        <Swimlane x={520} y={150} w={420} h={500} title="PEFT" sub="base frozen, small parts train" tone="success" active={s === 2} dim={s === 1} />
        {LEFT.map((d) => (
          <Box key={`l${d.i}`} x={d.x} y={d.y} w={30} h={30} radius={15} tone={s >= 1 ? 'accent' : 'muted'} fill={s >= 1 ? 'solid' : 'soft'} glow={s === 1} delay={s === 1 ? 0.3 + d.i * 0.04 : 0} />
        ))}
        {RIGHT.map((d) => (
          <Box key={`r${d.i}`} x={d.x} y={d.y} w={30} h={30} radius={15} tone={s >= 2 ? 'faint' : 'muted'} fill="soft" />
        ))}
        <Label x={730} y={500} size="sm" tone="faint" show={s >= 2} delay={0.3}>
          frozen: read, never updated
        </Label>
        {[0, 1, 2].map((k) => (
          <Box key={`a${k}`} x={630 + k * 100} y={565} w={70} h={40} tone="accent" fill="solid" glow={s === 2} show={s >= 2} delay={0.8 + k * 0.2} />
        ))}
        <Label x={270} y={590} size="sm" tone="accent" show={s === 1} delay={1.2}>
          100% of weights trainable
        </Label>
      </Place>
      <Label x={730} y={622} size="sm" tone="accent" show={s === 2} delay={1.6}>
        small added parts: often under 1%
      </Label>

      {/* step 3: what one trainable weight costs */}
      <Place show={s === 3}>
        <Swimlane x={60} y={150} w={420} h={480} title="a trainable weight" tone="accent" active />
        <Swimlane x={520} y={150} w={420} h={480} title="a frozen weight" tone="faint" />
        <Box x={270} y={270} w={300} h={64} label="the weight" labelSize="sm" tone="accent" fill="soft" delay={0.2} />
        <Box x={270} y={350} w={300} h={64} label="its gradient" sub="the nudge it should get" labelSize="sm" tone="warning" fill="soft" delay={0.6} />
        <Box x={270} y={440} w={300} h={90} label="optimizer state" sub="Adam: two running averages" labelSize="sm" tone="info" fill="soft" delay={1.0} />
        <Box x={730} y={270} w={300} h={64} label="the weight" labelSize="sm" tone="faint" fill="soft" delay={0.2} />
        <Label x={730} y={400} size="sm" tone="muted" wrap={340} delay={1.6}>
          no gradient, no optimizer state
        </Label>
      </Place>
      <Label x={500} y={680} size="sm" tone="ink" wrap={900} show={s === 3} delay={1.8}>
        training a weight costs several times storing it
      </Label>

      {/* step 4: memory bars */}
      <Place show={s === 4}>
        <BarChart
          x={160}
          y={210}
          w={680}
          h={330}
          max={120}
          format={(v) => `~${v} GB`}
          yLabel="training memory, 7-billion-weight model (rough)"
          bars={[
            { label: 'just hold it', value: 14, tone: 'faint' },
            { label: 'full fine-tune', value: 112, tone: 'accent' },
            { label: 'PEFT', value: 15, tone: 'success' },
          ]}
        />
        <Label x={500} y={640} size="sm" tone="muted" wrap={860} delay={1}>
          order of magnitude, before activation memory
        </Label>
      </Place>

      {/* step 5: storage per task */}
      <Place show={s === 5}>
        <Swimlane x={60} y={150} w={420} h={500} title="full: a copy per task" tone="danger" active />
        <Swimlane x={520} y={150} w={420} h={500} title="PEFT: one base + small files" tone="success" active />
        {['support', 'legal', 'code'].map((t, i) => (
          <Box key={t} x={270} y={280 + i * 115} w={300} h={90} label={`${t} model`} sub="whole copy: ~14 GB" labelSize="sm" tone="danger" fill="soft" delay={0.3 + i * 0.25} />
        ))}
        <Box x={730} y={300} w={300} h={110} label="shared base" sub="~14 GB, stored once" labelSize="sm" tone="faint" fill="soft" delay={0.3} />
        {['support', 'legal', 'code'].map((t, i) => (
          <Box key={`p${t}`} x={640 + i * 90} y={480} w={80} h={70} label={t} labelSize="xs" tone="success" fill="soft" delay={1.1 + i * 0.2} />
        ))}
        <Label x={730} y={570} size="sm" tone="success" delay={1.8}>
          tens of MB each
        </Label>
      </Place>

      {/* step 6: trade-off */}
      <Place show={s === 6}>
        <Box x={500} y={270} w={820} h={110} tone="success" fill="soft" label="format, style, a narrow task" sub="PEFT usually gets close to full quality, and forgets less" labelSize="sm" delay={0.2} />
        <Box x={500} y={450} w={820} h={110} tone="accent" fill="soft" label="a task far from what the model knows" sub="with lots of data, full fine-tuning can still win" labelSize="sm" delay={0.8} />
      </Place>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={270} tone="ink" fill="surface" />
        <Label x={100} y={330} anchor="start" size="sm" weight={650}>
          Full: every weight trains
        </Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="warning">
          gradient + optimizer state per weight, a copy per task
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" weight={650}>
          PEFT: base frozen, small parts train
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="success">
          memory ≈ the model itself, a small file per task
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Update everything or a few small parts',
  steps: [
    { caption: 'Two ways to fine-tune the same pretrained model. Each dot stands for a block of its weights.', duration: 7000 },
    { caption: '**Full fine-tuning** updates every weight. Every dot is trainable, so every dot changes during training.', duration: 8000 },
    { caption: '**Parameter-efficient fine-tuning (PEFT)** freezes the whole base model and adds a few small trainable parts, often under 1% of the weights. Only those parts learn.', duration: 10000 },
    {
      caption: 'Why it matters: to **train** a weight you store the weight, its **gradient** (the nudge it should get) and the **optimizer state** (the Adam optimizer keeps two running averages per weight). A frozen weight only needs itself.',
      duration: 13000,
    },
    {
      caption: 'So for a model with 7 billion weights: holding it takes about 14 GB, full fine-tuning over 100 GB, and PEFT only a little over 14 GB. Rough numbers, but the gap is the point.',
      checkpoint: {
        prompt: 'PEFT still loads all 7 billion frozen weights. So where does its memory saving come from?',
        options: ['It shrinks the frozen weights', 'Frozen weights need no gradient or optimizer state', 'It skips half the layers'],
        answer: 1,
        explanation: 'The frozen base is loaded as is. The big saving is that only the small added parts carry gradients and optimizer state.',
      },
      duration: 12000,
    },
    { caption: '**Storage** changes too. Full fine-tuning saves a whole model copy for every task. PEFT saves only the small trained parts, tens of megabytes, so one base serves many tasks.', duration: 10500 },
    { caption: 'The trade-off: for format, style or a narrow task, PEFT usually gets close to full quality and harms old skills less. Full fine-tuning can win for a task far from what the model knows, with lots of data.', duration: 11500 },
    { caption: 'Interview answer: full fine-tuning updates every weight, paying a gradient and optimizer state per weight and a full copy per task. PEFT freezes the base and trains small added parts, cutting memory and storage.', duration: 10500 },
  ],
  Scene,
});

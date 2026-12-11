'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pretrained blocks info · the old 1,000-class head muted (then danger when removed)
 *   the new head success · "being trained right now" warning (label + glow)
 *   training photos and the gradient in flight accent
 * Dataset sizes are illustrative (300 leaf photos, 3 classes).
 */

const Y = 380;
const BLOCKS = [
  { id: 'b1', x: 140, sees: 'edges' },
  { id: 'b2', x: 290, sees: 'textures' },
  { id: 'b3', x: 440, sees: 'shapes' },
  { id: 'b4', x: 590, sees: 'parts' },
];
const HEAD_X = 810;

/** Which blocks train at each step: 'head' = only the head, 'late' = head + last two blocks. */
const MODE: Record<number, 'none' | 'head' | 'late'> = { 0: 'none', 4: 'head', 5: 'late', 6: 'none' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mode = c.pick(MODE);
  const card = s >= 6;
  const oldHead = s >= 1 && s <= 2;
  const newHead = s >= 3 && !card;
  const trains = (i: number) => mode === 'late' && i >= 2;

  return (
    <>
      <SceneTitle sub="reuse what a big network already learned">Transfer learning</SceneTitle>

      {/* step 0: the small dataset */}
      <Place show={s === 0}>
        {Array.from({ length: 12 }, (_, i) => (
          <Box key={i} x={250 + (i % 6) * 100} y={300 + Math.floor(i / 6) * 100} w={80} h={80} radius={8} tone="accent" fill="soft" strokeWidth="hair" delay={i * 0.05} />
        ))}
        <Label x={500} y={490} size="md" tone="ink">
          300 leaf photos · 3 classes
        </Label>
        <Label x={500} y={560} size="sm" tone="danger" wrap={820} delay={1.2}>
          too few to train a deep network from scratch: it would memorise them
        </Label>
      </Place>

      {/* the pretrained network */}
      <Place show={s >= 1 && !card}>
        {BLOCKS.map((b, i) => {
          const frozen = mode !== 'none' && !trains(i);
          const tone: Tone = 'info';
          return (
            <g key={b.id}>
              <Box x={b.x} y={Y} w={120} h={150} tone={tone} fill="soft" label={`block ${i + 1}`} labelSize="sm" sub={b.sees} glow={trains(i)} glowTone="warning" delay={0.2 + i * 0.2} />
              {i > 0 && <Arrow from={[BLOCKS[i - 1]!.x + 60, Y]} to={[b.x - 60, Y]} tone="faint" />}
              <Label x={b.x} y={Y + 110} size="xs" tone={frozen ? 'info' : 'warning'} show={mode !== 'none'} weight={650}>
                {frozen ? 'frozen' : 'training'}
              </Label>
            </g>
          );
        })}
        <Arrow from={[BLOCKS[3]!.x + 60, Y]} to={[HEAD_X - 95, Y]} tone="faint" />
        <Label x={365} y={Y - 120} size="sm" tone="info" show={s >= 2} weight={650}>
          general features: useful for almost any photo
        </Label>
      </Place>

      <Label x={500} y={190} size="sm" tone="muted" wrap={860} show={s === 1}>
        trained on over a million photos in 1,000 classes
      </Label>

      {/* old head */}
      <Place show={oldHead}>
        <Box x={HEAD_X} y={Y} w={190} h={150} tone={s === 2 ? 'danger' : 'muted'} fill="surface" label="head" sub="1,000 classes" labelSize="sm" dashed={s === 2} />
        <Label x={HEAD_X} y={Y + 110} size="xs" tone="danger" show={s === 2}>
          specific to the old task
        </Label>
      </Place>

      {/* new head */}
      <Place show={newHead} from="up">
        <Box x={HEAD_X} y={Y} w={190} h={150} tone="success" fill="soft" label="new head" sub="healthy · rust · blight" labelSize="sm" glow={mode !== 'none'} glowTone="warning" />
        <Label x={HEAD_X} y={Y + 110} size="xs" tone={mode === 'none' ? 'success' : 'warning'} weight={650}>
          {mode === 'none' ? 'random weights' : 'training'}
        </Label>
      </Place>

      {/* training: photos flow in, the gradient flows back only as far as the trainable part */}
      {(s === 4 || s === 5) && (
        <>
          {[0, 1, 2].map((k) => (
            <Travel key={`ph${s}${k}`} path={[[30, Y], [HEAD_X, Y]]} duration={2} delay={0.3 + k * 0.7} tone="accent" w={22} h={22} absorb />
          ))}
          <Arrow from={[HEAD_X + 90, Y + 160]} to={[s === 4 ? HEAD_X - 90 : BLOCKS[2]!.x - 60, Y + 160]} tone="warning" width="bold" delay={2.4} />
          <Label x={s === 4 ? HEAD_X : 620} y={Y + 190} size="xs" tone="warning" delay={2.4}>
            weight updates
          </Label>
        </>
      )}

      <Label x={500} y={660} size="sm" tone="ink" wrap={860} show={s === 4} delay={2.8}>
        only a few weights learn: fast, and little overfitting
      </Label>
      <Label x={500} y={660} size="sm" tone="ink" wrap={860} show={s === 5} delay={2.8}>
        more data: unfreeze later blocks, small learning rate
      </Label>

      {/* rule of thumb */}
      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={860} h={380} tone="ink" fill="surface" />
        <Label x={110} y={280} anchor="start" size="sm" tone="ink" weight={650}>
          How much to fine-tune?
        </Label>
        <Label x={110} y={340} anchor="start" size="sm" tone="success">
          little data, similar images → train only the head
        </Label>
        <Label x={110} y={395} anchor="start" size="sm" tone="warning">
          more data → also fine-tune the later blocks
        </Label>
        <Label x={110} y={450} anchor="start" size="sm" tone="danger">
          very different images, lots of data → most or all
        </Label>
        <Label x={110} y={520} anchor="start" size="sm" tone="muted">
          same input size and scaling as in pretraining;
        </Label>
        <Label x={110} y={560} anchor="start" size="sm" tone="muted">
          compare choices on a validation set
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Borrow a trained network',
  steps: [
    { caption: 'The task: sort photos of plant leaves into 3 classes, healthy, rust or blight. You have only **300 photos** (illustrative). A deep network trained from scratch on so few would memorise them and overfit.', duration: 10500 },
    { caption: 'Instead, borrow a convolutional network that someone already trained on a huge general dataset: over a million labelled photos in 1,000 classes. This is a **pretrained** network.', duration: 9500 },
    { caption: 'Its blocks already hold a feature hierarchy: **edges, textures, shapes, parts**. Those features help with almost any photo, including leaves. Only the last layer, the **head**, is tied to the old 1,000 classes.', duration: 11000 },
    { caption: 'So remove the old head and attach a **new head** with 3 outputs, one per leaf class. Its weights start random.', duration: 7500 },
    {
      caption: '**Freeze** the pretrained blocks so their weights stay fixed, and train **only the new head** on the 300 photos. Few weights learn, so training is fast and overfits little.',
      checkpoint: {
        prompt: 'You have only 300 labelled photos. Which part of the pretrained network should you train?',
        options: ['All layers, from random weights', 'Only the new head; keep the rest frozen', 'Only the first block'],
        answer: 1,
        explanation: 'With little data, keep the general pretrained features fixed and learn just the few weights of the new head.',
      },
      duration: 10500,
    },
    { caption: 'With more data you can **fine-tune**: unfreeze the later blocks and keep training them with the head, using a **small learning rate** so the pretrained features are adjusted, not destroyed. Early blocks stay frozen longest.', duration: 12000 },
    { caption: 'Rule of thumb: the less data and the more similar the images, the less you unfreeze. Very different images, such as medical scans, with plenty of data justify fine-tuning most layers.', duration: 10000 },
    { caption: 'Interview answer: transfer learning reuses a network pretrained on a large dataset. Replace its head, freeze the pretrained layers and train the head; with more data, fine-tune later layers with a small learning rate. Early layers hold general features, so they transfer well.', duration: 11500 },
  ],
  Scene,
});

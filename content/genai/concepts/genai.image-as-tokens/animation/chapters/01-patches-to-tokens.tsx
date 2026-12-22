'use client';
import { Arrow, Box, Cells, Dim, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   patches info · the patch we follow accent · learned weights warning
 *   position embeddings success · cost danger
 * The drawing shows a 4 × 4 grid for clarity; the common setup on screen is 224 px
 * images in 16 px patches (14 × 14 = 196). Vector values are illustrative.
 */

const N = 4; // grid side drawn
const IDS = Array.from({ length: N * N }, (_, i) => i);
const FOLLOW = 5; // p6, the patch we follow
const gridX = (i: number, gap: number) => 300 + ((i % N) - 1.5) * gap;
const gridY = (i: number, gap: number) => 440 + (Math.floor(i / N) - 1.5) * gap;
const rowX = (i: number) => 70 + i * 54 + 25;
const ROW_Y = 270;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const inRow = s >= 2 && s <= 5;
  const gap = s === 0 ? 80 : 92;
  const size = s === 0 ? 80 : 76;
  const tone = (i: number): Tone => (i === FOLLOW && s >= 1 ? 'accent' : 'info');

  return (
    <>
      <SceneTitle sub="cut the picture into squares; each square is a token">How images become tokens</SceneTitle>

      <Dim when={final || s === 6} to={final ? 0.08 : 0.15}>
        {/* the patches: one keyed box each, moving from grid to sequence */}
        {IDS.map((i) => (
          <Box
            key={i}
            x={inRow ? rowX(i) : gridX(i, gap)}
            y={inRow ? ROW_Y : gridY(i, gap)}
            w={inRow ? 48 : size}
            h={inRow ? 48 : size}
            radius={s === 0 ? 0 : 6}
            label={s >= 1 ? `p${i + 1}` : undefined}
            labelSize="xs"
            tone={tone(i)}
            fill="soft"
            strokeWidth={s === 0 ? 'hair' : 'base'}
            glow={i === FOLLOW && s === 3}
            delay={inRow ? i * 0.06 : 0}
            show={s < 6}
          />
        ))}

        {/* step 0-1 annotations */}
        <Place show={s <= 1}>
          <Label x={300} y={230} size="sm" tone="muted">an image: a grid of pixels</Label>
          <Label x={720} y={360} size="sm" wrap={440} delay={0.4}>a transformer reads a sequence of token vectors</Label>
          <Label x={720} y={470} size="sm" tone="info" wrap={440} show={s === 1} delay={0.3}>cut into square patches, e.g. 16 × 16 pixels</Label>
          <Label x={720} y={550} size="sm" tone="muted" wrap={440} show={s === 1} delay={0.8}>224 px image → 14 × 14 = 196 patches (4 × 4 drawn)</Label>
        </Place>

        {/* step 2: reading order */}
        <Label x={500} y={340} size="sm" tone="muted" show={s === 2} delay={1.4}>left to right, top to bottom, like words in a line</Label>

        {/* step 3: patch embedding for p6 */}
        <Place show={s === 3}>
          <Box x={180} y={470} w={290} h={140} tone="accent" fill="soft" label="p6" sub="16 × 16 × 3 = 768 numbers" labelSize="sm" />
          <Arrow from={[330, 470]} to={[400, 470]} tone="warning" label="× W" labelSize="sm" />
          <Box x={520} y={470} w={230} h={90} tone="warning" fill="soft" label="learned matrix" sub="same for every patch" labelSize="sm" />
          <Arrow from={[640, 470]} to={[672, 470]} tone="faint" />
          <Cells values={['0.4', '-1.1', '…']} x={680} y={470} cell={80} gap={4} indices={false} mono highlight={{ 0: 'accent', 1: 'accent' }} label="token vector" />
        </Place>
        {s === 3 && <Travel key="p6" path={[[rowX(FOLLOW), ROW_Y + 30], [rowX(FOLLOW), 360], [180, 400]]} tone="accent" label="p6" w={56} duration={1} absorb />}
        <Label x={500} y={640} size="sm" tone="muted" show={s === 3} delay={1.2}>the patch embedding: like looking up a word’s embedding</Label>

        {/* step 4: positions */}
        {IDS.map((i) => (
          <Label key={`pos${i}`} x={rowX(i)} y={ROW_Y + 50} size="xs" mono tone="success" show={s === 4 || s === 5} delay={s === 4 ? 0.3 + i * 0.05 : 0}>
            {`+${i + 1}`}
          </Label>
        ))}
        <Label x={500} y={420} size="sm" tone="success" wrap={820} show={s === 4} delay={1.2}>
          + position embedding: where the patch sat in the grid, since attention alone ignores order
        </Label>

        {/* step 5: transformer blocks */}
        <Place show={s === 5}>
          <Arrow from={[500, 340]} to={[500, 400]} tone="faint" />
          <Box x={500} y={460} w={600} h={100} tone="ink" fill="surface" label="transformer blocks" sub="attention: every patch looks at every patch" labelSize="sm" />
          <Arrow from={[500, 512]} to={[500, 570]} tone="faint" delay={0.6} />
          <Box x={500} y={620} w={900} h={70} tone="accent" fill="soft" label="vision-language model: map into the LLM’s space, next to text tokens" labelSize="sm" delay={1} />
        </Place>
        <Arrow from={[rowX(1), ROW_Y - 28]} to={[rowX(10), ROW_Y - 28]} bend={-0.3} tone="accent" show={s === 5} delay={0.4} />
      </Dim>

      {/* step 6: cost */}
      <Place show={s === 6}>
        <Label x={500} y={250} size="sm" weight={650}>Double the image side</Label>
        <Table
          columns={['image side', 'grid', 'tokens', 'attention pairs']}
          rows={[
            ['224 px', '14 × 14', '196', '38,416'],
            ['448 px', '28 × 28', '784', '614,656'],
          ]}
          x={110}
          y={300}
          colW={[180, 170, 150, 280]}
          rowH={60}
          highlightRows={{ 1: 'danger' }}
        />
        <Label x={500} y={540} size="sm" tone="danger" delay={0.8}>4× the tokens, about 16× the attention work</Label>
        <Label x={500} y={610} size="sm" tone="muted" wrap={820} delay={1.4}>so systems resize, crop or tile big images</Label>
      </Place>

      <Place show={final} delay={0.3}>
        <Box x={500} y={445} w={880} h={310} tone="ink" fill="surface" />
        <Label x={90} y={335} anchor="start" size="sm" weight={650}>Vision transformer: patches become tokens</Label>
        <Label x={90} y={390} anchor="start" size="sm" tone="info">cut into fixed-size patches, flatten each</Label>
        <Label x={90} y={445} anchor="start" size="sm" tone="warning">× learned matrix = patch embedding</Label>
        <Label x={90} y={500} anchor="start" size="sm" tone="success">+ position embedding → transformer blocks</Label>
        <Label x={90} y={555} anchor="start" size="sm" tone="danger">tokens grow with area: 2× side = 4× tokens</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Patches become tokens',
  steps: [
    { caption: 'A transformer reads a **sequence of token vectors**. An image is a two-dimensional grid of pixels. How do you turn a picture into a sequence?', duration: 9000 },
    { caption: 'A **vision transformer** cuts the image into square **patches**. A common setup: 16 × 16 pixel patches on a 224 × 224 image, a grid of 14 × 14 = 196. We draw 4 × 4 to keep it readable.', duration: 12000 },
    { caption: 'The patches are laid out in one row, left to right and top to bottom, just like words in a sentence. Now the image is a sequence.', duration: 9500 },
    { caption: 'Each patch is flattened into one list: 16 × 16 pixels × 3 colours = 768 numbers. One **learned matrix**, shared by all patches, turns it into a token vector. That is the **patch embedding**.', duration: 12500 },
    { caption: 'Attention by itself ignores order, so a learned **position embedding** is added to each patch, recording where in the grid it came from.', duration: 9500 },
    { caption: 'From here the patches are ordinary tokens. **Transformer blocks** let every patch attend to every other, so an ear patch can relate to an eye patch. A vision-language model then maps them into the LLM’s space, beside the text.', duration: 13000 },
    {
      caption: 'Patch count grows with the image’s **area**. Double the side to 448 pixels and the grid is 28 × 28 = 784 tokens: **4×**. Attention compares every pair, so that part grows about 16×.',
      checkpoint: {
        prompt: 'A 224 px image gives 196 patch tokens. You double the side to 448 px with the same patch size. How many tokens now?',
        options: ['392 (2×)', '784 (4×)', '196 (unchanged)'],
        answer: 1,
        explanation: 'Twice the width and twice the height: 28 × 28 = 784 patches, four times as many tokens.',
      },
      duration: 13000,
    },
    { caption: 'Interview answer: a vision transformer cuts the image into patches, flattens each and multiplies it by a learned matrix to get patch embeddings, adds position embeddings, then runs normal transformer blocks. Double the resolution means 4× the tokens.', duration: 12500 },
  ],
  Scene,
});

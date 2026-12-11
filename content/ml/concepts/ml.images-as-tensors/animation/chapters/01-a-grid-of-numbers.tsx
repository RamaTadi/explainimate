'use client';
import { Arrow, Box, Brace, Label, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pixels (shade = value) ink · the pixel we follow accent · its neighbour below / right info
 *   MLP neurons muted · problems danger · colour channels: red danger, green success, blue info
 * The picture is an illustrative 6 × 6 grayscale "smiley" (0 = no shade, 255 = full shade).
 */

const IMG = [
  [0, 0, 0, 0, 0, 0],
  [0, 200, 0, 0, 200, 0],
  [0, 200, 0, 0, 200, 0],
  [0, 0, 0, 0, 0, 0],
  [90, 0, 0, 0, 0, 90],
  [0, 255, 255, 255, 255, 0],
];
const N = 6;
// the same face moved one pixel to the right (column 0 becomes empty)
const SHIFTED = IMG.map((row) => [0, ...row.slice(0, N - 1)]);
const CHANGED = IMG.flatMap((row, r) => row.map((v, c) => (v !== SHIFTED[r]![c] ? r * N + c : -1))).filter((i) => i >= 0);

const GX = 90;
const GY = 170;
const CELL = 62;
const gx = (c: number) => GX + c * CELL + CELL / 2;
const gy = (r: number) => GY + r * CELL + CELL / 2;
const FY = 640;
const FC = 24;
const fx = (i: number) => 31 + FC / 2 + i * (FC + 2);

const FOLLOW = 1 * N + 1; // pixel (row 1, col 1)
const BELOW = 2 * N + 1;
const RIGHT = 1 * N + 2;
const NEURONS = [260, 420, 580, 740];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flat = s >= 3 && s <= 6;
  const numbers = s === 1 || s === 2;
  const card = s >= 7;

  return (
    <>
      <SceneTitle sub="pixels are numbers; an MLP needs one flat list">Images as numbers</SceneTitle>

      {/* the pixels: keyed, so they glide from the grid into one flat row */}
      {IMG.flatMap((row, r) =>
        row.map((v, col) => {
          const i = r * N + col;
          const x = flat ? fx(i) : gx(col);
          const y = flat ? FY : gy(r);
          const w = flat ? FC : CELL - 4;
          const mark = s === 4 && (i === FOLLOW || i === BELOW || i === RIGHT);
          const tone = i === FOLLOW ? 'accent' : 'info';
          return (
            <g key={i}>
              <Box x={x} y={y} w={w} h={w} radius={4} tone={mark ? tone : 'faint'} fill="none" strokeWidth={mark ? 'bold' : 'hair'} glow={mark} glowTone={tone} show={!card} />
              {v > 0 && <Box x={x} y={y} w={w - 2} h={w - 2} radius={3} tone="ink" fill="solid" strokeWidth="hair" opacity={(numbers ? 0.3 : 1) * (v / 255)} show={!card} />}
              <Label x={x} y={y} size="xs" mono tone={v > 0 ? 'accent' : 'muted'} show={numbers} delay={0.2 + i * 0.02}>
                {String(v)}
              </Label>
            </g>
          );
        }),
      )}

      {/* step 0–2: notes beside the grid */}
      <Label x={540} y={260} anchor="start" size="sm" tone="muted" wrap={420} show={s === 0}>
        A tiny grayscale picture: 6 × 6 pixels (illustrative).
      </Label>
      <Label x={540} y={260} anchor="start" size="sm" tone="muted" wrap={420} show={s === 1}>
        Each pixel stores one number: 0 = no shade, 255 = full shade.
      </Label>
      <Label x={540} y={340} anchor="start" size="md" mono tone="ink" show={s === 1} delay={1.5}>
        6 × 6 = 36 numbers
      </Label>

      {/* step 2: colour = three stacked channels */}
      <Place show={s === 2}>
        <Box x={700} y={330} w={190} h={190} tone="info" fill="soft" label="blue" labelSize="sm" delay={0.9} />
        <Box x={680} y={350} w={190} h={190} tone="success" fill="soft" label="" delay={0.6} />
        <Box x={660} y={370} w={190} h={190} tone="danger" fill="soft" label="red" labelSize="sm" delay={0.3} />
        <Label x={760} y={240} size="sm" tone="success" delay={0.6}>green</Label>
        <Label x={680} y={510} size="sm" mono tone="ink" delay={1.2}>
          height × width × 3
        </Label>
        <Label x={680} y={560} size="sm" tone="muted" wrap={380} delay={1.8}>
          a colour photo is a tensor
        </Label>
      </Place>

      {/* step 3: flatten */}
      <Label x={500} y={560} size="sm" tone="muted" show={s === 3} delay={1.2}>
        row 1, then row 2, … laid end to end: 36 inputs
      </Label>
      <Brace x1={fx(0) - FC / 2} x2={fx(5) + FC / 2} y={FY + 22} label="row 1" show={s === 3} delay={1.4} />
      <Brace x1={fx(6) - FC / 2} x2={fx(11) + FC / 2} y={FY + 22} label="row 2" show={s === 3} delay={1.6} />

      {/* step 4: neighbours drift apart */}
      <Place show={s === 4}>
        <Label x={500} y={300} size="sm" tone="ink" wrap={820}>
          In the picture these three pixels touch.
        </Label>
        <Label x={fx(RIGHT)} y={FY + 45} size="xs" tone="info" delay={0.6}>
          right: 1 apart
        </Label>
        <Arrow from={[fx(FOLLOW), FY - 20]} to={[fx(BELOW), FY - 20]} tone="danger" bend={-0.7} head="end" delay={1.2} />
        <Label x={(fx(FOLLOW) + fx(BELOW)) / 2} y={FY - 140} size="sm" tone="danger" delay={1.4}>
          below: 6 apart
        </Label>
        <Label x={500} y={420} size="sm" tone="danger" wrap={820} delay={2.2}>
          In a 224-wide photo the pixel below is 224 positions away.
        </Label>
      </Place>

      {/* step 5: an MLP connects every input to every neuron */}
      <Place show={s === 5}>
        {NEURONS.map((nx, k) =>
          IMG.flat().map((_, i) => <Arrow key={`${k}-${i}`} from={[nx, 330]} to={[fx(i), FY - FC / 2]} tone="faint" head="none" width="hair" trim={[30, 0]} delay={0.2 + k * 0.25} />),
        )}
        {NEURONS.map((nx, k) => (
          <Box key={k} x={nx} y={330} w={56} h={56} radius={28} tone="muted" fill="surface" delay={k * 0.2} />
        ))}
        <Label x={500} y={225} size="sm" tone="ink" wrap={840}>
          every input has its own weight to every neuron, and no idea which inputs touch
        </Label>
      </Place>

      {/* step 6: the same face moved one pixel right */}
      <Place show={s === 6}>
        <Label x={30} y={500} anchor="start" size="sm" tone="muted">
          moved one pixel right:
        </Label>
        <Label x={30} y={600} anchor="start" size="sm" tone="muted">
          original:
        </Label>
        {SHIFTED.flat().map((v, i) => (
          <g key={`s${i}`}>
            <Box x={fx(i)} y={550} w={FC} h={FC} radius={4} tone={CHANGED.includes(i) ? 'danger' : 'faint'} fill="none" strokeWidth={CHANGED.includes(i) ? 'base' : 'hair'} delay={0.4} />
            {v > 0 && <Box x={fx(i)} y={550} w={FC - 2} h={FC - 2} radius={3} tone="ink" fill="solid" strokeWidth="hair" opacity={v / 255} delay={0.4} />}
          </g>
        ))}
        <Label x={500} y={330} size="md" tone="danger" delay={1.4}>
          {`${CHANGED.length} of 36 inputs change`}
        </Label>
        <Label x={500} y={390} size="sm" tone="muted" wrap={820} delay={2}>
          to the MLP it is a different input: it must learn the face at every position
        </Label>
      </Place>

      {/* step 7–8: the cost and the summary */}
      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={400} tone="ink" fill="surface" />
        <Label x={130} y={270} anchor="start" size="sm" mono tone="ink">
          224 × 224 × 3 = 150,528 inputs
        </Label>
        <Label x={130} y={320} anchor="start" size="sm" mono tone="ink">
          × 1,000 hidden neurons
        </Label>
        <Label x={130} y={380} anchor="start" size="md" mono tone="danger" weight={650}>
          ≈ 150 million weights
        </Label>
        <Label x={130} y={450} anchor="start" size="sm" tone="danger" show={s >= 8}>
          neighbours lost · too many weights · nothing shared
        </Label>
        <Label x={130} y={520} anchor="start" size="sm" tone="success" show={s >= 8} delay={0.6}>
          fix: small filters over neighbouring pixels,
        </Label>
        <Label x={130} y={560} anchor="start" size="sm" tone="success" show={s >= 8} delay={0.6}>
          the same weights reused everywhere (convolution)
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A grid of numbers',
  steps: [
    { caption: 'A tiny black-and-white picture of a face, 6 pixels wide and 6 tall. A **pixel** is one small square of the image.', duration: 7000 },
    { caption: 'Zoom in: each pixel is just a **number**, here from 0 (no shade) to 255 (full shade). The whole picture is a 6 × 6 grid of 36 numbers.', duration: 8500 },
    { caption: 'A colour image stores three numbers per pixel, for red, green and blue light: three grids stacked, called **channels**. A grid of numbers with more than two dimensions is a **tensor**: height × width × 3.', duration: 11000 },
    { caption: 'A multilayer perceptron (MLP) needs one flat list of inputs. So we **flatten** the grid: row 1, then row 2, and so on, laid end to end.', duration: 9000 },
    {
      caption: 'The pixel to the right is still next door, but the pixel directly **below** is now 6 positions away. In a real 224-pixel-wide photo it would be 224 positions away.',
      checkpoint: {
        prompt: 'After flattening a 6-wide image row by row, how far apart are two pixels that were directly above each other?',
        options: ['1 position', '6 positions, a whole row', 'They stay next to each other'],
        answer: 1,
        explanation: 'Flattening lays the rows end to end, so the pixel below comes one full row later: 6 positions in a 6-wide image.',
      },
      duration: 10500,
    },
    { caption: 'An MLP connects every input to every neuron with its own weight. It has **no idea which inputs are neighbours**, yet edges and shapes are made of touching pixels.', duration: 9500 },
    { caption: 'Move the same face one pixel to the right and many inputs change. To the MLP it is a new input, so it must learn the face again at **every position** it could appear.', duration: 10000 },
    { caption: 'And it is huge: a 224 × 224 colour photo has 150,528 numbers. One hidden layer of 1,000 neurons already needs about **150 million weights**: slow, and easy to overfit.', duration: 10000 },
    { caption: 'Interview answer: an image is a height × width × channels tensor of pixel values. Flattening it for an MLP loses which pixels are neighbours, needs millions of weights and relearns each pattern at every position. Convolution fixes this with small shared filters.', duration: 11000 },
  ],
  Scene,
});

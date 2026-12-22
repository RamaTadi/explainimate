'use client';
import { Arrow, Box, Counter, Dim, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pixels info · noise level / step counter warning · the denoiser network accent
 *   the error (loss) danger · the generated result success
 * A 7 × 7 pixel picture stands in for an image. Brightness = mix of picture and noise,
 * (1 − n) · picture + n · noise, with uniform noise from a fixed seed: illustrative only.
 */

const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const HOUSE = ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.X...X.', '.XX.XX.', '.XX.XX.'];
const TREE = ['...X...', '..XXX..', '.XXXXX.', '..XXX..', '.XXXXX.', 'XXXXXXX', '...X...'];
const toPx = (rows: readonly string[]) => rows.join('').split('').map((ch) => (ch === 'X' ? 1 : 0));

function noiseFrom(seed: number) {
  let x = seed;
  return Array.from({ length: 49 }, () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x / 2147483648;
  });
}
const NOISE_A = noiseFrom(7);
const NOISE_B = noiseFrom(42);

function Pixels({ img, noise, level, cx, cy, px }: { img: readonly number[]; noise: readonly number[]; level: number; cx: number; cy: number; px: number }) {
  const step = px + 3;
  return (
    <>
      {img.map((v, i) => {
        const b = Math.min(1, Math.max(0, (1 - level) * v + level * noise[i]!));
        return <Box key={i} x={cx + ((i % 7) - 3) * step} y={cy + (Math.floor(i / 7) - 3) * step} w={px} h={px} radius={3} tone="info" fill="solid" strokeWidth="hair" opacity={0.08 + 0.92 * b} />;
      })}
    </>
  );
}

const HEART_PX = toPx(HEART);
const HOUSE_PX = toPx(HOUSE);
const TREE_PX = toPx(TREE);
const LEVELS: Record<number, readonly number[]> = { 0: [0], 1: [0, 0.25, 0.5, 0.75, 1], 2: [0.5], 3: [1], 4: [1, 0.75, 0.5, 0.25, 0] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const main = s <= 4;
  const levels = LEVELS[Math.min(s, 4)] ?? [0];

  return (
    <>
      <SceneTitle sub="start from static, remove a little noise at a time">Diffusion models</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the main picture, driven by one swept noise level */}
        <Sweep values={levels} duration={s === 1 || s === 4 ? 4.5 : 0.6} delay={0.4} show={main}>
          {(n) => (
            <>
              <Pixels img={s >= 3 ? HOUSE_PX : HEART_PX} noise={s >= 3 ? NOISE_B : NOISE_A} level={n} cx={250} cy={440} px={38} />
              <Counter x={250} y={640} value={n * 100} format={(v) => `noise ${Math.round(v)}%`} size="sm" tone="warning" />
            </>
          )}
        </Sweep>
        <Label x={250} y={240} size="sm" tone="muted" show={s === 0 || s === 1}>a training image</Label>
        <Label x={250} y={240} size="sm" tone="success" show={s === 3 || s === 4}>{s === 3 ? 'pure random noise' : 'a new image appears'}</Label>

        {/* step 0-1 notes */}
        <Label x={720} y={380} size="sm" wrap={440} show={s === 0}>goal: make a brand-new image from nothing but random noise</Label>
        <Place show={s === 1}>
          <Label x={720} y={360} size="sm" weight={650}>forward process</Label>
          <Label x={720} y={430} size="sm" tone="muted" wrap={420} delay={0.3}>mix in more noise, step by step, until only static is left</Label>
          <Label x={720} y={530} size="sm" tone="warning" wrap={420} delay={0.8}>a fixed recipe: nothing is learned here</Label>
        </Place>

        {/* step 2: training the denoiser */}
        <Place show={s === 2}>
          <Arrow from={[410, 440]} to={[480, 440]} tone="faint" />
          <Box x={590} y={440} w={200} h={110} tone="accent" fill="soft" label="denoiser" sub="+ the noise level" labelSize="sm" />
          <Arrow from={[692, 440]} to={[760, 440]} tone="faint" delay={0.4} />
          <Box x={860} y={390} w={190} h={64} tone="accent" fill="surface" label="predicted noise" labelSize="sm" delay={0.6} />
          <Box x={860} y={490} w={190} h={64} tone="warning" fill="surface" label="actual noise" labelSize="sm" delay={0.9} />
          <Label x={860} y={580} size="sm" tone="danger" delay={1.4}>difference = loss</Label>
          <Label x={620} y={670} size="sm" tone="muted" wrap={640} delay={1.9}>millions of images, every noise level: weights nudged to shrink the loss</Label>
        </Place>

        {/* steps 3-4: generation */}
        <Place show={s === 3 || s === 4}>
          <Box x={720} y={420} w={300} h={110} tone="accent" fill="soft" label="denoiser" sub="what noise is in this?" labelSize="sm" />
          <Arrow from={[568, 420]} to={[410, 420]} tone="accent" show={s === 4} />
          <Label x={490} y={385} size="xs" tone="accent" show={s === 4}>remove a little</Label>
          <Label x={720} y={560} size="sm" tone="warning" show={s === 4}>repeat for tens of steps</Label>
        </Place>

        {/* step 5: different noise, different image */}
        <Place show={s === 5}>
          <Label x={260} y={230} size="sm" tone="warning">noise A</Label>
          <Pixels img={TREE_PX} noise={NOISE_A} level={1} cx={260} cy={350} px={22} />
          <Label x={740} y={230} size="sm" tone="warning" delay={0.3}>noise B</Label>
          <Pixels img={HOUSE_PX} noise={NOISE_B} level={1} cx={740} cy={350} px={22} />
          <Arrow from={[260, 450]} to={[260, 500]} tone="faint" delay={0.6} />
          <Arrow from={[740, 450]} to={[740, 500]} tone="faint" delay={0.6} />
          <Place delay={1}>
            <Pixels img={TREE_PX} noise={NOISE_A} level={0} cx={260} cy={600} px={22} />
            <Pixels img={HOUSE_PX} noise={NOISE_B} level={0} cx={740} cy={600} px={22} />
          </Place>
          <Label x={500} y={600} size="sm" tone="success" wrap={260} delay={1.4}>different start, different image</Label>
        </Place>

        {/* step 6: why many small steps */}
        <Place show={s === 6}>
          <Box x={270} y={420} w={400} h={200} tone="danger" fill="soft" />
          <Label x={270} y={370} size="sm" weight={650} tone="danger">all at once</Label>
          <Label x={270} y={440} size="sm" wrap={340}>paint a whole image from static in one go: very hard</Label>
          <Box x={730} y={420} w={400} h={200} tone="success" fill="soft" delay={0.4} />
          <Label x={730} y={370} size="sm" weight={650} tone="success" delay={0.4}>many small steps</Label>
          <Label x={730} y={440} size="sm" wrap={340} delay={0.4}>each removes a little noise: an easy job</Label>
          <Label x={500} y={600} size="sm" tone="muted" delay={1}>easy steps → high quality, variety, stable training</Label>
        </Place>

        {/* step 7: the cost */}
        <Place show={s === 7}>
          {Array.from({ length: 10 }, (_, i) => (
            <Box key={i} x={150 + i * 78} y={400} w={64} h={64} tone="accent" fill="soft" label={`${i + 1}`} labelSize="sm" delay={i * 0.12} />
          ))}
          <Label x={500} y={330} size="sm" weight={650}>one network pass per step, per image</Label>
          <Label x={500} y={510} size="sm" tone="danger" delay={1.4}>tens of passes: slower than one-pass generators</Label>
          <Label x={500} y={590} size="sm" tone="success" wrap={820} delay={2}>speed-ups: work on a small compressed version of the image; fewer, smarter steps</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={270} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>Diffusion: noise in, image out</Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="accent">training: predict the noise added to real images</Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="success">generation: start from noise, remove it step by step</Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="danger">many steps: quality and variety, but slow</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From noise to image',
  steps: [
    { caption: 'A generative image model has to make a brand-new picture. A **diffusion model** does it in a surprising way: it starts from pure random noise and cleans it up. First, how it learns.', duration: 10000 },
    { caption: 'Take a training image and mix in a little noise, then more, then more, until only static is left. This **forward process** is a fixed recipe; nothing is learned here.', duration: 11000 },
    { caption: 'Now the learning. A network, the **denoiser**, sees a noisy image and its noise level, and must **predict the noise** that was added. The gap from the real noise is the loss, and the weights are nudged to shrink it.', duration: 13000 },
    {
      caption: 'To generate, draw fresh **pure random noise**. No image is hidden in it yet; the denoiser will look at it and guess what noise is there.',
      checkpoint: {
        prompt: 'The trained model is asked to make a new image. Where does it start?',
        options: ['From a training image', 'From pure random noise', 'From a blank white canvas'],
        answer: 1,
        explanation: 'Generation starts from random noise and runs the forward process backwards, removing predicted noise step by step.',
      },
      duration: 10500,
    },
    { caption: 'Each step: predict the noise, subtract part of it, repeat. The static gets a little cleaner every time, and after tens of steps an image appears that was never in the training data.', duration: 13000 },
    { caption: 'Start from different noise and you get a different image. That is where the variety comes from. A text prompt can steer every step too, which is how text-to-image works.', duration: 11000 },
    { caption: 'Why so many steps? Painting a whole image from static in one go is very hard. Removing a little noise from a nearly clean image is easy. Many easy steps give high quality and stable training.', duration: 11500 },
    { caption: 'The price: one pass through the network for every step of every image, often tens of passes. Practical systems work on a small compressed version of the image and use fewer, smarter steps.', duration: 11500 },
    { caption: 'Interview answer: a diffusion model learns to predict the noise added to training images. To generate, it starts from random noise and removes predicted noise step by step until an image appears. Many small steps give quality and variety but make it slow.', duration: 12500 },
  ],
  Scene,
});

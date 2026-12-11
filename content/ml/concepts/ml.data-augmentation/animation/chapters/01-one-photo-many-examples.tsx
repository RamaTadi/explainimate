'use client';
import { Arrow, Box, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the original photo ink-framed, cat pixels info · augmented copies info (colour shift: success)
 *   label tags muted · unsafe augmentation danger
 * Colour says WHO; brightness says WHERE TO LOOK.
 * The "photo" is a 7 × 6 pixel cat with its tail on the right, drawn with Box cells.
 */

const CAT = ['1000100', '1111100', '1212100', '1111101', '0111001', '1111111'];

function Pixels({ x, y, p, flip = false, crop = false, rot = 0, body = 'info', delay = 0, show = true }: { x: number; y: number; p: number; flip?: boolean; crop?: boolean; rot?: number; body?: Tone; delay?: number; show?: boolean }) {
  const rows = crop ? CAT.slice(0, 4) : CAT;
  const cols = crop ? 5 : 7;
  const q = crop ? (p * 7) / 5 : p;
  const a = (rot * Math.PI) / 180;
  const cells: { k: string; cx: number; cy: number; tone: Tone }[] = [];
  rows.forEach((row, r) =>
    row
      .slice(0, cols)
      .split('')
      .forEach((ch, col) => {
        if (ch === '0') return;
        const cc = flip ? cols - 1 - col : col;
        const dx = (cc - (cols - 1) / 2) * q;
        const dy = (r - (rows.length - 1) / 2) * q;
        cells.push({ k: `${r}-${col}`, cx: x + dx * Math.cos(a) - dy * Math.sin(a), cy: y + dx * Math.sin(a) + dy * Math.cos(a), tone: ch === '2' ? 'accent' : body });
      }),
  );
  return (
    <Place delay={delay} show={show}>
      <Box x={x} y={y} w={p * 7 + 30} h={p * 7 + 30} radius={8} tone="faint" fill="none" />
      {cells.map((c) => (
        <Box key={c.k} x={c.cx} y={c.cy} w={q - 2} h={q - 2} radius={2} tone={c.tone} fill="solid" strokeWidth="hair" />
      ))}
    </Place>
  );
}

// the four augmented copies: grid position, transform, tag
const COPIES = [
  { at: [560, 285], tag: 'flipped', flip: true },
  { at: [800, 285], tag: 'cropped', crop: true },
  { at: [560, 530], tag: 'rotated 15°', rot: 15 },
  { at: [800, 530], tag: 'colour-shifted', body: 'success' as Tone },
] as const;
const SRC: [number, number] = [210, 400];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const digits = s === 6;
  return (
    <>
      <SceneTitle sub="small changes that keep the label true">Data augmentation</SceneTitle>

      <Place show={!digits}>
        <Pixels x={SRC[0]} y={SRC[1]} p={26} />
        <Label x={SRC[0]} y={555} size="sm" tone="muted">
          label: cat
        </Label>
        <Label x={SRC[0]} y={235} size="sm" tone="ink" weight={650}>
          one real photo
        </Label>
        <Label x={SRC[0]} y={630} size="xs" tone="faint" wrap={300} show={s === 0}>
          every cat photo here has its tail on the right
        </Label>

        {COPIES.map((cp, i) => (
          <Place key={cp.tag} show={s >= i + 1}>
            <Pixels x={cp.at[0]} y={cp.at[1]} p={14} flip={'flip' in cp} crop={'crop' in cp} rot={'rot' in cp ? cp.rot : 0} body={'body' in cp ? cp.body : 'info'} delay={0.5} />
            <Label x={cp.at[0]} y={cp.at[1] + 95} size="xs" tone={s === i + 1 ? 'accent' : 'muted'} delay={0.5}>
              {`${cp.tag} · cat`}
            </Label>
          </Place>
        ))}
        <Arrow from={[SRC[0] + 130, SRC[1]]} to={[420, SRC[1]]} tone="accent" label="augment" labelSize="xs" show={s >= 1} />
        <Swimlane x={430} y={150} w={520} h={550} tone="info" active={s === 5} dim={s < 5} show={s >= 5} />
        <Label x={690} y={185} size="sm" tone="info" weight={650} show={s >= 5}>
          4 new examples, all labelled cat
        </Label>
        <Label x={690} y={675} size="xs" tone="info" show={s >= 5} delay={0.4}>
          a fresh random set every epoch
        </Label>
        <Label x={SRC[0]} y={640} size="sm" tone="ink" wrap={320} show={s >= 7}>
          training data only: test data stays untouched
        </Label>
      </Place>

      {/* unsafe augmentation */}
      <Place show={digits}>
        <Box x={260} y={380} w={180} h={200} label="6" labelSize="hero" tone="ink" fill="surface" mono />
        <Label x={260} y={515} size="sm" tone="muted">
          label: 6
        </Label>
        <Arrow from={[370, 380]} to={[620, 380]} tone="danger" label="rotate 180°" labelSize="sm" />
        <Box x={730} y={380} w={180} h={200} label="9" labelSize="hero" tone="danger" fill="soft" mono glow glowTone="danger" delay={0.6} />
        <Label x={730} y={515} size="sm" tone="danger" delay={0.6}>
          label still says 6
        </Label>
        <Label x={500} y={620} size="sm" tone="ink" wrap={700} delay={1}>
          ask: would a human still give the same label?
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One photo, many examples',
  steps: [
    { caption: 'One labelled photo: **cat**. With few photos, a model can **overfit**, memorizing accidents of the data. If every cat photo had its tail on the right, it may learn “tail on the right” instead of “cat”.', duration: 10500 },
    { caption: '**Flip** it left to right: the tail is now on the left. It is still a cat, so it keeps the label **cat**. One new training example, for free.', duration: 8500 },
    { caption: '**Crop** a random part and resize it: only the head is visible. Still a cat.', duration: 6500 },
    { caption: '**Rotate** it by a few degrees, as if the camera were tilted. Still a cat.', duration: 6500 },
    { caption: '**Shift the colours** or brightness, as under different lighting. Still a cat.', duration: 6500 },
    { caption: 'One photo became four new examples, and in training a **fresh random version** is made every epoch. The only thing that stays the same across all of them is the cat itself, so that is what the model learns.', duration: 11000 },
    {
      caption: 'But only **label-preserving** changes are safe. Rotate a handwritten **6** by 180° and it becomes a **9**, while the label still says 6: you have taught the model something false. Ask: would a human still give the same label?',
      checkpoint: {
        prompt: 'You train a handwritten-digit classifier. Which augmentation is unsafe?',
        options: ['Rotating by about 10°', 'Rotating by 180°', 'Making it slightly brighter'],
        answer: 1,
        explanation: 'A 180° rotation turns a 6 into a 9 (and a 9 into a 6), so the image no longer matches its label. Small rotations and brightness changes keep the digit the same.',
      },
      duration: 12000,
    },
    { caption: 'Interview answer: augmentation makes new training examples with random, label-preserving changes such as flips, crops, small rotations and colour shifts, so the model learns the object instead of memorizing pixels. Apply it to training data only; validation and test stay untouched.', duration: 12000 },
  ],
  Scene,
});

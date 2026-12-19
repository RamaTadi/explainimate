'use client';
import { Arrow, Box, Dim, Label, Matrix, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   encoder (reads everything, no mask) info · decoder (writes, causal mask) accent
 *   cross-attention (decoder looking at the encoder) warning · model output success
 * Each lane: a small diagram, a 4 × 4 "who can see whom" grid (rows look, columns are looked at), a use line.
 */

const LANE_W = 300;
const LANES = [
  { id: 'enc', x: 30, title: 'encoder-only', sub: 'BERT-style', tone: 'info' as const },
  { id: 'dec', x: 350, title: 'decoder-only', sub: 'GPT-style', tone: 'accent' as const },
  { id: 'ed', x: 670, title: 'encoder-decoder', sub: 'T5-style', tone: 'warning' as const },
];
const cx = (i: number) => LANES[i]!.x + LANE_W / 2;
const empty = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => ''));
const full = (tone: 'info') => empty.flatMap((row, r) => row.map((_, c) => ({ r, c, tone })));
const tri = (tone: 'accent') => empty.flatMap((row, r) => row.map((_, c) => ({ r, c, tone }))).filter((h) => h.c <= h.r);
const GRID_CELL = 30;
const GRID_Y = 470;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const on = [s >= 1, s >= 2, s >= 3];
  const focus = s === 1 ? 0 : s === 2 ? 1 : s === 3 ? 2 : -1;
  const dim = (i: number) => (focus !== -1 && focus !== i) || (s === 5 && i !== 1);

  return (
    <>
      <SceneTitle sub="same transformer blocks, three wirings">Encoder, decoder, or both</SceneTitle>

      {LANES.map((l, i) => (
        <Swimlane key={l.id} x={l.x} y={140} w={LANE_W} h={545} title={l.title} sub={on[i] ? l.sub : '?'} tone={l.tone} active={focus === i} dim={dim(i)} show={s <= 5} />
      ))}

      {/* ---- encoder-only ---- */}
      <Place show={on[0] && s <= 5}>
        <Dim when={dim(0)}>
        <Label x={cx(0)} y={410} size="sm" mono>The [?] sat</Label>
        <Box x={cx(0)} y={330} w={200} h={56} label="encoder" labelSize="sm" tone="info" fill="soft" />
        <Arrow from={[cx(0), 392]} to={[cx(0), 360]} tone="faint" width="hair" />
        <Arrow from={[cx(0), 300]} to={[cx(0), 268]} tone="faint" width="hair" />
        <Box x={cx(0)} y={245} w={200} h={42} label="[?] = cat" labelSize="sm" mono tone="success" fill="soft" delay={0.8} />
        <Matrix data={empty} x={cx(0) - 2 * GRID_CELL} y={GRID_Y} cell={GRID_CELL} highlight={full('info')} brackets={false} delay={0.4} />
        <Label x={cx(0)} y={GRID_Y + 150} size="xs" tone="muted">sees every token, both ways</Label>
        <Label x={cx(0)} y={655} size="sm" tone="info">understand, embed</Label>
        </Dim>
      </Place>

      {/* ---- decoder-only ---- */}
      <Place show={on[1] && s <= 5}>
        <Dim when={dim(1)}>
        <Label x={cx(1)} y={410} size="sm" mono>The cat sat</Label>
        <Box x={cx(1)} y={330} w={200} h={56} label="decoder" labelSize="sm" tone="accent" fill="soft" />
        <Arrow from={[cx(1), 392]} to={[cx(1), 360]} tone="faint" width="hair" />
        <Arrow from={[cx(1), 300]} to={[cx(1), 268]} tone="faint" width="hair" />
        <Box x={cx(1)} y={245} w={200} h={42} label="next: on" labelSize="sm" mono tone="success" fill="soft" delay={0.8} />
        <Matrix data={empty} x={cx(1) - 2 * GRID_CELL} y={GRID_Y} cell={GRID_CELL} highlight={tri('accent')} brackets={false} delay={0.4} />
        <Label x={cx(1)} y={GRID_Y + 150} size="xs" tone="muted">sees only earlier tokens</Label>
        <Label x={cx(1)} y={655} size="sm" tone="accent">generate: chat, code</Label>
        </Dim>
      </Place>

      {/* ---- encoder-decoder ---- */}
      <Place show={on[2] && s <= 5}>
        <Dim when={dim(2)}>
        <Label x={cx(2) - 72} y={410} size="xs" mono>le chat</Label>
        <Label x={cx(2) + 72} y={410} size="xs" mono>the</Label>
        <Box x={cx(2) - 72} y={330} w={124} h={56} label="encoder" labelSize="xs" tone="info" fill="soft" />
        <Box x={cx(2) + 72} y={330} w={124} h={56} label="decoder" labelSize="xs" tone="accent" fill="soft" />
        <Arrow from={[cx(2) - 72, 392]} to={[cx(2) - 72, 360]} tone="faint" width="hair" />
        <Arrow from={[cx(2) + 72, 392]} to={[cx(2) + 72, 360]} tone="faint" width="hair" />
        <Arrow from={[cx(2) - 8, 330]} to={[cx(2) + 8, 330]} tone="warning" width="base" delay={0.6} />
        <Arrow from={[cx(2) + 72, 300]} to={[cx(2) + 72, 268]} tone="faint" width="hair" />
        <Box x={cx(2) + 72} y={245} w={124} h={42} label="cat" labelSize="sm" mono tone="success" fill="soft" delay={1.6} />
        <Label x={cx(2)} y={GRID_Y} size="xs" tone="warning" weight={650}>cross-attention</Label>
        <Label x={cx(2)} y={GRID_Y + 60} size="xs" tone="muted" wrap={260}>encoder: sees all of the source</Label>
        <Label x={cx(2)} y={GRID_Y + 110} size="xs" tone="muted" wrap={260}>decoder: earlier output + the whole source</Label>
        <Label x={cx(2)} y={655} size="sm" tone="warning">translate, summarise</Label>
        </Dim>
      </Place>
      {s === 3 && <Travel key="xattn" path={[[cx(2) - 72, 290], [cx(2) + 72, 290]]} label="source" tone="warning" size="xs" duration={1.2} delay={0.6} absorb />}

      {/* step 5: everything as continuation */}
      <Place show={s === 5} delay={0.6}>
        <Box x={500} y={724} w={900} h={44} label="Translate to English: le chat noir →  the black cat" labelSize="xs" mono tone="accent" fill="soft" />
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Three wirings of the same blocks</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="info">encoder-only: sees all, both ways → understand, embed</Label>
        <Label x={100} y={430} anchor="start" size="sm" tone="accent">decoder-only: causal mask → generate; chat LLMs</Label>
        <Label x={100} y={480} anchor="start" size="sm" tone="warning">encoder-decoder: read all, then write with cross-attention</Label>
        <Label x={100} y={530} anchor="start" size="sm" tone="muted">choose by task: understand, continue, or map text → text</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to wire the same blocks',
  steps: [
    { caption: 'Every transformer is made of the same blocks: attention plus feed-forward. What differs is the **wiring**: what each token is allowed to see, and whether the model writes new text. There are three common designs.', duration: 11000 },
    { caption: '**Encoder-only** (BERT-style) has no causal mask: every token sees every other token, before and after. It outputs a rich vector per token. It learns by filling in hidden words, and is used to **understand** text: classify it, or embed it for search.', duration: 13500 },
    { caption: '**Decoder-only** (GPT-style) uses a causal mask: each token sees only itself and earlier tokens. It predicts the next token and repeats, so it **generates**. Almost every chat LLM (large language model) is built this way.', duration: 13000 },
    {
      caption: '**Encoder-decoder** (T5-style, like the original transformer) uses both. The encoder reads the whole source with no mask. The decoder writes the output with a causal mask and, through **cross-attention**, looks at the encoder\'s vectors at every step.',
      checkpoint: {
        prompt: 'You must translate "le chat noir" into English, reading the whole French sentence before writing. Which wiring was designed for this?',
        options: ['Encoder-only', 'Decoder-only', 'Encoder-decoder'],
        answer: 2,
        explanation: 'An encoder reads the full source in both directions; a decoder writes the translation and looks back at the source through cross-attention.',
      },
      duration: 14000,
    },
    { caption: 'So the choice follows the task. Need a label or an embedding for a whole text? Encoder-only. Need open-ended text? Decoder-only. Need to turn one text into another, such as translating or summarising? Encoder-decoder fits naturally.', duration: 12500 },
    { caption: 'Why do chat models use decoder-only? Any task can be written as **continuing a text**, including translation. One simple stack, trained on next-token prediction, scales well and handles everything. Encoders are still widely used for embeddings and classification.', duration: 13000 },
    { caption: 'Interview answer: all three use transformer blocks. Encoder-only sees the whole input both ways and suits understanding and embeddings. Decoder-only uses a causal mask and generates, which is why chat LLMs use it. Encoder-decoder reads with an encoder and writes with a decoder that uses cross-attention.', duration: 13000 },
  ],
  Scene,
});

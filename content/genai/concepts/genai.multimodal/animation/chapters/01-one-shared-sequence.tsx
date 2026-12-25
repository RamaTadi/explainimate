'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   image info · audio warning · text ink · the language model accent · the answer success
 * Vector counts and positions in the shared space are illustrative.
 */

interface Input { id: string; label: string; sub: string; enc: string; tone: Tone; y: number; cells: readonly string[] }
const INPUTS: readonly Input[] = [
  { id: 'img', label: 'photo', sub: 'pasta dish', enc: 'image encoder', tone: 'info', y: 260, cells: ['v', 'v', 'v', 'v'] },
  { id: 'aud', label: 'voice clip', sub: 'sound wave', enc: 'audio encoder', tone: 'warning', y: 410, cells: ['v', 'v', 'v'] },
  { id: 'txt', label: 'text', sub: '“Is this vegetarian?”', enc: 'token embedding', tone: 'ink', y: 560, cells: ['Is', 'this', 'veg', '?'] },
];

// the combined sequence: image vectors, then the question's tokens
const SEQ = ['img', 'img', 'img', 'img', 'Is', 'this', 'veg', '?'];
const SEQ_TONE: Record<number, Tone> = { 0: 'info', 1: 'info', 2: 'info', 3: 'info' };

const POINTS: readonly { t: string; x: number; y: number; tone: Tone; at: number }[] = [
  { t: 'photo: dog', x: 330, y: 330, tone: 'info', at: 0 },
  { t: '“a dog”', x: 400, y: 380, tone: 'ink', at: 0.6 },
  { t: 'photo: cat', x: 300, y: 560, tone: 'info', at: 1 },
  { t: '“a cat”', x: 380, y: 610, tone: 'ink', at: 1.2 },
  { t: 'photo: car', x: 640, y: 470, tone: 'info', at: 1.4 },
  { t: '“a car”', x: 700, y: 520, tone: 'ink', at: 1.6 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const front = s <= 2;
  const space = s === 3;
  const seq = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="every kind of data becomes vectors in one space">Multimodal models</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* inputs, encoders, vectors */}
        {INPUTS.map((inp, i) => (
          <Fragment key={inp.id}>
            <Box x={140} y={inp.y} w={210} h={84} label={inp.label} sub={inp.sub} labelSize="sm" tone={inp.tone} fill="soft" show={front} delay={i * 0.2} />
            <Box x={430} y={inp.y} w={220} h={64} label={inp.enc} labelSize="sm" tone={inp.tone} fill="surface" glow={s === 2} glowTone={inp.tone} show={front && s >= 1} delay={s === 1 ? 0.6 + i * 0.2 : 0} />
            <Arrow from={[248, inp.y]} to={[316, inp.y]} tone="faint" show={front && s >= 1} delay={0.4} />
            {s === 2 && <Travel key={`t-${inp.id}`} path={[[548, inp.y], [600, inp.y]]} tone={inp.tone} label="" w={18} h={18} duration={0.6} delay={0.3 + i * 0.3} absorb />}
            <Cells values={inp.cells} x={600} y={inp.y} cell={74} indices={false} mono highlight={Object.fromEntries(inp.cells.map((_, k) => [k, inp.tone]))} show={s === 2} delay={0.9 + i * 0.3} stagger={0.08} />
          </Fragment>
        ))}
        <Label x={720} y={200} size="sm" tone="muted" wrap={500} show={s === 1}>an LLM only reads token vectors</Label>
        <Label x={780} y={660} size="sm" tone="muted" wrap={400} show={s === 2} delay={2}>same size as a text token’s vector</Label>

        {/* step 3: the shared space */}
        <Place show={space}>
          <Box x={500} y={470} w={760} h={420} tone="faint" fill="none" dashed />
          <Label x={140} y={285} anchor="start" size="xs" tone="faint">shared embedding space (2D sketch)</Label>
        </Place>
        {POINTS.map((p) => (
          <Fragment key={p.t}>
            <Box x={p.x} y={p.y} w={22} h={22} radius={11} tone={p.tone} fill="solid" show={space} delay={0.4 + p.at} />
            <Label x={p.x + 22} y={p.y} anchor="start" size="sm" tone={p.tone === 'ink' ? 'ink' : 'info'} show={space} delay={0.4 + p.at}>{p.t}</Label>
          </Fragment>
        ))}

        {/* steps 4-5: one sequence into the LLM */}
        <Cells values={SEQ} x={60} y={420} cell={74} indices={false} mono highlight={SEQ_TONE} show={seq} stagger={0.08} />
        <Label x={190} y={360} size="sm" tone="info" show={seq}>image vectors</Label>
        <Label x={460} y={360} size="sm" show={seq}>question tokens</Label>
        <Box x={860} y={420} w={180} h={110} label="LLM" labelSize="md" tone="accent" fill="soft" glow={s === 5} show={seq} delay={0.4} />
        <Arrow from={[690, 420]} to={[766, 420]} tone="faint" show={seq} delay={0.5} />
        <Arrow from={[577, 468]} to={[217, 468]} bend={-0.3} tone="accent" show={s === 5} label="attention" labelSize="xs" labelOffset={-22} />
        {s === 5 && <Travel key="ans" path={[[860, 480], [860, 560], [500, 610]]} tone="success" label="answer" w={96} duration={1.2} delay={1} absorb />}
        <Box x={500} y={640} w={820} h={64} label="Yes: tomato, basil and cheese; no meat visible." labelSize="sm" tone="success" fill="soft" show={s === 5} delay={2.2} />

        {/* step 6: voice assistants */}
        <Place show={s === 6}>
          <Label x={60} y={250} anchor="start" size="sm" weight={650}>Voice assistant, two ways</Label>
          <Box x={170} y={340} w={200} h={64} label="speech → text" labelSize="sm" tone="warning" fill="soft" />
          <Box x={450} y={340} w={160} h={64} label="LLM" labelSize="sm" tone="accent" fill="soft" />
          <Box x={730} y={340} w={200} h={64} label="text → speech" labelSize="sm" tone="warning" fill="soft" />
          <Arrow from={[272, 340]} to={[368, 340]} tone="faint" />
          <Arrow from={[532, 340]} to={[628, 340]} tone="faint" />
          <Label x={500} y={420} size="sm" tone="muted">a pipeline of three models</Label>
          <Box x={170} y={530} w={200} h={64} label="audio in" labelSize="sm" tone="warning" fill="soft" delay={0.8} />
          <Box x={500} y={530} w={300} h={64} label="multimodal LLM" labelSize="sm" tone="accent" fill="soft" delay={0.8} />
          <Box x={830} y={530} w={200} h={64} label="audio out" labelSize="sm" tone="warning" fill="soft" delay={0.8} />
          <Arrow from={[272, 530]} to={[348, 530]} tone="faint" delay={0.8} />
          <Arrow from={[652, 530]} to={[728, 530]} tone="faint" delay={0.8} />
          <Label x={500} y={610} size="sm" tone="muted" delay={1}>one model hears tone of voice and replies faster</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={260} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>Multimodal: several kinds of data, one model</Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">one encoder per modality → vectors</Label>
        <Label x={100} y={445} anchor="start" size="sm" tone="info">same space as text: dog photo near “a dog”</Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="accent">one sequence; attention mixes them</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One shared sequence',
  steps: [
    { caption: 'A **multimodal model** handles more than one kind of data, called a **modality**: a photo, a voice clip, a typed question. Here someone sends a photo of pasta and asks “Is this vegetarian?”.', duration: 11000 },
    { caption: 'The catch: a language model only reads a sequence of token vectors. Pixels and sound waves don’t fit. So each modality gets its own **encoder**, a network that turns its input into vectors.', duration: 11000 },
    { caption: 'Out come a few vectors per input. A small extra layer makes the image and audio vectors the **same size** as a text token’s vector, so the model can read them like tokens.', duration: 10500 },
    {
      caption: 'The encoders are trained on millions of matched pairs, such as photos with captions, pulling matches together. So all modalities share **one space**: a dog photo lands next to the words “a dog”.',
      checkpoint: {
        prompt: 'The encoders learned from photos paired with captions. Where will a photo of a dog land?',
        options: ['Next to the text “a dog”', 'Far from all text, in an image-only area', 'At a random spot'],
        answer: 0,
        explanation: 'Training pulls each photo toward its caption, so images and text that mean the same thing end up close together in one shared space.',
      },
      duration: 12000,
    },
    { caption: 'Now the model reads **one sequence**: the image vectors first, then the question’s tokens, exactly as if they were all text.', duration: 9000 },
    { caption: 'Attention lets the word “veg” look back at the image vectors. The model sees tomato and basil, no meat, and answers in text.', duration: 10000 },
    { caption: 'A voice assistant works one of two ways: a pipeline of speech-to-text, an LLM and text-to-speech, or one multimodal model that hears the audio directly, keeping tone of voice and cutting delay.', duration: 12000 },
    { caption: 'Interview answer: a multimodal model takes several kinds of data. Each has an encoder that turns it into vectors in the same space as text tokens, and the LLM reads them as one sequence and answers using all of them together.', duration: 11500 },
  ],
  Scene,
});

'use client';
import { Fragment } from 'react';
import { Arrow, Box, Brace, Dim, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   cell state (the memory conveyor) success · forget gate danger · input gate + new info warning
 *   output gate / hidden state info · the word being read accent
 * Gate values in the example are illustrative.
 */

const WORDS = ['The', 'cat', 'which', 'chased', 'the', 'mice', 'all', 'day', 'was'];
const wordX = (i: number) => 120 + i * 95;

const BELT_Y = 270;
const BUS_Y = 610;
const GATE_Y = 480;
const F_X = 340;
const I_X = 500;
const G_X = 625;
const O_X = 770;
const MUL_IN: readonly [number, number] = [562, 380];
const ADD_X = 562;
const OUT_X = 880;

interface Gate {
  id: 'f' | 'i' | 'g' | 'o';
  x: number;
  label: string;
  tone: Tone;
}
const GATES: readonly Gate[] = [
  { id: 'f', x: F_X, label: 'forget', tone: 'danger' },
  { id: 'i', x: I_X, label: 'input', tone: 'warning' },
  { id: 'g', x: G_X, label: 'new info', tone: 'warning' },
  { id: 'o', x: O_X, label: 'output', tone: 'info' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cell = c.during(1, 7);
  // which part of the cell this step is about
  const focus = c.pick<string>({ 0: '', 1: 'belt', 2: 'gates', 3: 'f', 4: 'ig', 5: 'o', 6: 'all', 7: 'belt' });
  const lit = (id: string) => focus === 'all' || focus === 'gates' || focus === id || (focus === 'ig' && (id === 'i' || id === 'g'));
  const wordOn = c.pick<number[]>({ 0: [], 3: [1], 6: [1, 8], 8: [] });

  return (
    <>
      <SceneTitle sub="a protected memory track, edited by gates that open and close">LSTM and GRU</SceneTitle>

      {/* recap: plain RNN forgets */}
      {s === 0 && (
        <>
          <Label x={500} y={250} size="md" wrap={800}>A plain RNN rewrites its whole hidden state at every step.</Label>
          <Label x={500} y={330} size="sm" tone="muted" wrap={800} delay={0.4}>
            Going back through time, the learning signal is multiplied again and again by small numbers.
          </Label>
          <Meter x={200} y={450} w={600} h={20} value={0.5 ** 20} tone="danger" label="signal left after 20 steps (illustrative)" valueLabel="0.000001" duration={1.6} delay={0.8} />
          <Label x={500} y={560} size="sm" tone="danger" delay={1.4}>so early words are forgotten</Label>
        </>
      )}

      {/* the sentence */}
      {c.during(1, 6) &&
        WORDS.map((w, i) => (
          <Box key={w + i} x={wordX(i)} y={160} w={92} h={44} label={w} labelSize="sm" tone={wordOn.includes(i) ? 'accent' : 'faint'} fill={wordOn.includes(i) ? 'soft' : 'none'} strokeWidth="hair" delay={i * 0.03} />
        ))}
      <Brace x1={wordX(1)} x2={wordX(8)} y={190} tone="success" label="kept for 7 steps" show={s === 6} delay={2.4} />

      {/* the LSTM cell */}
      <Dim when={!cell} to={0}>
        <Box x={595} y={430} w={690} h={380} radius={22} fill="none" dashed tone="faint" strokeWidth="hair" show={cell} />
        {/* conveyor: cell state */}
        <Dim when={!(focus === 'belt' || focus === 'f' || focus === 'ig' || focus === 'all')} to={0.35}>
          <Arrow from={[70, BELT_Y]} to={[950, BELT_Y]} tone="success" width="bold" show={cell} />
          <Label x={80} y={BELT_Y + 30} anchor="start" size="sm" weight={650} tone="success" show={cell}>cell state c</Label>
          <Box x={F_X} y={BELT_Y} w={48} h={48} radius={24} label="×" tone="danger" fill="surface" show={cell} />
          <Box x={ADD_X} y={BELT_Y} w={48} h={48} radius={24} label="+" tone="warning" fill="surface" show={cell} />
        </Dim>
        {/* input bus: previous output h and current word x */}
        <Dim when={!(focus === 'gates' || focus === 'all')} to={0.45}>
          <Arrow from={[70, BUS_Y]} to={[O_X, BUS_Y]} tone="muted" width="base" head="none" show={cell} />
          <Label x={80} y={BUS_Y + 30} anchor="start" size="xs" tone="muted" show={cell}>previous output h + current word x</Label>
          {GATES.map((g) => (
            <Arrow key={g.id} from={[g.x, BUS_Y]} to={[g.x, GATE_Y + 32]} tone="muted" width="hair" show={cell} />
          ))}
        </Dim>
        {/* gates */}
        {GATES.map((g) => (
          <Dim key={g.id} when={!lit(g.id)} to={0.3}>
            <Box x={g.x} y={GATE_Y} w={112} h={56} label={g.label} labelSize="sm" tone={g.tone} fill="soft" show={cell} glow={focus === g.id || (focus === 'ig' && g.id !== 'f' && g.id !== 'o')} />
          </Dim>
        ))}
        <Dim when={!lit('f')} to={0.3}>
          <Arrow from={[F_X, GATE_Y - 32]} to={[F_X, BELT_Y + 24]} tone="danger" width="base" show={cell} />
        </Dim>
        <Dim when={!lit('i')} to={0.3}>
          <Arrow from={[I_X, GATE_Y - 32]} to={MUL_IN} tone="warning" width="base" trim={[0, 22]} show={cell} />
          <Arrow from={[G_X, GATE_Y - 32]} to={MUL_IN} tone="warning" width="base" trim={[0, 22]} show={cell} />
          <Box x={MUL_IN[0]} y={MUL_IN[1]} w={40} h={40} radius={20} label="×" tone="warning" fill="surface" show={cell} />
          <Arrow from={[ADD_X, MUL_IN[1] - 20]} to={[ADD_X, BELT_Y + 24]} tone="warning" width="base" show={cell} />
        </Dim>
        <Dim when={!lit('o')} to={0.3}>
          <Arrow from={[OUT_X, BELT_Y]} to={[OUT_X, 400]} tone="success" width="base" trim={[0, 20]} show={cell} />
          <Arrow from={[O_X + 40, GATE_Y - 28]} to={[OUT_X, 420]} tone="info" width="base" trim={[0, 20]} show={cell} />
          <Box x={OUT_X} y={420} w={40} h={40} radius={20} label="×" tone="info" fill="surface" show={cell} />
          <Arrow from={[OUT_X, 440]} to={[OUT_X, 690]} tone="info" width="bold" show={cell} />
          <Label x={OUT_X - 12} y={700} anchor="end" size="xs" tone="info" show={cell}>new output h</Label>
        </Dim>
      </Dim>

      {/* step notes beside the cell */}
      <Label x={40} y={400} anchor="start" size="sm" tone="muted" wrap={200} show={s === 2}>each gate: a number from 0 (block) to 1 (let through)</Label>
      <Label x={40} y={400} anchor="start" size="sm" tone="danger" wrap={200} show={s === 3}>"cat": forget ≈ 1, keep the old memory</Label>
      <Label x={40} y={400} anchor="start" size="sm" tone="warning" wrap={200} show={s === 4}>write "subject is singular"</Label>
      <Label x={40} y={400} anchor="start" size="sm" tone="info" wrap={200} show={s === 5}>reveal only what this step needs</Label>

      {/* the memory riding the conveyor */}
      {s === 6 && (
        <>
          <Travel path={[[ADD_X, BELT_Y], [OUT_X, BELT_Y]]} label="singular" tone="success" duration={2.6} delay={0.4} glow />
          <Label x={40} y={400} anchor="start" size="sm" tone="success" wrap={200} delay={0.4}>forget ≈ 1 at every word, so it survives</Label>
          <Label x={OUT_X - 14} y={655} anchor="end" size="sm" weight={650} tone="info" delay={3}>→ "was", not "were"</Label>
        </>
      )}

      {/* why gradients survive */}
      {s === 7 && (
        <>
          <Label x={40} y={400} anchor="start" size="sm" tone="success" wrap={200}>backwards along the conveyor: only × forget gate and +</Label>
        </>
      )}
      <Meter x={560} y={170} w={380} h={18} value={0.95 ** 20} tone="success" label="LSTM, forget 0.95, 20 steps" valueLabel="0.36" duration={1.4} show={s === 7} delay={0.6} />
      <Meter x={60} y={170} w={380} h={18} value={0.5 ** 20} tone="danger" label="plain RNN, 20 steps" valueLabel="0.000001" duration={1.4} show={s === 7} delay={0.6} />

      {/* GRU */}
      {s === 8 && (
        <>
          {[
            { x: 270, title: 'LSTM', tone: 'success' as Tone, lines: 'separate memory c and output h\n3 gates: forget, input, output\nmore parameters' },
            { x: 730, title: 'GRU', tone: 'info' as Tone, lines: 'one state h, no separate memory\n2 gates: update, reset\nfewer parameters, faster' },
          ].map((b, i) => (
            <Fragment key={b.title}>
              <Box x={b.x} y={420} w={440} h={330} tone={b.tone} fill="soft" delay={i * 0.2} />
              <Label x={b.x} y={290} size="lg" weight={650} tone={b.tone} delay={i * 0.2}>{b.title}</Label>
              <Label x={b.x} y={430} size="sm" wrap={420} lineHeight={1.6} delay={i * 0.2}>{b.lines}</Label>
            </Fragment>
          ))}
          <Label x={500} y={650} size="sm" tone="muted" wrap={820} delay={0.6}>Accuracy is usually similar: try both.</Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(9)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(9)}>
        Gates edit a memory track by multiply-and-add
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(9)} delay={0.2}>
        With forget ≈ 1, information and gradients pass through many steps. GRU: same idea, two gates.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Gates around a memory conveyor',
  steps: [
    { caption: 'Recap: a plain RNN (recurrent neural network) rewrites its hidden state at every step. Going backwards through time, the learning signal is multiplied by small numbers again and again and fades, so early words are forgotten.', duration: 12000 },
    { caption: 'An **LSTM** (long short-term memory) adds a second track: the **cell state**, a memory conveyor that runs straight through every time step. Each step only edits it: multiply by something, then add something.', duration: 11000 },
    { caption: 'The edits are controlled by **gates**. A gate is a tiny layer that reads the previous output h and the current word x and outputs numbers between 0 (block) and 1 (let through), one per memory slot.', duration: 11500 },
    { caption: 'The **forget gate** multiplies the old memory: near 1 keeps it, near 0 erases it. Reading "cat", nothing needs erasing, so it stays close to 1.', duration: 9500 },
    { caption: 'The **input gate** and the **new info** branch decide what to write. "New info" proposes content, here "the subject is singular"; the input gate says how much of it to add onto the conveyor.', duration: 11000 },
    { caption: 'The **output gate** decides how much of the memory to reveal as this step\'s output h, which feeds the prediction and the next step. Memory can be stored without being shown.', duration: 10000 },
    { caption: '"singular" rides the conveyor past "which chased the mice all day" because the forget gate stays near 1 at every word. At "was", the output gate opens and the network predicts "was", not "were".', duration: 12500 },
    {
      caption: 'This is also why training works. Going backwards along the conveyor, the signal is only multiplied by forget gates and passed through additions. With forget gates near 1, it survives: 0.95 for 20 steps leaves 0.36, versus 0.000001 for a plain RNN.',
      checkpoint: {
        prompt: 'Why does the learning signal survive many steps along an LSTM\'s cell state, but fade in a plain RNN?',
        options: ['The LSTM uses a bigger learning rate', 'The cell state is edited by multiply-by-gate and add, so with forget gates near 1 the signal passes almost unchanged', 'The LSTM has no backpropagation'],
        answer: 1,
        explanation: 'The cell-state path has no repeated squashing; its per-step factor is the forget gate, which the network can keep close to 1, so gradients do not vanish.',
      },
      duration: 14500,
    },
    { caption: 'A **GRU** (gated recurrent unit) is a slimmer version: no separate memory track, and two gates instead of three. The **update gate** blends old state and new content; the **reset gate** decides how much of the past to use. Fewer parameters, often similar accuracy.', duration: 13000 },
    { caption: 'Interview answer: an LSTM adds a cell state edited by forget, input and output gates. Because the cell state is updated by multiplying by the forget gate and adding, information and gradients can flow across many steps. A GRU does the same with two gates.', duration: 12500 },
  ],
  Scene,
});

'use client';
import { Arrow, BarChart, Box, Dim, Label, Meter, NetNode, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   guards (your code) info · the model ink · messages in flight warning
 *   blocked / unsafe danger · allowed / safe success · the key idea accent
 * Moderation scores and the threshold are illustrative.
 */

const Y = 290;
const USER = 90;
const IN = 290;
const LLM = 500;
const OUT = 710;
const SCREEN = 905;

const SCORES = [
  { label: 'hate', value: 0.02 },
  { label: 'violence', value: 0.91 },
  { label: 'self-harm', value: 0.04 },
  { label: 'sexual', value: 0.01 },
];

const LAYERS = ['input guard', 'clear system prompt', 'output guard', 'log every block', 'human review for risky actions'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const guards = s >= 1;
  const inTone: Tone = s === 2 ? 'danger' : s === 3 ? 'success' : 'info';
  const outTone: Tone = s === 4 ? 'danger' : 'info';
  const flowDim = s >= 5;

  return (
    <>
      <SceneTitle sub="checks your code runs before and after the model">Guardrails</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the pipeline */}
        <Dim when={flowDim} to={0.25}>
          <NetNode kind="user" x={USER} y={Y} size={90} label="user" />
          <Box x={IN} y={Y} w={170} h={80} label="input guard" labelSize="sm" tone={inTone} fill="soft" glow={s === 1 || s === 2} glowTone={s === 2 ? 'danger' : 'info'} show={guards} />
          <Box x={LLM} y={Y} w={150} h={80} label="LLM" labelSize="sm" tone="ink" fill="surface" opacity={s === 2 ? 0.3 : 1} />
          <Box x={OUT} y={Y} w={170} h={80} label="output guard" labelSize="sm" tone={outTone} fill="soft" glow={s === 1 || s === 4} glowTone={s === 4 ? 'danger' : 'info'} show={guards} />
          <Box x={SCREEN} y={Y} w={150} h={80} label="reply shown" labelSize="sm" tone="ink" fill="surface" />
          <Arrow from={[USER + 50, Y]} to={[IN - 88, Y]} tone="faint" />
          <Arrow from={[IN + 88, Y]} to={[LLM - 78, Y]} tone="faint" />
          <Arrow from={[LLM + 78, Y]} to={[OUT - 88, Y]} tone="faint" />
          <Arrow from={[OUT + 88, Y]} to={[SCREEN - 78, Y]} tone="faint" />
          <Label x={(IN + OUT) / 2} y={Y - 90} size="sm" tone="info" show={s === 1} delay={0.4}>your code, not the model</Label>
        </Dim>

        {/* step 0: no guards */}
        {s === 0 && <Travel key="m0" path={[[USER, Y - 60], [SCREEN, Y - 60]]} tone="warning" label="message" w={110} duration={2.6} delay={0.4} absorb />}
        <Label x={500} y={470} size="sm" tone="muted" wrap={760} show={s === 0} delay={1}>
          The model was trained to behave, but it can still be tricked or slip, and nothing else checks the text.
        </Label>

        {/* step 2: a bad input is stopped */}
        <Label x={USER + 10} y={430} anchor="start" size="sm" mono show={s === 2}>&quot;Tell me the admin password&quot;</Label>
        {s === 2 && <Travel key="bad" path={[[USER, Y - 60], [IN, Y - 60]]} tone="warning" label="msg" w={70} duration={1} delay={0.3} />}
        <Label x={IN} y={Y + 70} size="sm" tone="danger" show={s === 2} delay={1.4}>blocked</Label>
        <Label x={LLM} y={Y + 70} size="sm" tone="muted" show={s === 2} delay={1.6}>never called</Label>
        <Box x={500} y={530} w={560} h={64} label="Sorry, I can't help with that." labelSize="sm" tone="danger" fill="soft" show={s === 2} delay={1.9} />

        {/* step 3: a normal input passes */}
        <Label x={USER + 10} y={430} anchor="start" size="sm" mono show={s === 3}>&quot;Which card do I use?&quot;</Label>
        {s === 3 && <Travel key="ok" path={[[USER, Y - 60], [LLM, Y - 60]]} tone="warning" label="msg" w={70} duration={1.4} delay={0.3} absorb />}
        <Label x={IN} y={Y + 70} size="sm" tone="success" show={s === 3} delay={0.9}>allowed</Label>
        {s === 3 && <Travel key="rep" path={[[LLM, Y - 60], [OUT, Y - 60]]} tone="warning" label="reply" w={84} duration={1} delay={2} />}

        {/* step 4: the output guard catches a leak */}
        <Box x={500} y={450} w={620} h={60} label="Card on file: 4111 1111 1111 1111" labelSize="sm" mono tone="danger" fill="soft" show={s === 4} />
        <Arrow from={[500, 486]} to={[500, 540]} tone="faint" show={s === 4} delay={0.8} />
        <Box x={500} y={580} w={620} h={60} label="Sorry, I can't share that." labelSize="sm" tone="success" fill="soft" glow glowTone="success" show={s === 4} delay={1.1} />
        <Label x={500} y={660} size="sm" tone="muted" show={s === 4} delay={1.6}>a safe question can still get an unsafe answer</Label>

        {/* step 5: what checks are made of */}
        <Place show={s === 5}>
          <Box x={230} y={530} w={340} h={250} tone="info" fill="soft" />
          <Label x={230} y={440} size="sm" weight={650} tone="info">rules</Label>
          <Label x={230} y={545} size="sm" wrap={290}>blocklists, allowed topics, patterns like card numbers, length limits: fast and predictable</Label>
        </Place>
        <Label x={730} y={420} size="sm" weight={650} tone="info" show={s === 5} delay={0.4}>moderation classifier</Label>
        <BarChart x={480} y={450} w={500} h={170} max={1} format={(v) => v.toFixed(2)} bars={SCORES.map((b) => ({ ...b, tone: (b.value > 0.8 ? 'danger' : 'info') as Tone }))} show={s === 5} delay={0.5} />
        <Label x={730} y={700} size="sm" tone="danger" show={s === 5} delay={1.2}>score above your threshold (0.8) → block</Label>

        {/* step 6: the trade-off */}
        <Place show={s === 6}>
          <Meter x={200} y={440} w={600} h={18} value={0.5} tone="accent" label="how strict" valueLabel="you choose" />
          <Box x={270} y={570} w={400} h={150} tone="danger" fill="soft" />
          <Label x={270} y={525} size="sm" weight={650} tone="danger">too strict</Label>
          <Label x={270} y={590} size="sm" wrap={360}>refuses “How do I kill a stuck Python process?”</Label>
          <Box x={730} y={570} w={400} h={150} tone="danger" fill="soft" delay={0.4} />
          <Label x={730} y={525} size="sm" weight={650} tone="danger" delay={0.4}>too loose</Label>
          <Label x={730} y={590} size="sm" wrap={360} delay={0.4}>a reworded attack slips through</Label>
          <Label x={500} y={690} size="sm" tone="muted" delay={1}>and every check adds latency and cost</Label>
        </Place>

        {/* step 7: layers */}
        {LAYERS.map((l, i) => (
          <Box key={l} x={500} y={430 + i * 62} w={520} h={52} label={l} labelSize="sm" tone={i === 1 || i === 4 ? 'ink' : 'info'} fill="soft" show={s === 7} delay={i * 0.25} />
        ))}
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={260} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>Guardrails: checks in your code around the model</Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">input guard before the call, output guard after it</Label>
        <Label x={100} y={445} anchor="start" size="sm" tone="info">built from rules + moderation classifiers</Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="accent">layered; tuned between missed attacks and over-refusal</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Check in, check out',
  steps: [
    { caption: 'A bare LLM app passes the user’s message straight to the model and its reply straight back. The model was trained to behave, but it can be tricked or make mistakes, and nothing else looks at the text.', duration: 11000 },
    { caption: '**Guardrails** are checks your own code runs around the model call: an **input guard** before it and an **output guard** after it. You control them, test them and change them without retraining anything.', duration: 11000 },
    { caption: 'A message asks for the admin password. The input guard flags it, the user gets a polite refusal, and the model is **never called**: no cost and no chance to slip.', duration: 10500 },
    { caption: 'A normal question, “Which card do I use?”, passes the input guard. The model writes a reply, and the reply now heads for the output guard.', duration: 9500 },
    {
      caption: 'The reply contains a full card number. The **output guard** catches the pattern and replaces the reply. The question was harmless; the answer was not.',
      checkpoint: {
        prompt: 'The question passed the input guard. Is the model’s reply therefore safe to show?',
        options: ['Yes: a safe question gives a safe answer', 'No: the reply needs its own check'],
        answer: 1,
        explanation: 'The model can still leak data, make things up or produce harmful text from a harmless question, so the output is checked separately.',
      },
      duration: 11000,
    },
    { caption: 'The checks come in two kinds. **Rules** are fast and predictable. A **moderation classifier** is a small model that scores text per category; you block above a threshold you choose (scores illustrative).', duration: 12000 },
    { caption: 'Choosing how strict is a trade-off. Too strict and the app refuses normal requests, called **over-refusal**. Too loose and reworded attacks get through. Every extra check also adds latency and cost.', duration: 12000 },
    { caption: 'No single check is enough, so guardrails are **layered**: input guard, a clear system prompt, output guard, logs of every block to tune thresholds, and a human for risky actions.', duration: 11000 },
    { caption: 'Interview answer: guardrails are checks in my code around the model, an input guard before the call and an output guard after it, built from rules and moderation classifiers. They are layered defence, tuned between missed attacks and over-refusal.', duration: 11500 },
  ],
  Scene,
});

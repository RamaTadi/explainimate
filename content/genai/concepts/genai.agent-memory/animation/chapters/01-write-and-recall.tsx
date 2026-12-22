'use client';
import { Box, Dim, Label, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   short-term memory (context window) info · long-term memory (vector store) accent
 *   a note in flight warning · a recalled memory and good answer success · risks danger
 * The user, facts and recipe are illustrative.
 */

const LX = 265;
const RX = 745;
const ROW = (i: number) => 272 + i * 66;

interface Row {
  id: string;
  text: string;
  tone: Tone;
  from: number;
  to: number;
  slot: number;
  delay?: number;
}
const SHORT: Row[] = [
  { id: 'veg', text: 'user: “I’m vegetarian.”', tone: 'ink', from: 1, to: 2, slot: 0 },
  { id: 'plan', text: 'user: “Plan my lunches.”', tone: 'ink', from: 1, to: 2, slot: 1, delay: 0.4 },
  { id: 'pad', text: 'scratchpad: lunch 1 done, 2 next', tone: 'info', from: 1, to: 2, slot: 2, delay: 0.8 },
  { id: 'ask', text: 'user: “Suggest a dinner recipe.”', tone: 'ink', from: 4, to: 6, slot: 0 },
  { id: 'mem', text: 'memory: user is vegetarian', tone: 'success', from: 4, to: 6, slot: 1, delay: 2.6 },
  { id: 'ans', text: 'agent: “Try a chickpea curry.”', tone: 'success', from: 5, to: 6, slot: 2, delay: 0.3 },
];
const STORE = [
  { id: 'pune', text: 'user lives in Pune', from: 1 },
  { id: 'short', text: 'prefers short answers', from: 1 },
  { id: 'veg', text: 'user is vegetarian', from: 2 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const lanes = s >= 1 && s <= 5;
  const day = s <= 3 ? 'Monday · session 1' : 'Friday · session 2';

  return (
    <>
      <SceneTitle sub="the model forgets; the app remembers">Agent memory</SceneTitle>
      <Label x={950} y={60} anchor="end" size="sm" mono tone="muted" show={s >= 1 && s <= 6}>
        {day}
      </Label>

      <Dim when={final} to={0.08}>
        {/* 0: the problem */}
        <Place show={s === 0}>
          <Box x={500} y={300} w={760} h={70} tone="ink" fill="surface" label="Monday: “I’m vegetarian.”" labelSize="sm" />
          <Box x={500} y={430} w={760} h={70} tone="ink" fill="surface" label="Friday, new session: “Suggest a dinner recipe.”" labelSize="sm" delay={0.6} />
          <Label x={500} y={550} size="sm" tone="danger" wrap={800} delay={1.4}>
            the new session starts with an empty context: how does the agent know?
          </Label>
        </Place>

        <Dim when={s === 6} to={0.12}>
          <Swimlane x={40} y={150} w={450} h={480} title="short-term: the context window" sub="this session only" tone="info" show={lanes} active={s === 1 || s >= 4} />
          <Swimlane x={530} y={150} w={430} h={480} title="long-term: vector store" sub="kept across sessions" tone="accent" show={lanes} active={s === 2 || s === 4} />

          {SHORT.map((r) => (
            <Place key={r.id} y={ROW(r.slot)} show={s >= r.from && s <= r.to && lanes} delay={s === r.from ? (r.delay ?? 0.2) : 0}>
              <Box x={LX} y={0} w={410} h={54} tone={r.tone} fill={r.id === 'mem' && s === 4 ? 'soft' : 'surface'} glow={r.id === 'mem' && s === 4} glowTone="success" />
              <Label x={LX} y={0} size="sm">
                {r.text}
              </Label>
            </Place>
          ))}
          <Label x={LX} y={500} size="sm" tone="info" wrap={400} show={s === 1} delay={1.4}>
            limited size: on long tasks, old turns are summarised or dropped
          </Label>
          <Label x={LX} y={430} size="sm" tone="danger" wrap={400} show={s === 3} delay={0.5}>
            session over: the context is cleared
          </Label>

          {STORE.map((m, i) => (
            <Place key={m.id} y={ROW(i)} show={lanes && s >= m.from} delay={s === 2 && m.id === 'veg' ? 1.2 : 0}>
              <Box x={RX} y={0} w={380} h={54} tone="accent" fill={(m.id === 'veg' && (s === 2 || s === 4)) ? 'soft' : 'surface'} glow={m.id === 'veg' && s === 4} glowTone="accent" />
              <Label x={RX} y={0} size="sm">
                {m.text}
              </Label>
            </Place>
          ))}
          <Label x={RX} y={500} size="sm" tone="accent" wrap={380} show={s === 2} delay={1.6}>
            saved as an embedding: numbers that capture its meaning
          </Label>

          {/* write: a note travels into the store */}
          {s === 2 && <Travel key="write" path={[[LX + 205, ROW(0)], [RX - 190, ROW(2)]]} tone="warning" label="save note" w={130} duration={1.1} absorb />}
          {/* recall: search, then copy back */}
          {s === 4 && <Travel key="search" path={[[LX + 205, ROW(0)], [RX - 190, ROW(2)]]} tone="warning" label="search" w={100} delay={0.4} duration={1} absorb />}
          {s === 4 && <Travel key="recall" path={[[RX - 190, ROW(2) + 10], [LX + 205, ROW(1)]]} tone="success" label="closest note" w={150} delay={1.6} duration={1} absorb />}
          <Label x={RX} y={500} size="sm" tone="accent" wrap={380} show={s === 4} delay={1.2}>
            nearest in meaning to “dinner recipe”
          </Label>
        </Dim>

        {/* 6: what to be careful about */}
        <Place show={s === 6}>
          {[
            { t: 'decide what to save', d: 'lasting facts and preferences, not every message', tone: 'accent' as Tone },
            { t: 'stale or wrong notes', d: 'user starts eating fish → update or delete', tone: 'danger' as Tone },
            { t: 'privacy', d: 'memories are personal data: let users see and delete them', tone: 'danger' as Tone },
          ].map((r, i) => (
            <Place key={r.t} delay={0.2 + i * 0.6}>
              <Box x={500} y={270 + i * 130} w={880} h={100} tone={r.tone} fill="surface" />
              <Label x={500} y={252 + i * 130} size="sm" weight={650} tone={r.tone}>
                {r.t}
              </Label>
              <Label x={500} y={290 + i * 130} size="sm">
                {r.d}
              </Label>
            </Place>
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={365} anchor="start" size="sm" weight={650}>
          Agent memory
        </Label>
        <Label x={90} y={420} anchor="start" size="sm" tone="info">
          short-term: the context window, this session only
        </Label>
        <Label x={90} y={470} anchor="start" size="sm" tone="accent">
          long-term: notes in a vector store, across sessions
        </Label>
        <Label x={90} y={520} anchor="start" size="sm" tone="success">
          write lasting facts; retrieve the relevant ones later
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Write now, recall later',
  steps: [
    { caption: 'On Monday a user tells a cooking assistant: “I’m vegetarian.” On Friday, in a **new session**, they ask for a dinner recipe. The model remembers nothing between calls. How can the agent know?', duration: 11000 },
    { caption: '**Short-term memory** is the context window: this session’s messages plus a **scratchpad**, the agent’s notes for the task in progress. The model always sees it, but its size is limited.', duration: 11000 },
    { caption: '**Long-term memory** is a store outside the model, often a vector database. The agent saves the lasting fact “user is vegetarian” there, as an **embedding**: numbers that capture its meaning.', duration: 11500 },
    { caption: 'The session ends. Short-term memory is gone. The note in the long-term store is still there.', duration: 8000 },
    {
      caption: 'Friday. The app searches the store with the new request and gets back the closest note: “user is vegetarian”. It is pasted into the prompt, so the model can see it.',
      checkpoint: {
        prompt: 'Friday’s context window is empty of Monday’s chat. Where can the agent find “vegetarian”?',
        options: ['The model remembers it from Monday', 'By searching the long-term store and pasting the closest notes into the prompt', 'It cannot know'],
        answer: 1,
        explanation: 'The model keeps nothing between calls. The app retrieves the relevant note from the store and adds it to the prompt, the same idea as retrieval-augmented generation.',
      },
      duration: 11500,
    },
    { caption: 'With the note in front of it, the model suggests a vegetarian dish: a chickpea curry. Retrieved memory works only because it lands in the prompt.', duration: 9000 },
    { caption: 'Be careful: save **lasting facts**, not every message. Update or delete notes that go **stale** or were wrong. And memories are personal data, so let users see and delete them.', duration: 11500 },
    { caption: 'Interview answer: short-term memory is the context window, this session’s messages and scratchpad. Long-term memory is an outside store, often a vector database: write lasting facts, retrieve the relevant ones into the prompt later.', duration: 11500 },
  ],
  Scene,
});

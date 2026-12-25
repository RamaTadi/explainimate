'use client';
import { Arrow, BarChart, Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   system message info · user messages warning · assistant messages success
 *   the model accent · a missing memory / wrong answer danger
 * Token counts are illustrative: about 20 tokens per message.
 */

interface Msg {
  key: string;
  role: string;
  text: string;
  tone: Tone;
}
const MSGS: Msg[] = [
  { key: 's', role: 'system', text: 'You are a helpful assistant.', tone: 'info' },
  { key: 'u1', role: 'user', text: 'Hi, I’m Ada.', tone: 'warning' },
  { key: 'a1', role: 'assistant', text: 'Hi Ada! How can I help?', tone: 'success' },
  { key: 'u2', role: 'user', text: 'What’s my name?', tone: 'warning' },
  { key: 'a2', role: 'assistant', text: 'Your name is Ada.', tone: 'success' },
];
const RY = (i: number) => 225 + i * 64;
const HX = 260;
const HW = 440;
const MX = 810;
const MY = 330;

// input tokens per call: system + all earlier messages + the new user message, 20 tokens each
const CALLS = [1, 2, 3, 4, 5].map((n) => ({ label: `call ${n}`, value: 20 + 20 * (2 * n - 1), tone: 'warning' as Tone }));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const chatPart = s <= 5;
  // how many history rows are visible at each step
  const rows = c.pick<number>({ 0: 2, 1: 3, 3: 4, 5: 5 });
  // which rows travel to the model in this step's call
  const sent = c.pick<number[]>({ 0: [], 1: [0, 1], 2: [], 3: [3], 4: [0, 1, 2, 3], 5: [] });

  return (
    <>
      <SceneTitle sub="the model keeps nothing between calls">Every call re-sends the history</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={chatPart}>
          <Label x={HX} y={168} size="sm" tone="muted" weight={650}>
            the app stores the history
          </Label>
          {MSGS.slice(0, rows).map((m, i) => (
            <Place key={m.key} from="left" delay={s === 1 && i === 2 ? 2 : 0}>
              <Box x={HX} y={RY(i)} w={HW} h={54} tone={m.tone} fill="soft" glow={sent.includes(i)} glowTone={m.tone} opacity={s === 3 && i !== 3 ? 0.3 : 1} />
              <Label x={HX - HW / 2 + 16} y={RY(i)} anchor="start" size="xs" mono tone={m.tone} weight={650} opacity={s === 3 && i !== 3 ? 0.3 : 1}>
                {m.role}
              </Label>
              <Label x={HX - HW / 2 + 140} y={RY(i)} anchor="start" size="sm" opacity={s === 3 && i !== 3 ? 0.3 : 1}>
                {m.text}
              </Label>
            </Place>
          ))}

          <Box x={MX} y={MY} w={240} h={110} label="model" tone="accent" fill="soft" glow={s === 1 || s === 3 || s === 4} />
          <Box x={MX} y={MY + 150} w={300} h={84} tone={s === 2 ? 'danger' : 'faint'} fill="none" dashed show={s >= 2} />
          <Label x={MX} y={MY + 150} size="sm" tone="danger" wrap={270} show={s >= 2}>
            kept after the call: nothing
          </Label>
          <Arrow from={[HX + HW / 2 + 20, MY - 20]} to={[MX - 130, MY - 20]} tone="muted" show={sent.length > 0} label={`sends ${sent.length}`} />
        </Place>
        {sent.length > 0 && <Travel key={`call${s}`} path={[[HX + HW / 2 + 40, MY - 20], [MX - 130, MY - 20]]} tone="warning" label={`${sent.length} msg`} w={90} h={36} duration={1.4} delay={0.4} />}

        {/* the wrong call: only the newest message */}
        <Label x={MX} y={MY + 260} size="sm" tone="danger" weight={650} wrap={320} show={s === 3} delay={1.6}>
          “I don’t know your name.”
        </Label>
        <Label x={MX} y={MY + 260} size="sm" tone="success" weight={650} wrap={320} show={s === 4} delay={1.6}>
          “Your name is Ada.” (it re-read “Hi, I’m Ada.”)
        </Label>

        {/* cost: input tokens per call */}
        <Place show={s === 6}>
          <Label x={500} y={170} size="sm" tone="muted">
            input tokens per call (illustrative: ~20 per message)
          </Label>
          <BarChart x={160} y={230} w={680} h={330} bars={CALLS} max={220} />
          <Label x={500} y={650} size="sm" tone="danger" wrap={820} delay={1}>
            the history keeps growing until it fills the context window
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={340} anchor="start" size="sm" weight={650}>
          Each LLM call is stateless
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="warning">
          the app stores the chat and re-sends all of it
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="success">
          “remembering” = re-reading the history
        </Label>
        <Label x={100} y={505} anchor="start" size="sm" tone="danger">
          input tokens grow every turn → context limit
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Every call re-sends the history',
  steps: [
    { caption: 'A chatbot seems to remember you. But the memory is not in the model: the **app** stores the conversation as a list of messages. Here it holds a system message and the user’s first message.', duration: 10000 },
    { caption: '**Call 1**: the app sends the list to the model. The model reads it, writes a reply, and the app appends that reply to its history.', duration: 8500 },
    { caption: 'After the call, the model keeps **nothing**: no notes, no session, its weights unchanged. Each call is **stateless**: it starts from a blank slate.', duration: 9000 },
    {
      caption: 'Suppose the app sent only the newest message, “What’s my name?”. The model has never seen “Ada” in this call, so it cannot answer.',
      checkpoint: {
        prompt: 'The user asks “What’s my name?”. If the app sends ONLY that one message, what can the model answer?',
        options: ['“Your name is Ada.”', 'It cannot know the name', 'It asks the earlier call'],
        answer: 1,
        explanation: 'Calls are stateless. The model sees only what this call sends, and “Hi, I’m Ada.” is not in it.',
      },
      duration: 10000,
    },
    { caption: 'What chat apps really do: send the **whole history** every time, system message, earlier turns and the new question. The model re-reads “Hi, I’m Ada.” and answers correctly.', duration: 10000 },
    { caption: 'The reply joins the history, and the next call will re-send all five messages. **Remembering** is really **re-reading**.', duration: 7500 },
    { caption: 'The price: input tokens grow every turn. With about 20 tokens per message, call 1 sends 40 tokens and call 5 sends 200. Eventually the history fills the **context window**, and the app must trim or summarise it.', duration: 11500 },
    { caption: 'Interview answer: LLM calls are stateless. The app stores the conversation and re-sends the full history with every message, so input tokens grow each turn until the context window forces trimming.', duration: 10000 },
  ],
  Scene,
});

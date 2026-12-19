'use client';
import { Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   system message info · user messages warning · assistant messages success
 *   the context window accent · dropped / lost danger · summary info (it stands in for old turns)
 * The 5-message window is a toy size; real budgets are counted in tokens.
 */

interface Msg {
  key: string;
  role: string;
  text: string;
  tone: Tone;
}
const MSGS: Record<string, Msg> = {
  sys: { key: 'sys', role: 'system', text: 'You are a cooking helper.', tone: 'info' },
  u1: { key: 'u1', role: 'user', text: 'I’m Ada and I’m vegetarian.', tone: 'warning' },
  a1: { key: 'a1', role: 'asst', text: 'Nice to meet you, Ada!', tone: 'success' },
  u2: { key: 'u2', role: 'user', text: 'How long do I boil rice?', tone: 'warning' },
  a2: { key: 'a2', role: 'asst', text: 'About 15 minutes.', tone: 'success' },
  u3: { key: 'u3', role: 'user', text: 'Any tips for curry?', tone: 'warning' },
  a3: { key: 'a3', role: 'asst', text: 'Toast the spices first.', tone: 'success' },
  u4: { key: 'u4', role: 'user', text: 'Suggest a dinner for me.', tone: 'warning' },
  sum: { key: 'sum', role: 'summary', text: 'Ada, vegetarian; rice question.', tone: 'info' },
};
const ALL = ['sys', 'u1', 'a1', 'u2', 'a2', 'u3', 'a3', 'u4'];

// what sits in the window (left) and beside it (right) at each step
const LAYOUT: Record<number, { win: string[]; side: string[] }> = {
  0: { win: ALL, side: [] },
  1: { win: ['sys', 'a2', 'u3', 'a3', 'u4'], side: ['u1', 'a1', 'u2'] },
  3: { win: ['sys', 'sum', 'u3', 'a3', 'u4'], side: [] },
  5: { win: ['sys', 'u1', 'u3', 'a3', 'u4'], side: ['a1', 'u2', 'a2'] },
  6: { win: ['sys', 'sum', 'u1', 'a3', 'u4'], side: [] },
};
const WX = 300;
const WW = 500;
const SX = 790;
const SW = 360;
const RY = (i: number) => 228 + i * 58;
const WINDOW = 5;

const CARDS: { title: string; good: string; bad: string }[] = [
  { title: 'truncate', good: 'simple, cheap', bad: 'early facts vanish' },
  { title: 'summarise', good: 'keeps the gist', bad: 'extra call, detail lost' },
  { title: 'retrieve', good: 'exact old details', bad: 'complex, search can miss' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const chatPart = s <= 6;
  const lay = c.pick(LAYOUT);
  const sideTitle = s <= 2 ? 'dropped' : s === 5 ? 'searchable store of old messages' : '';
  const sideTone: Tone = s <= 2 ? 'danger' : 'muted';

  const row = (k: string, x: number, w: number, y: number, faded: boolean, compact: boolean) => {
    const m = MSGS[k]!;
    const hot = (s === 2 && k === 'u1') || (s === 3 && k === 'sum') || (s === 5 && k === 'u1');
    return (
      <Place key={k} x={x} y={y} opacity={faded ? 0.4 : 1}>
        <Box x={0} y={0} w={w} h={48} tone={m.tone} fill="soft" glow={hot} glowTone={s === 2 ? 'danger' : m.tone} />
        <Label x={-w / 2 + 14} y={0} anchor="start" size="xs" mono tone={m.tone} weight={650}>
          {m.role}
        </Label>
        <Label x={-w / 2 + (compact ? 80 : 120)} y={0} anchor="start" size={compact ? 'xs' : 'sm'}>
          {m.text}
        </Label>
      </Place>
    );
  };

  return (
    <>
      <SceneTitle sub="decide what to re-send when the chat is too long">Three ways to fit a long chat</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={chatPart}>
          <Box x={WX} y={RY(2)} w={WW + 30} h={WINDOW * 58 + 20} fill="none" dashed tone="accent" strokeWidth="bold" />
          <Label x={WX} y={162} size="sm" tone="accent" weight={650}>
            context window: 5 messages (toy size)
          </Label>
          {lay.win.map((k, i) => row(k, WX, WW, RY(i), false, false))}
          {lay.side.map((k, i) => row(k, SX, SW, RY(i + (s >= 5 ? 1 : 0)), s <= 2, true))}
          <Label x={SX} y={s >= 5 ? RY(0) : 162} size="sm" tone={sideTone} weight={650} wrap={360} show={sideTitle !== ''}>
            {sideTitle}
          </Label>
        </Place>

        {/* step-specific notes */}
        <Label x={WX} y={RY(8)} size="sm" tone="danger" wrap={460} show={s === 0} delay={0.6}>
          8 messages: 3 do not fit
        </Label>
        <Label x={SX} y={RY(4)} size="sm" tone="danger" weight={650} wrap={360} show={s === 2} delay={0.4}>
          {'“vegetarian” is gone →\nit may suggest steak'}
        </Label>
        <Label x={SX} y={RY(1)} size="sm" tone="info" wrap={360} show={s === 3} delay={0.6}>
          the model compressed 4 old messages into 1
        </Label>
        <Label x={SX} y={RY(3)} size="sm" tone="danger" wrap={360} show={s === 4}>
          costs an extra model call
        </Label>
        <Label x={SX} y={RY(4) + 10} size="sm" tone="danger" wrap={360} show={s === 4} delay={0.5}>
          details can be lost or changed in the summary
        </Label>
        <Label x={SX} y={RY(5) - 4} size="sm" tone="accent" wrap={360} show={s === 5} delay={0.6}>
          “dinner for me” matched “vegetarian” → fetched back
        </Label>
        <Label x={WX} y={RY(5) + 40} size="sm" tone="accent" wrap={500} show={s === 6}>
          system + summary + retrieved + newest turns, inside a token budget
        </Label>

        {/* trade-off cards */}
        {CARDS.map((k, i) => (
          <Place key={k.title} show={s === 7} delay={i * 0.3} from="up">
            <Box x={200 + i * 300} y={390} w={270} h={230} tone="ink" fill="surface" />
            <Label x={200 + i * 300} y={310} size="md" weight={650} tone="accent">
              {k.title}
            </Label>
            <Label x={200 + i * 300} y={365} size="sm" tone="success" wrap={240}>
              {`+ ${k.good}`}
            </Label>
            <Label x={200 + i * 300} y={450} size="sm" tone="danger" wrap={240}>
              {`− ${k.bad}`}
            </Label>
          </Place>
        ))}
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={340} anchor="start" size="sm" weight={650}>
          Chat too long for the window? Choose what to send:
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="danger">
          truncate: system + newest turns (early facts lost)
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="info">
          summarise: old turns → short summary (extra call)
        </Label>
        <Label x={100} y={505} anchor="start" size="sm" tone="accent">
          retrieve: fetch only related old messages
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to fit a long chat',
  steps: [
    { caption: 'The app re-sends the chat history on every call. This chat has grown to 8 messages, but the **context window** (the most the model can read at once) holds only 5 in this toy example. “asst” marks the assistant’s replies.', duration: 10000 },
    { caption: 'Strategy 1, **truncate** (a sliding window): always keep the system message, then the **newest** messages that fit. The oldest ones are dropped. Simple, cheap, predictable.', duration: 10000 },
    {
      caption: 'The cost: whatever was said early is silently gone. “I’m vegetarian” was in the first user message, so the model never sees it and may suggest a steak.',
      checkpoint: {
        prompt: 'The user now asks “Suggest a dinner for me.” With this truncated history, will the reply respect that Ada is vegetarian?',
        options: ['Yes: the model remembers it', 'Not reliably: that message was dropped', 'Yes: the system message says so'],
        answer: 1,
        explanation: 'The model only sees what is sent. “I’m vegetarian” was in a dropped message, so nothing in this call says it.',
      },
      duration: 10500,
    },
    { caption: 'Strategy 2, **summarise**: ask the model to compress the older messages into one short **summary**, then send it with the recent turns word for word. “Vegetarian” survives.', duration: 10000 },
    { caption: 'The cost: writing the summary is an **extra model call**, and a summary can drop or change details, such as the exact rice timing or a subtle constraint.', duration: 9000 },
    { caption: 'Strategy 3, **retrieve**: keep every old message in a searchable store. For the new question, fetch only the most **related** old messages, for example by comparing embeddings (numbers that capture meaning).', duration: 11500 },
    { caption: 'Real apps often **combine** them: system message, a running summary, a few retrieved old messages and the newest turns, all inside a fixed token budget.', duration: 9000 },
    { caption: 'Trade-offs side by side. Truncate is the simplest but forgets. Summarise keeps the gist but costs a call. Retrieve keeps exact details but adds parts that can miss.', duration: 10000 },
    { caption: 'Interview answer: when a chat outgrows the window, truncate (system plus newest turns), summarise old turns, or retrieve only related old messages, usually combined inside a token budget.', duration: 10000 },
  ],
  Scene,
});

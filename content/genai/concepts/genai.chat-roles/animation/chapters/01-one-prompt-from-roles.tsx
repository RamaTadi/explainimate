'use client';
import { Arrow, Box, Callout, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   system message info · user messages warning · assistant messages success
 *   the joined prompt ink · the model accent
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * The <role> markers are illustrative: each model family has its own special marker tokens.
 */

interface Msg {
  key: string;
  role: 'system' | 'user' | 'assistant';
  text: string;
  tone: Tone;
  from: number; // step it appears
}
const MSGS: Msg[] = [
  { key: 's', role: 'system', text: 'You are a concise tutor.', tone: 'info', from: 1 },
  { key: 'u1', role: 'user', text: 'What is a token?', tone: 'warning', from: 0 },
  { key: 'a1', role: 'assistant', text: 'A small chunk of text.', tone: 'success', from: 2 },
  { key: 'u2', role: 'user', text: 'Give an example.', tone: 'warning', from: 3 },
];
const ROW_Y = (i: number) => 175 + i * 74;
const BX = 340; // bubble centre x
const BW = 560;
const PROMPT_TOP = 490;
const LINE_Y = (i: number) => PROMPT_TOP + 36 + i * 40;
const REPLY = '"unhappy" is two: un + happy';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const joined = s >= 4;
  const final = s === 7;

  return (
    <>
      <SceneTitle sub="every message carries a role">One chat, three roles</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the message list, as the app stores it */}
        <Dim when={s >= 5 && s <= 6} to={0.35}>
          {MSGS.map((m, i) => (
            <Place key={m.key} show={s >= m.from} from="left">
              <Box x={BX} y={ROW_Y(i)} w={BW} h={58} tone={m.tone} fill="soft" glow={s === m.from && s <= 3} glowTone={m.tone} />
              <Label x={BX - BW / 2 + 20} y={ROW_Y(i)} anchor="start" size="sm" tone={m.tone} weight={650} mono>
                {m.role}
              </Label>
              <Label x={BX - BW / 2 + 180} y={ROW_Y(i)} anchor="start" size="sm">
                {m.text}
              </Label>
            </Place>
          ))}
        </Dim>
        <Label x={820} y={175} size="sm" tone="info" wrap={250} show={s === 1} delay={0.4}>
          written by the app developer; the user never sees it
        </Label>
        <Label x={820} y={323} size="sm" tone="success" wrap={250} show={s === 2} delay={0.4}>
          the model’s own earlier reply, sent back
        </Label>
        <Label x={820} y={290} size="sm" tone="muted" wrap={250} show={s === 3} delay={0.4}>
          the request: 4 messages, in order
        </Label>

        {/* the joined prompt the model actually reads */}
        <Place show={joined}>
          <Box x={500} y={PROMPT_TOP + 116} w={920} h={232} fill="surface" tone="ink" />
          <Label x={60} y={PROMPT_TOP - 22} anchor="start" size="sm" tone="muted" weight={650}>
            what the model reads: one text
          </Label>
        </Place>
        {MSGS.map((m, i) => (
          <Place key={`line-${m.key}`} show={joined} delay={0.5 + i * 0.35}>
            <Label x={70} y={LINE_Y(i)} anchor="start" size="sm" mono tone={m.tone} weight={650}>
              {`<${m.role}>`}
            </Label>
            <Label x={70 + (m.role.length + 3) * 14.4} y={LINE_Y(i)} anchor="start" size="sm" mono>
              {m.text}
            </Label>
          </Place>
        ))}
        {s === 4 &&
          MSGS.map((m, i) => (
            <Travel key={`t-${m.key}`} path={[[BX + BW / 2 - 40, ROW_Y(i)], [BX + BW / 2 + 40, ROW_Y(i)], [BX + BW / 2 + 40, LINE_Y(i)], [300, LINE_Y(i)]]} tone={m.tone} w={26} h={26} duration={1} delay={i * 0.35} absorb />
          ))}
        <Place show={joined} delay={1.9}>
          <Label x={70} y={LINE_Y(4)} anchor="start" size="sm" mono tone="success" weight={650}>
            {'<assistant>'}
          </Label>
        </Place>
        <Label x={70 + 12 * 14.4} y={LINE_Y(4)} anchor="start" size="sm" tone="faint" show={s === 4} delay={2.2}>
          … left open
        </Label>

        {/* the model continues the text */}
        <Box x={820} y={250} w={220} h={110} label="LLM" sub="predicts next tokens" tone="accent" fill="soft" show={s === 5} glow />
        {s === 5 && <Travel key="up" path={[[760, PROMPT_TOP], [760, 305]]} tone="accent" label="prompt" w={110} h={38} duration={0.9} absorb />}
        {s === 5 && <Travel key="down" path={[[880, 305], [880, LINE_Y(4)], [500, LINE_Y(4)]]} tone="success" label="reply" w={96} h={38} duration={1.1} delay={1.1} absorb />}
        <Label x={70 + 12 * 14.4} y={LINE_Y(4)} anchor="start" size="sm" mono show={s >= 5} delay={s === 5 ? 2.3 : 0}>
          {REPLY}
        </Label>

        {/* why the system message steers */}
        <Callout target={[560, LINE_Y(0)]} at={[790, 395]} width={300} tone="info" text="Instruction tuning taught the model: follow this, answer the last user turn" show={s === 6} />
        <Label x={820} y={190} size="sm" tone="danger" wrap={280} show={s === 6} delay={0.6}>
          still just text in one prompt: guidance, not a lock
        </Label>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={820} h={250} tone="ink" fill="surface" />
        <Label x={120} y={340} anchor="start" size="sm" weight={650}>
          A chat = a list of role-tagged messages
        </Label>
        <Label x={120} y={395} anchor="start" size="sm" tone="info">
          system: the developer’s standing rules
        </Label>
        <Label x={120} y={445} anchor="start" size="sm" tone="warning">
          user: what the person typed
        </Label>
        <Label x={120} y={495} anchor="start" size="sm" tone="success">
          assistant: earlier replies; the model continues as it
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three roles, one prompt',
  steps: [
    { caption: 'In a chat app you see your question and the reply. But the request sent to the large language model (LLM) is a **list of messages**, and each one carries a **role**.', duration: 9000 },
    { caption: 'First comes the **system** message: standing instructions from the app developer, such as “You are a concise tutor.” The person chatting usually never sees it.', duration: 9500 },
    { caption: 'The model’s earlier answer goes back in as an **assistant** message, so the model can see what it already said.', duration: 8000 },
    { caption: 'The new question is another **user** message. The whole request is these four messages, in order.', duration: 7500 },
    {
      caption: 'Before the model runs, the list is joined into **one long text**. Marker tokens show where each role starts, and the text ends with an open `<assistant>` marker.',
      checkpoint: {
        prompt: 'How does the model receive these four messages?',
        options: ['As four separate inputs, one per role', 'As one long text with role markers', 'Only the latest user message'],
        answer: 1,
        explanation: 'There are no separate slots. The messages are joined into one prompt, with special marker tokens between the roles, and the model reads it all at once.',
      },
      duration: 11000,
    },
    { caption: 'The model does what it always does: it **predicts the next tokens** after the open marker. Those tokens become the new assistant reply.', duration: 9000 },
    { caption: 'Why does the system message steer every answer? **Instruction tuning**, training on example conversations, taught the model what the markers mean. But it is still text in the prompt, not a lock.', duration: 11000 },
    { caption: 'Interview answer: a chat is a list of system, user and assistant messages. They are joined into one prompt with role markers, and the model continues it as the assistant.', duration: 9500 },
  ],
  Scene,
});

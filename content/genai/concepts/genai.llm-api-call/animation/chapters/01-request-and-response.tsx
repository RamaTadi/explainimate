'use client';
import { Box, CodeBlock, Dim, Label, NetNode, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app's request info · the model service accent · generated tokens success
 *   the stop / cut moment danger · billing (usage) warning
 * Tokens split and token counts are illustrative.
 */

const REQ = `request = {
  "model": "chat-model",
  "messages": [{"role": "user",
    "content": "List 3 fruits."}],
  "max_tokens": 50,
  "stop": ["4."],
}`;
const RESP = `response = {
  "text": "1. Apple\\n2. Mango\\n3. Kiwi\\n",
  "finish_reason": "stop",
  "usage": {"input_tokens": 12,
            "output_tokens": 9},
}`;
const TOKENS = ['1.', 'Apple', '⏎', '2.', 'Mango', '⏎', '3.', 'Kiwi', '⏎', '4.'];
const TW = 82;
const TX = (i: number) => 60 + i * (TW + 8) + TW / 2;
const TY = 610;
const SERVER: [number, number] = [830, 300];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const reqHi = c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [5], 3: [6], 4: [] });
  const showReq = s <= 5;
  const generating = s === 4;
  const shown = s < 4 ? 0 : s === 4 ? 9 : 10;
  const lengthCase = s === 7;

  return (
    <>
      <SceneTitle sub="send one request, read one response">An LLM API call</SceneTitle>

      <Dim when={final} to={0.08}>
        <CodeBlock code={REQ} x={40} y={140} w={600} lineH={40} highlight={reqHi} highlightTone="info" focus={s >= 1 && s <= 3} title="the app sends" show={showReq} />
        <CodeBlock code={RESP} x={40} y={140} w={680} lineH={40} highlight={[3]} highlightTone="success" title="the app receives" show={s === 6 || final} />

        <NetNode kind="server" show={!lengthCase} x={SERVER[0]} y={SERVER[1]} label="LLM service" sub="runs the model" tone="accent" active={generating} glow={generating} />

        {/* what each field means */}
        <Label x={830} y={480} size="sm" tone="info" wrap={300} show={s === 1} delay={0.3}>
          which model, and the chat so far
        </Label>
        <Label x={830} y={480} size="sm" tone="info" wrap={300} show={s === 2} delay={0.3}>
          a hard cap: at most 50 tokens of reply
        </Label>
        <Label x={830} y={480} size="sm" tone="info" wrap={300} show={s === 3} delay={0.3}>
          if the output would contain “4.”, end it there
        </Label>

        {/* the request travels, tokens come back one by one */}
        {generating && <Travel key="req" path={[[640, 290], [760, 290]]} tone="info" label="request" w={120} h={38} duration={0.8} absorb />}
        <Place show={s >= 4 && s <= 5}>
          <Label x={60} y={TY - 70} anchor="start" size="sm" tone="muted" weight={650}>
            the reply, one token at a time
          </Label>
        </Place>
        {TOKENS.map((tok, i) => (
          <Box
            key={tok + i}
            x={TX(i)}
            y={TY}
            w={TW}
            h={52}
            label={tok}
            labelSize="sm"
            mono
            tone={i === 9 ? 'danger' : 'success'}
            fill="soft"
            dashed={i === 9}
            show={i < shown && s <= 5}
            delay={generating ? 1 + i * 0.35 : s === 5 && i === 9 ? 0.2 : 0}
            glow={i === 9 && s === 5}
            glowTone="danger"
          />
        ))}
        <Label x={TX(9)} y={TY + 62} size="sm" tone="danger" weight={650} show={s === 5} delay={0.8}>
          stop
        </Label>
        <Label x={TX(9) - 60} y={TY - 62} anchor="end" size="sm" tone="danger" wrap={460} show={s === 5} delay={1}>
          matched the stop sequence: cut here, “4.” is left out
        </Label>

        {/* response fields */}
        <Label x={850} y={500} size="sm" tone="success" wrap={260} show={s === 6} delay={0.3}>
          finish_reason “stop”: it ended on purpose
        </Label>
        <Box x={360} y={560} w={640} h={70} tone="warning" fill="soft" show={s === 6} delay={0.6} label="usage: the tokens you pay for, in and out" labelSize="sm" />

        {/* the other ending: length */}
        <Place show={lengthCase}>
          <Box x={500} y={330} w={920} h={170} tone="danger" fill="soft" />
          <Label x={70} y={280} anchor="start" size="sm" mono tone="danger">
            {'"max_tokens": 5  →  "1. Apple\\n2. Man"'}
          </Label>
          <Label x={70} y={330} anchor="start" size="sm" mono tone="danger" weight={650}>
            {'"finish_reason": "length"'}
          </Label>
          <Label x={70} y={380} anchor="start" size="sm" wrap={860}>
            cut mid-word: half an answer. Check it, then retry or handle it.
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={840} h={260} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          Request: model · messages · max_tokens · stop
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="info">
          max_tokens = hard cap; stop = end early on a string
        </Label>
        <Label x={110} y={445} anchor="start" size="sm" tone="success">
          Response: text · finish_reason · usage
        </Label>
        <Label x={110} y={500} anchor="start" size="sm" tone="danger">
          “length” means cut off: never treat it as complete
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One request, one response',
  steps: [
    { caption: 'An app uses a hosted large language model (LLM) through an **API call**: it sends one request over the network to the model service and reads one response.', duration: 8500 },
    { caption: 'The request names the **model** to run and the **messages**: the conversation so far, each with its role.', duration: 7500 },
    { caption: '`max_tokens` caps the reply: at most 50 tokens. It bounds length, waiting time and cost. It is a hard cut, not a request to be brief.', duration: 9000 },
    { caption: '`stop` lists **stop sequences**: strings that end the reply the moment they would appear. Here, the string “4.”.', duration: 8000 },
    { caption: 'The request arrives and the model writes its reply one token at a time: “1. Apple”, “2. Mango”, “3. Kiwi”, each followed by a new line.', duration: 9500 },
    {
      caption: 'Next the model produces “4.”. That matches the stop sequence, so generation **ends right there**, and the stop text itself is left out of the reply.',
      checkpoint: {
        prompt: 'The model is about to write “4.”, which is in the stop list. What does the app receive?',
        options: ['Four fruits, then the reply ends', 'Three fruits; “4.” is cut and not included', 'An error, because the stop sequence was hit'],
        answer: 1,
        explanation: 'A stop sequence ends generation the moment it would appear, and the matched text is not included. The app gets the three fruits, which is exactly what the stop was for.',
      },
      duration: 10500,
    },
    { caption: 'The response carries the **text**, a **finish reason** and **usage**: the input and output token counts you are billed for. Here the finish reason is “stop”: it ended on purpose.', duration: 10000 },
    { caption: 'With `max_tokens` set to 5, the reply is cut mid-word and the finish reason is **“length”**. Always check it: a length cut can be half an answer or broken data.', duration: 10000 },
    { caption: 'Interview answer: a request sends the model, the messages, a max_tokens cap and optional stop sequences. The response returns the text, a finish reason and token usage. Check the finish reason before trusting the text.', duration: 10500 },
  ],
  Scene,
});

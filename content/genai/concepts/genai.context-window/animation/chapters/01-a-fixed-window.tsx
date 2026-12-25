'use client';
import { Arrow, Box, Brace, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens ink · the context window accent · the user's question warning
 *   the model's reply success · overflow / failure danger
 * The 8-token window is a toy size and each word counts as one token, for readability.
 * Real windows hold thousands of tokens; the 8,000-token budget below is illustrative.
 */

const TOKENS = ['I', 'am', 'Ada', '.', 'I', 'love', 'green', 'tea', 'and', 'long', 'walks'];
const WINDOW = 8;
const TX = (i: number) => 80 + i * 84;
const TY = 260;
const FRAME_W = (WINDOW - 1) * 84 + 80 + 24;

// budget bar: 1 unit of width = 12 tokens (illustrative 8,000-token window)
const BAR_X = 100;
const BAR_Y = 330;
const px = (tokens: number) => tokens / 12;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tokenPart = s <= 3;
  const final = s === 6;
  const shown = s === 0 ? 4 : s === 1 ? WINDOW : TOKENS.length;
  const start = s >= 2 ? TOKENS.length - WINDOW : 0;
  const frameX = (TX(start) + TX(start + WINDOW - 1)) / 2;

  return (
    <>
      <SceneTitle sub="the most tokens a model can read at once">Context window</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the token row and the sliding window */}
        <Place show={tokenPart}>
          {TOKENS.slice(0, shown).map((t, i) => {
            const outside = i < start;
            return (
              <Box key={`t${i}`} x={TX(i)} y={TY} w={80} h={60} label={t} labelSize="sm" mono tone={outside ? 'faint' : 'ink'} opacity={outside ? 0.35 : 1} glow={s === 3 && t === 'Ada'} glowTone="danger" delay={s === 0 ? i * 0.15 : 0.1} />
            );
          })}
          <Label x={40} y={180} anchor="start" size="sm" tone="muted" show={s === 0}>
            text arrives as tokens (here: one word = one token)
          </Label>
        </Place>
        <Place show={tokenPart && s >= 1}>
          <Box x={frameX} y={TY} w={FRAME_W} h={100} fill="none" dashed tone="accent" strokeWidth="bold" />
          <Label x={frameX} y={TY - 75} size="sm" tone="accent" weight={650}>
            {`context window: ${WINDOW} tokens (toy size)`}
          </Label>
        </Place>
        <Brace x1={TX(0) - 40} x2={TX(start - 1) + 40} y={TY + 50} label="outside: invisible" tone="danger" show={tokenPart && s >= 2} delay={0.5} />

        {/* the question that needs the cut token */}
        <Place show={s === 3}>
          <Box x={frameX} y={500} w={220} h={70} label="model" tone="accent" fill="soft" />
          <Label x={190} y={430} size="sm" tone="warning" weight={650}>
            user: “What is my name?”
          </Label>
          <Arrow from={[frameX, TY + 60]} to={[frameX, 462]} tone="accent" label="only these 8 tokens" labelOffset={-130} />
          <Label x={frameX} y={600} size="sm" tone="success" weight={650} delay={1.2}>
            “I don’t know your name.”
          </Label>
        </Place>
        {s === 3 && <Travel key="ask" path={[[190, 470], [frameX - 140, 500]]} tone="warning" label="?" w={44} h={36} duration={1} delay={0.3} />}

        {/* budget: prompt + reply share the window */}
        <Place show={s === 4 || s === 5}>
          <Label x={BAR_X} y={BAR_Y - 80} anchor="start" size="sm" tone="muted">
            window: 8,000 tokens (illustrative)
          </Label>
          <Box x={BAR_X + px(8000) / 2} y={BAR_Y} w={px(8000)} h={90} fill="none" dashed tone="accent" strokeWidth="bold" />
        </Place>
        <Place show={s === 4}>
          <Box x={BAR_X + px(6500) / 2} y={BAR_Y} w={px(6500) - 8} h={70} tone="ink" fill="soft" label="prompt: 6,500 tokens" labelSize="sm" delay={0.3} />
          <Box x={BAR_X + px(6500) + px(1500) / 2} y={BAR_Y} w={px(1500) - 8} h={70} tone="success" fill="soft" label="reply" labelSize="sm" delay={0.8} glow glowTone="success" />
          <Label x={BAR_X + px(7250)} y={BAR_Y + 75} size="sm" tone="success" delay={1}>
            room left: 1,500
          </Label>
        </Place>
        <Place show={s === 5}>
          <Box x={BAR_X + px(9000) / 2} y={BAR_Y} w={px(9000) - 8} h={70} tone="danger" fill="soft" label="prompt: 9,000 tokens" labelSize="sm" />
          <Label x={BAR_X + px(8500)} y={BAR_Y - 70} size="sm" tone="danger" weight={650}>
            too long
          </Label>
          <Box x={280} y={540} w={380} h={130} tone="danger" fill="soft" delay={0.6} />
          <Label x={280} y={515} size="sm" weight={650} tone="danger" delay={0.6}>
            1 · rejected
          </Label>
          <Label x={280} y={560} size="sm" wrap={340} delay={0.6}>
            error: input is too long
          </Label>
          <Box x={720} y={540} w={380} h={130} tone="warning" fill="soft" delay={1.1} />
          <Label x={720} y={515} size="sm" weight={650} tone="warning" delay={1.1}>
            2 · truncated
          </Label>
          <Label x={720} y={560} size="sm" wrap={340} delay={1.1}>
            the oldest tokens are dropped
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={340} anchor="start" size="sm" weight={650}>
          Context window = most tokens read at once
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="accent">
          prompt + reply must fit inside it together
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="danger">
          outside the window = does not exist for the model
        </Label>
        <Label x={100} y={505} anchor="start" size="sm" tone="muted">
          too long → error, or the oldest tokens are dropped
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A fixed window of tokens',
  steps: [
    { caption: 'A large language model (LLM) reads text as **tokens**, small chunks of text. To keep it simple, each word here is one token.', duration: 7500 },
    { caption: 'The model can only see a fixed number of tokens at once. That limit is its **context window**. This toy window holds 8 tokens; real ones hold thousands.', duration: 9000 },
    { caption: 'Three more tokens arrive. The window cannot grow, so it now covers only the **newest 8**. “I am Ada” falls outside it.', duration: 9000 },
    {
      caption: 'The model answers from what is inside the window only. “Ada” is outside, so the name **does not exist** for it: it did not forget slowly, the word is simply not in its input.',
      checkpoint: {
        prompt: 'The user now asks “What is my name?”. Only the 8 tokens in the window reach the model. Can it answer?',
        options: ['Yes: it read “Ada” a moment ago', 'No: “Ada” is outside the window', 'Only if the question is short'],
        answer: 1,
        explanation: 'The model has no memory besides its input. “Ada” fell outside the window, so the model never sees it in this call.',
      },
      duration: 11000,
    },
    { caption: 'The window holds the prompt **and** the reply, because every reply token joins the same sequence. A 6,500-token prompt in an 8,000-token window leaves room for 1,500 reply tokens (illustrative numbers).', duration: 11000 },
    { caption: 'A 9,000-token prompt does not fit. Either the request is **rejected** with an error, or the app **truncates**: it drops the oldest tokens until the rest fits, so early details vanish.', duration: 11000 },
    { caption: 'Interview answer: the context window is the most tokens a model can read at once, prompt and reply together. Anything outside it does not exist for the model; an over-long input fails or loses its oldest tokens.', duration: 11000 },
  ],
  Scene,
});

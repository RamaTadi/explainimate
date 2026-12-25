'use client';
import { Fragment } from 'react';
import { Box, Cells, CodeBlock, Counter, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the model ink · input tokens info · output tokens accent · money warning
 *   the non-English split danger · counting advice success
 * Prices, token splits and counts are illustrative; every dollar figure is computed below.
 */

const IN_TOKS = ['Write', ' a', ' ha', 'iku', ' about', ' rain'];
const OUT_TOKS = ['Soft', ' drops', ' on', ' the', ' roof'];
const IN_PRICE = 3 / 1_000_000; // $ per input token (illustrative)
const OUT_PRICE = 15 / 1_000_000; // $ per output token (illustrative)
const BILL = { inTok: 1200, outTok: 400 };
const IN_COST = BILL.inTok * IN_PRICE; // 0.0036
const OUT_COST = BILL.outTok * OUT_PRICE; // 0.006
const TOTAL = IN_COST + OUT_COST; // 0.0096
const PER_DAY = TOTAL * 1_000_000; // 9,600
const usd = (v: number, d = 4) => `$${v.toFixed(d)}`;
const TURNS = [300, 600, 900, 1200]; // input tokens per chat turn when history is resent (illustrative)
const EN_TOKS = ['Where', ' is', ' the', ' nearest', ' train', ' station', '?'];
const HI_COUNT = 24; // illustrative

/** Chip layout: widths that fit the text, left to right. */
function layout(toks: readonly string[], x: number, gap = 10) {
  let cx = x;
  return toks.map((t) => {
    const w = Math.max(58, t.trim().length * 15 + 30);
    const mid = cx + w / 2;
    cx += w + gap;
    return { t: t.trim(), w, mid };
  });
}
const IN_L = layout(IN_TOKS, 60);
const OUT_L = layout(OUT_TOKS, 60);
const EN_L = layout(EN_TOKS, 60, 8);
const MODEL: [number, number] = [380, 400];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = c.during(0, 1);

  return (
    <>
      <SceneTitle sub="you pay for every token in and every token out">Tokens are the bill</SceneTitle>

      {/* request flow */}
      <Label x={60} y={190} anchor="start" size="sm" tone="info" weight={650} show={flow}>input tokens (your prompt)</Label>
      {flow &&
        IN_L.map((ch, i) => (
          <Fragment key={`in-${i}`}>
            <Box x={ch.mid} y={245} w={ch.w} h={50} label={ch.t} mono labelSize="sm" tone="info" fill="soft" delay={i * 0.1} />
            {s === 0 && <Travel path={[[ch.mid, 245], MODEL]} tone="info" w={22} h={22} absorb delay={0.8 + i * 0.25} duration={0.9} />}
          </Fragment>
        ))}
      <Box x={MODEL[0]} y={MODEL[1]} w={220} h={100} label="LLM" tone="ink" show={flow} glow={s === 1} glowTone="accent" />
      <Label x={60} y={505} anchor="start" size="sm" tone="accent" weight={650} show={s === 1}>output tokens (the reply), one at a time</Label>
      {s === 1 &&
        OUT_L.map((ch, i) => (
          <Fragment key={`out-${i}`}>
            <Travel path={[MODEL, [ch.mid, 565]]} tone="accent" w={22} h={22} absorb delay={0.3 + i * 0.7} duration={0.6} />
            <Box x={ch.mid} y={565} w={ch.w} h={50} label={ch.t} mono labelSize="sm" tone="accent" fill="soft" delay={0.9 + i * 0.7} />
          </Fragment>
        ))}
      <Counter x={830} y={300} value={IN_TOKS.length} size="xl" tone="info" label="INPUT TOKENS" show={flow} />
      <Counter x={830} y={470} value={s === 1 ? OUT_TOKS.length : 0} size="xl" tone="accent" label="OUTPUT TOKENS" delay={0.9} show={flow} />
      <Label x={830} y={640} size="xs" tone="faint" show={flow}>token splits illustrative</Label>

      {/* the bill */}
      <Table
        columns={['', 'tokens', 'price', 'cost']}
        rows={[
          ['input', BILL.inTok.toLocaleString('en-US'), '$3 / million', usd(IN_COST)],
          ['output', BILL.outTok.toLocaleString('en-US'), '$15 / million', usd(OUT_COST)],
          ['total', '', '', usd(TOTAL)],
        ]}
        x={60}
        y={180}
        colW={[160, 180, 280, 220]}
        rowH={56}
        highlightRows={{ 0: 'info', 1: 'accent', 2: 'warning' }}
        show={s === 2}
      />
      <CodeBlock
        x={60}
        y={430}
        w={880}
        code={'def cost(n_in, n_out, p_in=3e-6, p_out=15e-6):\n    return n_in * p_in + n_out * p_out\n\nprint(round(cost(1200, 400), 4))  # 0.0096'}
        highlight={[4]}
        highlightTone="warning"
        show={s === 2}
        delay={0.5}
      />
      <Label x={500} y={660} size="xs" tone="faint" show={s === 2}>prices are illustrative; real prices vary by model</Label>

      {/* scale */}
      <Counter x={500} y={240} value={s === 3 ? PER_DAY : 0} format={(v) => `$${Math.round(v).toLocaleString('en-US')}`} size="hero" tone="warning" label="PER DAY AT 1,000,000 REQUESTS" show={s === 3} />
      <Label x={60} y={390} anchor="start" size="sm" weight={650} show={s === 3} delay={0.8}>a chat resends its history every turn</Label>
      {s === 3 &&
        TURNS.map((n, i) => (
          <Meter key={i} x={60} y={450 + i * 66} w={620} h={20} value={n / 1400} tone="info" label={`turn ${i + 1}`} valueLabel={`${n.toLocaleString('en-US')} input tokens`} delay={1 + i * 0.35} />
        ))}

      {/* languages */}
      <Label x={60} y={200} anchor="start" size="sm" weight={650} show={c.during(4, 6)}>English</Label>
      <Label x={60} y={245} anchor="start" size="md" show={s === 4}>Where is the nearest train station?</Label>
      {c.during(5, 6) && EN_L.map((ch, i) => <Box key={`en-${i}`} x={ch.mid} y={250} w={ch.w} h={48} label={ch.t} mono labelSize="sm" tone="info" fill="soft" delay={i * 0.08} />)}
      <Label x={940} y={200} anchor="end" size="sm" weight={650} tone="info" show={c.during(5, 6)}>{`${EN_TOKS.length} tokens`}</Label>

      <Label x={60} y={360} anchor="start" size="sm" weight={650} show={c.during(4, 6)}>Hindi, same meaning</Label>
      <Label x={60} y={405} anchor="start" size="md" show={c.during(4, 6)}>निकटतम रेलवे स्टेशन कहाँ है?</Label>
      <Cells values={Array.from({ length: HI_COUNT }, () => '')} x={60} y={470} cell={30} gap={6} indices={false} highlight={Object.fromEntries(Array.from({ length: HI_COUNT }, (_, i) => [i, 'danger' as Tone]))} stagger={0.06} show={c.during(5, 6)} delay={0.6} />
      <Label x={940} y={360} anchor="end" size="sm" weight={650} tone="danger" show={c.during(5, 6)} delay={2}>{`about ${HI_COUNT} tokens`}</Label>
      <Label x={60} y={540} anchor="start" size="xs" tone="faint" show={c.during(5, 6)}>counts illustrative; they depend on the tokenizer</Label>

      {/* why */}
      <Label x={60} y={580} anchor="start" size="sm" weight={650} show={s === 6}>share of the tokenizer&apos;s training text (illustrative)</Label>
      <Meter x={60} y={640} w={400} h={20} value={0.85} tone="info" label="English" valueLabel="most" show={s === 6} />
      <Meter x={540} y={640} w={400} h={20} value={0.05} tone="danger" label="Hindi" valueLabel="little" show={s === 6} delay={0.3} />
      <Label x={500} y={705} size="sm" tone="muted" wrap={900} show={s === 6} delay={0.8}>few learned pieces → small chunks → more tokens, higher bill</Label>

      {/* counting */}
      {s === 7 &&
        [
          { t: 'Count with the same tokenizer the model uses', sub: 'each tokenizer splits text differently' },
          { t: 'Read the usage the response reports', sub: 'exact input and output token counts' },
          { t: 'Rough rule for English', sub: '1 token ≈ 4 characters ≈ ¾ of a word' },
        ].map((b, i) => <Box key={b.t} x={500} y={250 + i * 140} w={760} h={100} label={b.t} sub={b.sub} labelSize="sm" tone="success" fill="soft" delay={i * 0.4} />)}

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(8)}>
        Cost = input tokens × input price + output tokens × output price
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Output usually costs more. Count with the model&apos;s own tokenizer. Non-English text often needs more tokens, so it costs more.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The token meter',
  steps: [
    { caption: 'You send a prompt to an LLM API. Before the model sees it, the text is cut into **input tokens**: here 6 of them. The provider counts every one, because the model has to read every one.', duration: 11000 },
    { caption: 'The reply comes out one token at a time. Each **output token** needs a full run of the model, which is why output tokens usually cost more per token than input tokens.', duration: 12000 },
    { caption: 'So a bill is simple arithmetic: input tokens times the input price, plus output tokens times the output price. With illustrative prices, 1,200 input and 400 output tokens cost $0.0096.', duration: 12500 },
    { caption: 'Under a cent sounds like nothing. At a million requests a day it is $9,600 a day. And in a chat, every turn resends the whole history, so input tokens keep growing.', duration: 12000 },
    { caption: 'Now the same question in two languages: English and Hindi. Same meaning. Will they cost the same?', duration: 9000 },
    {
      caption: 'No. English splits into 7 tokens, mostly whole words. The Hindi sentence breaks into about 24 small pieces. Same meaning, more than three times the tokens, and more than three times the cost.',
      checkpoint: {
        prompt: 'The same question, in English and in Hindi. Which needs more tokens?',
        options: ['They need the same number', 'English', 'Hindi'],
        answer: 2,
        explanation: 'The tokenizer has few learned pieces for Hindi, so the sentence splits into many small tokens (counts here are illustrative).',
      },
      duration: 12500,
    },
    { caption: 'Why? The tokenizer learned its pieces from training text that was mostly English. Other scripts got few merged pieces, so their words fall apart into small chunks, sometimes single bytes. More tokens means a higher bill, a fuller context window and slower replies.', duration: 14000 },
    { caption: 'To count tokens, use the **same tokenizer the model uses**, because each one splits text its own way. The API response also reports the exact counts. For a quick English estimate: one token is about 4 characters.', duration: 12000 },
    { caption: 'Interview answer: APIs charge per token because the model\'s work grows with the token count. Input and output are priced separately, output usually higher. Count with the model\'s own tokenizer. Non-English text often needs more tokens, so it costs more.', duration: 13000 },
  ],
  Scene,
});

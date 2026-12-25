'use client';
import { Box, Counter, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw text ink · tokens cycle through info / success / warning / accent so neighbours differ
 *   the token being discussed glows · a problem (too long, unknown word) danger
 * The token splits are illustrative; every tokenizer splits a little differently.
 */

const TOKENS = ['Token', 'ization', '␣isn', "'t", '␣hard', '!'];
const CYCLE: readonly Tone[] = ['info', 'success', 'warning', 'accent'];
const tokW = (t: string) => 40 + t.length * 17;
const GAP = 14;
const ROW_Y = 300;
const totalW = TOKENS.reduce((a, t) => a + tokW(t), 0) + GAP * (TOKENS.length - 1);

function layout(gap: number) {
  let x = 500 - (TOKENS.reduce((a, t) => a + tokW(t), 0) + gap * (TOKENS.length - 1)) / 2;
  return TOKENS.map((t) => {
    const w = tokW(t);
    const cx = x + w / 2;
    x += w + gap;
    return { t, w, cx };
  });
}

const RARE = ['un', 'happ', 'iness'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const split = c.at(1);
  const laid = layout(split ? GAP : 0);
  const sentence = c.during(0, 5);
  const focus = c.pick<number[]>({ 0: [], 2: [4], 3: [0, 1], 4: [], 5: [] });

  return (
    <>
      <SceneTitle sub="an LLM reads chunks of text, not letters and not always words">What is a token</SceneTitle>

      {/* the raw sentence */}
      <Box x={500} y={ROW_Y} w={totalW - GAP * 5 + 20} h={70} label="Tokenization isn't hard!" labelSize="md" show={s === 0} />
      <Label x={500} y={ROW_Y - 70} size="xs" tone="faint" show={sentence}>{split ? 'the same text as tokens (illustrative split)' : 'raw text'}</Label>

      {/* the tokens */}
      {sentence &&
        split &&
        laid.map((k, i) => {
          const tone = CYCLE[i % CYCLE.length]!;
          const lit = focus.includes(i);
          return (
            <Box
              key={k.t}
              x={k.cx}
              y={ROW_Y}
              w={k.w}
              h={70}
              label={k.t}
              labelSize="md"
              mono
              tone={tone}
              fill="soft"
              glow={lit}
              glowTone={tone}
              opacity={focus.length && !lit ? 0.35 : 1}
              delay={s === 1 ? 0.3 + i * 0.12 : 0}
            />
          );
        })}
      <Label x={500} y={ROW_Y + 80} size="xs" tone="faint" show={s === 1} delay={1.2}>␣ marks a space</Label>

      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 1} delay={1.2}>coloured chunks: not always whole words</Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 2} delay={0.3}>a common word is one token, with its leading space</Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 3} delay={0.3}>a rarer, longer word is split into pieces the vocabulary has</Label>

      {/* checkpoint reveal: a rare word */}
      {s === 4 &&
        RARE.map((r, i) => (
          <Box key={r} x={360 + i * 140} y={500} w={130} h={64} label={r} labelSize="md" mono tone={CYCLE[i]!} fill="soft" glow={i === 1} glowTone={CYCLE[i]!} delay={0.3 + i * 0.2} />
        ))}
      <Label x={500} y={430} size="sm" tone="faint" show={s === 4}>unhappiness →</Label>
      <Label x={500} y={590} size="xs" tone="faint" show={s === 4} delay={1}>illustrative split</Label>

      {/* step 5: count */}
      <Counter x={330} y={500} value={s >= 5 ? 24 : 0} size="xl" tone="ink" label="CHARACTERS" show={s === 5} />
      <Counter x={670} y={500} value={s >= 5 ? 6 : 0} size="xl" tone="accent" label="TOKENS" show={s === 5} delay={0.4} />
      <Label x={500} y={640} size="sm" tone="muted" show={s === 5} delay={0.8}>English rule of thumb: 1 token ≈ 4 characters ≈ ¾ of a word</Label>

      {/* step 6: why chunks */}
      {[
        { t: 'letters', d: 'works for any text, but 24 steps for this sentence', tone: 'danger' as Tone },
        { t: 'whole words', d: 'short, but no list can hold every word and typo', tone: 'danger' as Tone },
        { t: 'tokens', d: 'common words whole, anything else from pieces', tone: 'success' as Tone },
      ].map((r, i) => (
        <Box key={r.t} x={500} y={250 + i * 140} w={760} h={110} label={r.t} sub={r.d} labelSize="md" tone={r.tone} fill="soft" glow={i === 2} glowTone="success" show={s === 6} delay={i * 0.35} />
      ))}

      {/* step 7: counted in tokens */}
      {['how much text it can read', 'the price of a request', 'how long a reply takes'].map((t, i) => (
        <Box key={t} x={500} y={250 + i * 120} w={640} h={90} label={t} sub="counted in tokens" labelSize="md" tone="accent" fill="soft" show={s === 7} delay={i * 0.3} />
      ))}

      {/* summary */}
      <Box x={500} y={420} w={860} h={290} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={330} size="md" weight={650} show={c.at(8)}>A token is a chunk of text</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        An LLM reads and writes tokens from a fixed vocabulary: often a common word with its space, sometimes part of a word or a punctuation mark.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Chunks, not words',
  steps: [
    { caption: 'Here is some text: "Tokenization isn\'t hard!" You see letters and words. An LLM sees neither. It sees **tokens**.', duration: 8500 },
    { caption: 'Before the model reads anything, the text is chopped into chunks from a fixed list the model knows, its **vocabulary**. Each chunk is a token. `␣` marks a space.', duration: 11500 },
    { caption: 'A common word like "hard" is a single token, and the space in front of it belongs to that token.', duration: 8000 },
    { caption: 'A rarer, longer word like "Tokenization" is not in the list whole, so it is split into pieces that are: `Token` + `ization`.', duration: 9500 },
    {
      caption: 'A rare word comes out as several pieces, here `un` + `happ` + `iness`. Every model splits a little differently, but the idea is the same.',
      checkpoint: {
        prompt: 'How might a rare word like "unhappiness" be tokenized?',
        options: ['Always exactly one token per word', 'Several smaller pieces', 'One token per letter'],
        answer: 1,
        explanation: 'Rare words are spelled from smaller pieces in the vocabulary. Single letters are only a last resort.',
      },
      duration: 10000,
    },
    { caption: '24 characters became 6 tokens. A rule of thumb for English: one token is about 4 characters, or three quarters of a word. 100 tokens is roughly 75 words.', duration: 11000 },
    { caption: 'Why chunks? Letters are too many steps. Whole words cannot cover every name and typo. Pieces get both: common words stay whole, and anything can be spelled.', duration: 11000 },
    { caption: 'So everything is counted in tokens: how much text the model can read at once, the price of a request, and how long a reply takes.', duration: 9000 },
    { caption: 'Interview answer: a token is the unit of text an LLM processes, a chunk from a fixed vocabulary. Often it is a common word with its space, sometimes part of a word or punctuation. In English it is about three quarters of a word.', duration: 12500 },
  ],
  Scene,
});

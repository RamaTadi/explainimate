'use client';
import { Fragment } from 'react';
import { Box, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   vocabulary table ink · subword tokens accent · byte tokens info
 *   the unknown marker danger · trade-off meters: tokens per text info, table size warning
 * Token ids and splits are illustrative; the emoji's 4 byte values are its real UTF-8 bytes.
 */

const LLAMA_BYTES = [240, 159, 166, 153]; // '🦙'.encode('utf-8')

const VOCAB_ROWS = [
  ['0 – 255', 'every single byte'],
  ['400', 'I'],
  ['1210', 'love'],
  ['5093', 'zor'],
  ['731', 'bl'],
  ['2264', 'ax'],
  ['…', '…'],
];

/** A row of token chips with widths that fit their text. */
function Chips({ toks, x, y, tone, show = true, delay = 0 }: { toks: readonly string[]; x: number; y: number; tone: (t: string, i: number) => Tone; show?: boolean; delay?: number }) {
  let cx = x;
  return (
    <>
      {toks.map((t, i) => {
        const w = Math.max(56, t.length * 15 + 26);
        const mid = cx + w / 2;
        cx += w + 8;
        return <Box key={`${t}-${i}`} x={mid} y={y} w={w} h={52} label={t} mono labelSize="sm" tone={tone(t, i)} fill="soft" show={show} delay={delay + i * 0.12} />;
      })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = c.during(0, 4);
  const hl: Record<number, Tone> = c.pick<Record<number, Tone>>({ 0: {}, 2: { 1: 'accent', 2: 'accent', 3: 'accent', 4: 'accent', 5: 'accent' }, 3: { 0: 'info' }, 5: {} });

  return (
    <>
      <SceneTitle sub="a fixed list of tokens, with bytes as the safety net">Vocabulary</SceneTitle>

      <Table columns={['id', 'token']} rows={VOCAB_ROWS} x={40} y={190} colW={[130, 290]} rowH={52} highlightRows={hl} label="vocabulary (fixed after training)" show={table} />
      <Label x={250} y={640} size="xs" tone="faint" show={table}>ids are illustrative</Label>

      {/* input */}
      <Label x={500} y={200} anchor="start" size="sm" tone="muted" show={c.during(1, 4)}>input text</Label>
      <Label x={500} y={245} anchor="start" size="md" mono weight={650} show={c.during(1, 4)}>I love zorblax 🦙</Label>

      {/* word-level */}
      <Label x={500} y={320} anchor="start" size="sm" weight={650} tone="danger" show={s === 1}>whole-word tokenizer</Label>
      <Chips toks={['I', 'love', '[UNK]', '[UNK]']} x={500} y={380} tone={(t) => (t === '[UNK]' ? 'danger' : 'muted')} show={s === 1} delay={0.3} />
      <Label x={500} y={470} anchor="start" size="sm" tone="danger" wrap={460} show={s === 1} delay={0.9}>
        every unknown word becomes the same [UNK] token: its meaning is lost
      </Label>

      {/* subword */}
      <Label x={500} y={320} anchor="start" size="sm" weight={650} tone="accent" show={c.during(2, 4)}>subword tokenizer</Label>
      <Chips toks={['I', 'love', 'zor', 'bl', 'ax']} x={500} y={380} tone={(t, i) => (i >= 2 ? 'accent' : 'muted')} show={c.during(2, 4)} delay={0.3} />

      {/* bytes */}
      <Label x={500} y={470} anchor="start" size="sm" tone="info" wrap={460} show={c.during(3, 4)}>🦙 has no subword piece: it falls back to its 4 bytes</Label>
      <Chips toks={LLAMA_BYTES.map(String)} x={500} y={540} tone={() => 'info'} show={c.during(3, 4)} delay={0.6} />

      <Box x={740} y={640} w={460} h={64} tone="success" fill="soft" label="worst case: more tokens, not [UNK]" labelSize="sm" glow glowTone="success" show={s === 4} delay={0.2} />

      {/* trade-off */}
      {c.during(5, 6) &&
        [
          { x: 60, title: 'small vocabulary', seq: 0.85, seqL: 'many', tab: 0.2, tabL: 'small' },
          { x: 540, title: 'large vocabulary', seq: 0.3, seqL: 'few', tab: 0.85, tabL: 'big' },
        ].map((v, i) => (
          <Fragment key={v.title}>
            <Label x={v.x} y={230} anchor="start" size="md" weight={650} delay={i * 0.4}>{v.title}</Label>
            <Meter x={v.x} y={330} w={400} h={22} value={v.seq} tone="info" label="tokens per text" valueLabel={v.seqL} delay={0.3 + i * 0.4} />
            <Meter x={v.x} y={450} w={400} h={22} value={v.tab} tone="warning" label="token table size" valueLabel={v.tabL} delay={0.6 + i * 0.4} />
          </Fragment>
        ))}
      <Label x={500} y={570} size="sm" tone="muted" wrap={820} show={c.during(5, 6)} delay={1.2}>
        Fewer tokens = more text fits and runs faster. But every token needs its own row of learned numbers, and the model must score every token at each step.
      </Label>
      <Label x={500} y={660} size="sm" weight={650} wrap={820} show={s === 6}>
        Real vocabularies: tens of thousands to a few hundred thousand tokens
      </Label>

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(7)}>
        The vocabulary is fixed, and it contains every byte
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Unseen text splits into subwords or bytes, never an unknown marker. Its size trades sequence length against model size.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Nothing is out of vocabulary',
  steps: [
    { caption: 'A tokenizer\'s **vocabulary** is a fixed table: every token it knows, each with an id number. It is built once, during tokenizer training, and never grows while the model is used.', duration: 10500 },
    { caption: 'So what happens to text the table does not contain? Older tokenizers stored whole words. "zorblax" and the emoji were not in the list, so both became the same **unknown token**, `[UNK]`. Their meaning was simply thrown away.', duration: 13000 },
    { caption: 'A subword tokenizer splits the invented word into pieces it does know: `zor`, `bl`, `ax`. The model still sees the word, just as three tokens instead of one.', duration: 10500 },
    {
      caption: 'Computers store all text as **bytes**, numbers from 0 to 255. Modern vocabularies include all 256 single bytes. The emoji has no subword piece, so it falls back to its 4 bytes.',
      checkpoint: {
        prompt: 'The llama emoji has no matching piece in the vocabulary. What does a modern tokenizer do with it?',
        options: ['Replace it with [UNK]', 'Drop it from the text', 'Split it into byte tokens'],
        answer: 2,
        explanation: 'Every possible byte is in the vocabulary, so any text can always be written as byte tokens. Nothing is lost.',
      },
      duration: 12000,
    },
    { caption: 'That is why there is no **out-of-vocabulary** text any more. The worst case for unusual text is that it costs more tokens, never that it becomes unknown.', duration: 9500 },
    { caption: 'How big should the vocabulary be? A small one splits text into many tokens. A large one gives fewer tokens, but the model needs one row of learned numbers per token and must score every token when it predicts the next one.', duration: 14000 },
    { caption: 'Real tokenizers pick a middle ground: tens of thousands up to a few hundred thousand tokens. Larger vocabularies help most with many languages and code.', duration: 10000 },
    { caption: 'Interview answer: the vocabulary is the fixed list of tokens a tokenizer knows. Because it includes every byte, unseen words split into subwords or bytes instead of an unknown token. A bigger vocabulary means shorter sequences but a bigger model.', duration: 12500 },
  ],
  Scene,
});

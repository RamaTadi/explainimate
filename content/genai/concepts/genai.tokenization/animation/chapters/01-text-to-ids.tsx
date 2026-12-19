'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   text ink · tokenizer and vocabulary info · token ids accent
 *   the LLM success · a mismatch danger
 * Token ids are illustrative (a toy vocabulary); the Python shown runs as printed.
 */

const TOKENS = ['Feed', '␣the', '␣cat', '␣and', '␣the', '␣dog'];
const IDS = [9984, 262, 3797, 290, 262, 3290];
const VOCAB: readonly (readonly [number, string])[] = [
  [13, '.'],
  [262, '␣the'],
  [290, '␣and'],
  [3290, '␣dog'],
  [3797, '␣cat'],
  [9984, 'Feed'],
];
const rowOf = (t: string) => VOCAB.findIndex((r) => r[1] === t);

const TOK_Y = 250;
const ID_Y = 335;
const tokX = (i: number) => 120 + i * 112;
const TABLE = { x: 610, y: 422, rowH: 40 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lookup = c.during(2, 5);
  const shown = c.pick<number>({ 0: 0, 3: 6 });
  const dup = s === 4;

  const vocabHl: Record<number, Tone> = {};
  if (s === 3) TOKENS.forEach((t) => (vocabHl[rowOf(t)] = 'accent'));
  if (dup) vocabHl[rowOf('␣the')] = 'accent';
  if (s === 6) vocabHl[0] = 'accent';

  return (
    <>
      <SceneTitle sub="split into tokens, then look up each token's number">Text to token ids</SceneTitle>

      {/* step 0: the pipeline */}
      {['text', 'tokenizer', 'token ids', 'LLM'].map((t, i) => (
        <Box key={t} x={140 + i * 240} y={380} w={190} h={80} label={t} labelSize="md" tone={(['ink', 'info', 'accent', 'success'] as Tone[])[i]} fill={i === 0 ? 'surface' : 'soft'} show={s === 0} delay={i * 0.25} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[235 + i * 240, 380]} to={[285 + i * 240, 380]} tone="faint" show={s === 0} delay={0.2 + i * 0.25} />
      ))}
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 0} delay={1}>a neural network only computes with numbers</Label>

      {/* step 1: the text splits into tokens */}
      <Box x={430} y={TOK_Y} w={560} h={64} label="Feed the cat and the dog" labelSize="md" show={s === 1} />
      {c.during(1, 5) &&
        TOKENS.map((t, i) => (
          <Box
            key={`t-${i}`}
            x={tokX(i)}
            y={s === 1 ? TOK_Y + 90 : TOK_Y}
            w={100}
            h={56}
            label={t}
            labelSize="sm"
            mono
            glow={dup && (i === 1 || i === 4)}
            glowTone="accent"
            delay={s === 1 ? 0.5 + i * 0.12 : 0}
          />
        ))}
      <Label x={60} y={TOK_Y - 48} anchor="start" size="xs" tone="faint" show={c.during(2, 5)}>tokens</Label>

      {/* steps 2–5: the vocabulary table and the lookup */}
      <Table
        columns={['id', 'token']}
        rows={[...VOCAB.map(([id, t]) => [id, t] as const), ['…', 'many more']]}
        x={TABLE.x}
        y={TABLE.y}
        colW={[120, 230]}
        rowH={TABLE.rowH}
        label="vocabulary"
        highlightRows={vocabHl}
        show={lookup || s === 6}
      />
      {s === 3 &&
        TOKENS.map((t, i) => (
          <Travel
            key={`look-${i}`}
            path={[[tokX(i), TOK_Y + 28], [tokX(i), 380], [TABLE.x - 20, TABLE.y + TABLE.rowH * (rowOf(t) + 1.5)]]}
            label={t}
            tone="info"
            w={90}
            size="xs"
            delay={i * 0.35}
            duration={0.9}
            absorb
          />
        ))}
      {c.during(3, 5) &&
        IDS.map((id, i) => (
          <Box
            key={`id-${i}`}
            x={tokX(i)}
            y={ID_Y}
            w={100}
            h={50}
            label={String(id)}
            labelSize="sm"
            mono
            tone="accent"
            fill="soft"
            glow={dup && (i === 1 || i === 4)}
            show={i < shown}
            delay={s === 3 ? 1.1 + i * 0.35 : 0}
          />
        ))}
      <Label x={60} y={ID_Y - 42} anchor="start" size="xs" tone="faint" show={c.during(3, 5)}>ids</Label>
      <Label x={300} y={440} size="sm" tone="accent" wrap={500} show={dup} delay={0.4}>same token, same id: an id names a vocabulary row, not a position</Label>

      {/* step 5: the model gets only numbers */}
      <Label x={60} y={460} anchor="start" size="xs" tone="faint" show={s === 5}>what the LLM receives</Label>
      <Cells values={IDS} x={30} y={520} cell={92} gap={2} indices={false} highlight={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent', 4: 'accent', 5: 'accent' }} show={s === 5} />
      <Travel key={`in-${s}`} path={[[300, 570], [300, 640]]} label="ids" tone="accent" w={80} show={s === 5} delay={0.6} duration={0.8} absorb />
      <Box x={300} y={680} w={200} h={64} label="LLM" tone="success" fill="soft" show={s === 5} />

      {/* step 6: decoding, id back to text */}
      <Box x={180} y={300} w={200} h={80} label="LLM" tone="success" fill="soft" show={s === 6} />
      <Travel key={`out-${s}`} path={[[280, 300], [TABLE.x - 20, TABLE.y + TABLE.rowH * 1.5]]} label="next id: 13" tone="accent" w={140} size="xs" show={s === 6} duration={1} absorb />
      <Box x={330} y={560} w={460} h={64} label="Feed the cat and the dog." labelSize="md" show={s === 6} delay={1.4} glow />
      <Label x={330} y={630} size="xs" tone="faint" show={s === 6} delay={1.4}>id 13 decodes to "."</Label>

      {/* step 7: the toy tokenizer in code, and the matched pair */}
      <CodeBlock
        x={60}
        y={170}
        w={880}
        size="xs"
        lineH={38}
        code={'vocab = {"Feed": 9984, " the": 262, " cat": 3797,\n         " and": 290, " dog": 3290}\ntokens = ["Feed", " the", " cat", " and", " the", " dog"]\nids = [vocab[t] for t in tokens]\nprint(ids)   # [9984, 262, 3797, 290, 262, 3290]\nback = {i: t for t, i in vocab.items()}\nprint("".join(back[i] for i in ids))   # Feed the cat and the dog'}
        highlight={[5, 7]}
        show={s === 7}
      />
      <Box x={500} y={560} w={700} h={84} label="a model and its tokenizer are a matched pair" sub="ids from another tokenizer mean something else" labelSize="sm" tone="danger" fill="soft" show={s === 7} delay={0.6} />

      {/* summary */}
      <Box x={500} y={420} w={860} h={290} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={330} size="md" weight={650} show={c.at(8)}>Text in, numbers out</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        The tokenizer splits text into tokens and maps each to its id in a fixed vocabulary. The LLM reads and writes ids; decoding turns them back into text.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Text to token ids',
  steps: [
    { caption: 'A neural network only computes with numbers. So before an LLM sees your text, a program called the **tokenizer** turns it into a list of numbers.', duration: 9500 },
    { caption: 'Step one: **split**. "Feed the cat and the dog" becomes six tokens, the chunks the model reads. `␣` marks a space that belongs to the token.', duration: 10000 },
    { caption: 'The tokenizer has a **vocabulary**: a fixed list of every token it knows, each with its row number. Real ones have tens of thousands of rows; six are shown.', duration: 10500 },
    { caption: 'Step two: **look up**. Each token is found in the vocabulary and replaced by its **token id**, its row number. The ids here are illustrative.', duration: 11000 },
    {
      caption: 'Both copies of `␣the` get **262**. An id names a vocabulary entry, not a position in the sentence.',
      checkpoint: {
        prompt: '`␣the` appears twice in the sentence. What ids do the two copies get?',
        options: ['Two different ids, one per position', 'The same id both times', 'The second copy is dropped'],
        answer: 1,
        explanation: 'The lookup only depends on the token itself, so every `␣the` becomes 262.',
      },
      duration: 9500,
    },
    { caption: 'This list of numbers is all the model receives. The text itself never goes in.', duration: 7500 },
    { caption: 'The model\'s output is an id too: the next token. **Decoding** runs the lookup backwards, id to token, and joins the pieces into readable text.', duration: 10000 },
    { caption: 'The same idea in a few lines of Python. The vocabulary is fixed before training, and the model learns what each id means, so each model must use its own tokenizer.', duration: 12000 },
    { caption: 'Interview answer: tokenization converts text into numbers. The tokenizer splits text into tokens from a fixed vocabulary and maps each to its id. The model reads and writes ids, and decoding maps them back to text.', duration: 12500 },
  ],
  Scene,
});

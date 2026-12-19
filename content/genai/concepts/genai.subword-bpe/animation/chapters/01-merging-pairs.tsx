'use client';
import { Fragment } from 'react';
import { BarChart, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens in a word ink · the pair being merged / new token accent
 *   vocabulary strip info · unknown / too long danger · the result success
 * The tiny training corpus is illustrative; every count and merge below is computed from it.
 */

const CORPUS: readonly { word: string; count: number }[] = [
  { word: 'low', count: 5 },
  { word: 'lowest', count: 2 },
  { word: 'newer', count: 6 },
  { word: 'wider', count: 3 },
];

/** Apply one merge (a + b → ab) to a token list. */
function mergeOnce(tokens: readonly string[], a: string, b: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (i < tokens.length - 1 && tokens[i] === a && tokens[i + 1] === b) {
      out.push(a + b);
      i++;
    } else out.push(tokens[i]!);
  }
  return out;
}

/** Pair counts weighted by word frequency, most frequent first (ties keep first-seen order). */
function pairCounts(rows: readonly string[][]): [string, string, number][] {
  const m = new Map<string, [string, string, number]>();
  rows.forEach((t, r) => {
    for (let i = 0; i < t.length - 1; i++) {
      const k = `${t[i]}|${t[i + 1]}`;
      const e = m.get(k) ?? [t[i]!, t[i + 1]!, 0];
      e[2] += CORPUS[r]!.count;
      m.set(k, e);
    }
  });
  return [...m.values()].sort((x, y) => y[2] - x[2]);
}

// Run three BPE merges and keep every intermediate state.
const STAGES: { rows: string[][]; pairs: [string, string, number][]; merged?: string }[] = [];
let rows = CORPUS.map((w) => [...w.word]);
const LETTERS = [...new Set(CORPUS.map((w) => w.word).join(''))].sort();
const MERGES: string[] = [];
for (let k = 0; k <= 3; k++) {
  const pairs = pairCounts(rows);
  STAGES.push({ rows, pairs, merged: MERGES[k - 1] });
  const [a, b] = pairs[0]!;
  MERGES.push(a + b);
  rows = rows.map((t) => mergeOnce(t, a, b));
}
const totalTokens = (rs: readonly string[][]) => rs.reduce((s, t, i) => s + t.length * CORPUS[i]!.count, 0);

// The unseen word "lower", with the learned merges applied in order.
const UNSEEN: string[][] = [[...'lower']];
for (const m of MERGES.slice(0, 3)) {
  const last = UNSEEN[UNSEEN.length - 1]!;
  const i = last.findIndex((t, j) => j < last.length - 1 && t + last[j + 1] === m);
  UNSEEN.push(i < 0 ? last : mergeOnce(last, last[i]!, last[i + 1]!));
}

const CELL = 52;
const ROW_Y = [240, 330, 420, 510];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // step → corpus stage (0 = characters, k = after k merges)
  const stage = c.pick({ 1: 0, 3: 1, 4: 2, 5: 3 });
  const st = STAGES[stage]!;
  const corpus = c.during(1, 7);
  const vocab = [...LETTERS, ...MERGES.slice(0, stage)];
  const nextPair = st.pairs[0]!;

  return (
    <>
      <SceneTitle sub="merge the most frequent pair, again and again">Byte pair encoding</SceneTitle>

      {/* hook: three ways to split a word */}
      {c.during(0, 0) &&
        [
          { name: 'whole words', vals: ['[UNK]'], tone: 'danger' as const, note: 'never seen in training → unknown' },
          { name: 'characters', vals: [...'lower'], tone: 'warning' as const, note: '5 tokens: sequences get long' },
          { name: 'subwords', vals: ['low', 'er'], tone: 'success' as const, note: 'known pieces, few tokens' },
        ].map((r, i) => (
          <Fragment key={r.name}>
            <Label x={60} y={250 + i * 140} anchor="start" size="sm" weight={650} tone={r.tone} delay={i * 0.5}>{r.name}</Label>
            <Cells values={r.vals} x={260} y={250 + i * 140} cell={r.vals[0]!.length > 3 ? 110 : 64} indices={false} highlight={Object.fromEntries(r.vals.map((_, j) => [j, r.tone]))} delay={i * 0.5} />
            <Label x={640} y={250 + i * 140} anchor="start" size="sm" tone="muted" wrap={330} delay={i * 0.5 + 0.3}>{r.note}</Label>
          </Fragment>
        ))}

      {/* training corpus */}
      {corpus && (
        <Label x={60} y={175} anchor="start" size="sm" weight={650} tone="muted">training text (word × how often)</Label>
      )}
      {corpus &&
        st.rows.map((t, r) => (
          <Fragment key={CORPUS[r]!.word}>
            <Cells
              values={t}
              keys={t.map((tok, j) => `${tok}-${t.slice(0, j).join('').length}`)}
              x={60}
              y={ROW_Y[r]!}
              cell={CELL}
              indices={false}
              highlight={Object.fromEntries(t.map((tok, j) => [j, st.merged && tok === st.merged ? 'accent' : undefined]).filter((e) => e[1])) as Record<number, 'accent'>}
            />
            <Label x={420} y={ROW_Y[r]!} anchor="start" size="sm" mono tone="muted">{`×${CORPUS[r]!.count}`}</Label>
          </Fragment>
        ))}

      {/* pair counts */}
      <BarChart
        x={530}
        y={220}
        w={420}
        h={230}
        max={10}
        yLabel="adjacent pairs, counted × word frequency"
        bars={st.pairs.slice(0, 4).map((p, i) => ({ label: `${p[0]} + ${p[1]}`, value: p[2], tone: i === 0 ? 'accent' : undefined }))}
        show={c.during(2, 5)}
      />
      <Label x={740} y={540} size="sm" weight={650} tone="accent" show={c.during(2, 5)}>
        {`next merge: ${nextPair[0]} + ${nextPair[1]} → ${nextPair[0] + nextPair[1]}`}
      </Label>

      {/* token total */}
      <Label x={60} y={580} anchor="start" size="sm" mono tone={stage ? 'success' : 'muted'} show={c.during(1, 6)}>
        {`tokens in the training text: ${totalTokens(st.rows)}`}
      </Label>

      {/* vocabulary strip */}
      <Cells values={vocab} keys={vocab} x={60} y={670} cell={46} indices={false} label={`vocabulary: ${vocab.length} tokens`} highlight={stage ? { [vocab.length - 1]: 'accent' } : {}} show={c.during(1, 7)} />

      {/* rules, step 6 */}
      <Box x={740} y={330} w={420} h={200} tone="info" fill="soft" show={s === 6} />
      <Label x={740} y={330} size="sm" wrap={380} show={s === 6} delay={0.2}>
        Keep merging until the vocabulary reaches a chosen size. Real tokenizers do tens of thousands of merges. The ordered merge list is the tokenizer.
      </Label>

      {/* unseen word */}
      {s === 7 && <Label x={740} y={180} size="sm" weight={650} tone="success">new word: "lower"</Label>}
      {s === 7 &&
        UNSEEN.map((t, i) => (
          <Fragment key={i}>
            <Cells values={t} x={560} y={240 + i * 90} cell={CELL} indices={false} highlight={i === UNSEEN.length - 1 ? Object.fromEntries(t.map((_, j) => [j, 'success'])) as Record<number, 'success'> : {}} delay={i * 0.7} />
            {i > 0 && (
              <Label x={950} y={240 + i * 90} anchor="end" size="xs" mono tone="accent" delay={i * 0.7}>{`apply ${MERGES[i - 1]}`}</Label>
            )}
          </Fragment>
        ))}

      {/* interview answer */}
      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(8)}>
        BPE: start from characters, merge the most frequent pair, repeat
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Common words become single tokens; rare and new words split into known pieces instead of becoming unknown.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Merging the most frequent pair',
  steps: [
    { caption: 'How should a tokenizer cut "lower"? Whole words fail on any word missing from the list: it becomes an unknown marker, `[UNK]`. Single characters always work but make texts very long. **Subwords** sit in between: frequent chunks such as `low` and `er`.', duration: 13000 },
    { caption: '**BPE** (byte pair encoding) learns those chunks from training text. Start with every word split into single characters. The starting vocabulary, the list of all known tokens, is just the 10 letters.', duration: 11000 },
    { caption: 'Count every pair of neighbouring tokens, weighted by how often the word appears. `e` + `r` appears in "newer" (6 times) and "wider" (3 times): 9 in total, the most of any pair.', duration: 12000 },
    { caption: 'Merge it: every `e r` becomes one token, `er`, and `er` joins the vocabulary. The training text now needs fewer tokens. Then count the pairs again.', duration: 11000 },
    { caption: 'Next, `l` + `o` (7 times) merges into `lo`. When two pairs tie, the tokenizer breaks the tie with a fixed rule; here, the first one found wins.', duration: 10500 },
    { caption: 'Then `lo` + `w` becomes `low`. Each merge adds one token to the vocabulary and makes the text shorter: from 72 tokens down to 49.', duration: 10500 },
    { caption: 'Real tokenizers keep going for tens of thousands of merges. The result is two things: a vocabulary and the **ordered list of merges**. That list is the recipe for splitting any new text.', duration: 11000 },
    {
      caption: 'Now a word never seen in training: "lower". Start from letters and apply the merges in the order they were learned: `er`, then `lo`, then `low`. It ends as `low` + `er`, two known tokens.',
      checkpoint: {
        prompt: 'Training never saw "lower". What does this tokenizer turn it into?',
        options: ['One unknown token [UNK]', 'low + er', 'l + o + w + e + r'],
        answer: 1,
        explanation: 'The learned merges still apply: l o w e r → l o w er → lo w er → low er. Unseen words break into known pieces.',
      },
      duration: 13000,
    },
    { caption: 'Interview answer: BPE starts from characters and repeatedly merges the most frequent neighbouring pair into a new token. Common words become one token, rare or new words split into known subword pieces, so texts stay short and new words are still readable.', duration: 12500 },
  ],
  Scene,
});

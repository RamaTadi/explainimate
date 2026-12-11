'use client';
import { Box, Label, Matrix, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   documents ink · vocabulary columns info · counts (bag of words) ink
 *   the everywhere-word "the" danger · rare, distinctive words success · IDF weights accent
 */

const DOCS = ['the cat chased the dog', 'the dog chased the cat', 'the bird slept'];
const VOCAB = ['the', 'cat', 'dog', 'chased', 'bird', 'slept'];
// counts, document frequency and IDF = ln(3 / df), computed in Python
const COUNTS = [
  [2, 1, 1, 1, 0, 0],
  [2, 1, 1, 1, 0, 0],
  [1, 0, 0, 0, 1, 1],
];
const DF = [3, 2, 2, 2, 1, 1];
const IDF = [0, 0.41, 0.41, 0.41, 1.1, 1.1];
const TFIDF = COUNTS.map((r) => r.map((v, j) => Math.round(v * IDF[j]! * 100) / 100));

const MX = 400;
const MY = 360;
const CELL = 90;
const colC = (j: number) => MX + j * CELL + CELL / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const weighted = s >= 5;
  const data = weighted ? TFIDF : COUNTS;
  const fmt = (v: number | string) => (typeof v === 'number' ? (weighted ? (v === 0 ? '0' : v.toFixed(2)) : String(v)) : v);

  return (
    <>
      <SceneTitle sub="count words, then weigh them by rarity">Bag of words and TF-IDF</SceneTitle>

      {DOCS.map((d, i) => (
        <Label key={d} x={90} y={180 + i * 44} anchor="start" size="sm" mono tone={s === 3 && i < 2 ? 'accent' : 'ink'} delay={i * 0.2}>
          {`d${i + 1}: ${d}`}
        </Label>
      ))}

      {/* vocabulary */}
      <Place show={s >= 1}>
        {VOCAB.map((w, j) => (
          <Label key={w} x={colC(j)} y={MY - 26} size="sm" mono weight={650} tone={j === 0 && s >= 4 ? 'danger' : j >= 4 && s >= 4 ? 'success' : 'info'} delay={j * 0.12}>
            {w}
          </Label>
        ))}
      </Place>
      {s === 1 && VOCAB.map((w, j) => <Travel key={`v${w}`} path={[[160 + j * 40, 230], [colC(j), MY - 26]]} label={w} tone="info" w={90} size="xs" delay={j * 0.12} duration={0.9} absorb />)}

      {/* the matrix */}
      <Place show={s >= 2}>
        {DOCS.map((_, i) => (
          <Label key={i} x={MX - 20} y={MY + i * CELL + CELL / 2} anchor="end" size="sm" mono tone={s === 3 && i < 2 ? 'accent' : 'muted'}>{`d${i + 1}`}</Label>
        ))}
        <Matrix
          data={data}
          x={MX}
          y={MY}
          cell={CELL}
          format={fmt}
          rowHighlight={s === 3 ? { 0: 'accent', 1: 'accent' } : {}}
          colHighlight={s >= 4 ? { 0: 'danger', 4: 'success', 5: 'success' } : {}}
        />
      </Place>
      <Label x={MX + 3 * CELL} y={MY + 3 * CELL + 50} size="sm" tone="muted" show={s === 2} delay={0.6}>
        one row per document, one column per word: counts only
      </Label>
      <Label x={MX + 3 * CELL} y={MY + 3 * CELL + 50} size="sm" tone="accent" weight={650} wrap={560} show={s === 3}>
        opposite meanings, identical rows: order is lost
      </Label>

      {/* IDF row */}
      <Place show={s === 4}>
        <Label x={MX - 20} y={MY + 3 * CELL + 40} anchor="end" size="sm" mono tone="accent">docs</Label>
        <Label x={MX - 20} y={MY + 3 * CELL + 86} anchor="end" size="sm" mono tone="accent">IDF</Label>
        {VOCAB.map((w, j) => (
          <g key={w}>
            <Label x={colC(j)} y={MY + 3 * CELL + 40} size="sm" mono tone="muted" delay={0.3 + j * 0.1}>{`${DF[j]}/3`}</Label>
            <Label x={colC(j)} y={MY + 3 * CELL + 86} size="sm" mono weight={650} tone={j === 0 ? 'danger' : j >= 4 ? 'success' : 'accent'} delay={0.9 + j * 0.1}>
              {IDF[j]!.toFixed(2)}
            </Label>
          </g>
        ))}
      </Place>
      <Box x={765} y={210} w={420} h={84} label="IDF = log(3 / docs with the word)" labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={0.2} />
      <Box x={765} y={210} w={420} h={84} label="TF-IDF = count × IDF" labelSize="sm" tone="accent" fill="soft" show={s === 5} glow />
      <Label x={MX + 3 * CELL} y={MY + 3 * CELL + 50} size="sm" tone="success" weight={650} wrap={560} show={s === 5} delay={0.8}>
        &quot;the&quot; drops to 0; bird and slept now stand out
      </Label>

      {/* other limits */}
      <Place show={s >= 6}>
        <Label x={500} y={MY + 3 * CELL + 40} size="sm" tone="danger">car ≠ automobile: meaning is lost</Label>
        <Label x={500} y={MY + 3 * CELL + 82} size="sm" tone="danger" delay={0.3}>real vocabularies: tens of thousands of mostly-zero columns</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Count, then weigh',
  steps: [
    { caption: 'Three tiny documents. A model needs numbers, not words. The simplest idea: **count the words**.', duration: 6500 },
    { caption: 'First collect every distinct word into a **vocabulary**. Each vocabulary word becomes one column, one feature.', duration: 7500 },
    { caption: 'Now each document becomes a row: how many times each word appears in it. This is **bag of words**, as if the words were shaken in a bag and counted.', duration: 9000 },
    {
      caption: 'd1 and d2 mean opposite things, the cat chasing or being chased, yet their rows are **identical**. Bag of words throws word order away.',
      checkpoint: {
        prompt: 'd1 is "the cat chased the dog", d2 is "the dog chased the cat". How do their bag-of-words rows compare?',
        options: ['Completely different', 'Identical', 'They differ only in the "chased" column'],
        answer: 1,
        explanation: 'Both use exactly the same words the same number of times. Counting ignores order, so the rows match.',
      },
      duration: 9000,
    },
    { caption: '"the" has the biggest counts but says nothing about the topic: it is in every document. **IDF**, inverse document frequency, measures rarity: log(documents ÷ documents containing the word). "the" gets log(3/3) = 0.', duration: 12000 },
    { caption: '**TF-IDF** multiplies each count (the term frequency, TF) by the word\'s IDF. "the" drops to zero, and words frequent here but rare elsewhere, like bird and slept, now stand out.', duration: 11000 },
    { caption: 'Both methods share limits: word order is lost, meaning is lost (car and automobile are unrelated columns), and real vocabularies make long rows of mostly zeros. Still, TF-IDF is a strong, fast baseline.', duration: 11000 },
    { caption: 'Interview answer: bag of words makes one count column per vocabulary word and ignores order. TF-IDF multiplies each count by log(documents ÷ documents containing the word), so common words shrink and distinctive ones stand out.', duration: 11000 },
  ],
  Scene,
});

'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   documents ink · words (tokens) accent · the index info
 *   a query in flight warning · the matching result success · a full scan danger
 * Documents and words are illustrative.
 */

const DOCS = ['Red car for sale', 'Fast car, low price', 'Red bike for sale'];
const DOC_Y = [230, 330, 430];
const INDEX: [string, string][] = [
  ['bike', '3'],
  ['car', '1, 2'],
  ['fast', '2'],
  ['for', '1, 3'],
  ['low', '2'],
  ['price', '2'],
  ['red', '1, 3'],
  ['sale', '1, 3'],
];
const ROW_OF = (w: string) => INDEX.findIndex(([k]) => k === w);
const IX_X = 520;
const IX_Y = 190;
const IX_ROW = 50;
const ixRowY = (i: number) => IX_Y + IX_ROW * (i + 1) + IX_ROW / 2;

const SQL = "SELECT id FROM products\nWHERE title LIKE '%car%';";

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scan = s <= 1;
  const indexed = s >= 2 && s <= 7;
  const hi: Record<number, Tone> = s === 4 || s === 5 ? { [ROW_OF('red')]: 'warning', [ROW_OF('car')]: 'warning' } : s === 6 ? { [ROW_OF('red')]: 'success', [ROW_OF('car')]: 'success' } : {};

  return (
    <>
      <SceneTitle sub="map each word to the documents that contain it">The inverted index</SceneTitle>

      {/* steps 0-1: LIKE scans everything */}
      <CodeBlock x={60} y={170} w={600} code={SQL} lang="sql" show={scan} />
      <Table x={60} y={300} columns={['id', 'title']} colW={[80, 420]} rowH={50} rows={[...DOCS.map((d, i) => [String(i + 1), d]), ['4', 'Carpet, as new'], ['…', 'millions more rows']]} highlightRows={s === 1 ? { 3: 'danger' } : {}} show={scan} delay={0.2} />
      {s === 0 && [0, 1, 2, 3].map((i) => <Travel key={`sc${i}`} path={[[600, 350 + i * 50], [610, 350 + i * 50]]} label="check" size="xs" tone="danger" delay={0.4 + i * 0.4} duration={0.4} absorb />)}
      <Box x={800} y={420} w={300} h={110} label="reads every row" sub="a sorted index can't help" labelSize="sm" tone="danger" fill="soft" show={s === 0} delay={1.6} />
      <Box x={800} y={420} w={300} h={110} label='"Carpet" matches too' sub="and no best-first order" labelSize="sm" tone="danger" fill="soft" show={s === 1} delay={0.4} />

      {/* steps 2-7: documents, tokens and the index */}
      {DOCS.map((d, i) => (
        <Box key={d} x={220} y={DOC_Y[i]!} w={360} h={64} label={`${i + 1}  ${d}`} labelSize="sm" tone={s === 6 && i === 0 ? 'success' : 'ink'} fill={s === 6 && i === 0 ? 'soft' : 'surface'} glow={s === 6 && i === 0} glowTone="success" show={indexed} delay={i * 0.1} />
      ))}
      <Cells values={['red', 'car', 'for', 'sale']} x={40} y={570} cell={84} indices={false} label="doc 1 as tokens" highlight={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' }} show={s === 2} delay={0.6} />
      <Label x={220} y={660} size="sm" tone="muted" show={s === 2} delay={1.2} wrap={380}>
        lowercase, split on spaces and punctuation
      </Label>
      <Table x={IX_X} y={IX_Y} columns={['word', 'documents']} colW={[180, 220]} rowH={IX_ROW} rows={INDEX} highlightRows={hi} highlightCols={s === 3 ? { 0: 'accent' } : {}} show={indexed && s >= 3} />

      <Box x={220} y={600} w={360} h={64} label='query: "Red car"' labelSize="sm" tone="warning" fill="soft" show={s >= 4 && s <= 6} />
      {s === 4 && <Travel key="red" path={[[400, 590], [IX_X - 10, ixRowY(ROW_OF('red'))]]} label="red" size="xs" tone="warning" delay={0.4} duration={1} absorb />}
      {s === 4 && <Travel key="car" path={[[400, 610], [IX_X - 10, ixRowY(ROW_OF('car'))]]} label="car" size="xs" tone="warning" delay={0.8} duration={1} absorb />}
      <Label x={220} y={680} size="sm" tone="success" show={s === 6} delay={0.6}>
        {'{1, 3} ∩ {1, 2} = {1}'}
      </Label>

      <Box x={240} y={610} w={440} h={90} label="new documents update the index" sub="often held in a separate search engine" labelSize="sm" tone="info" fill="soft" show={s === 7} />

      <Label x={500} y={400} size="md" wrap={820} show={s === 8} delay={0.2}>
        Full-text search splits documents into words and builds an inverted index from each word to the documents containing it. A query looks up its words and combines the lists instead of scanning every row.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Word to documents',
  steps: [
    { caption: 'Search products for "car" with `LIKE \'%car%\'`. The `%` means "anything here", so "car" can be anywhere in the title. A normal index is sorted by how the text **starts**, so it can\'t help: the database reads **every row**.', duration: 13000 },
    { caption: 'It is also not real search: "Carpet" matches because it contains the letters c-a-r, and the results come in no useful order.', duration: 9500 },
    { caption: '**Full-text search** starts by **tokenizing** each document: lowercase the text and split it into words, called **tokens**. Document 1 becomes red, car, for, sale.', duration: 11000 },
    { caption: 'Then it builds an **inverted index**: for every word, the list of documents that contain it. It is "inverted" because it maps word → documents, the reverse of document → words. Kept sorted by word, any word is found fast.', duration: 13000 },
    { caption: 'A query is tokenized the same way. "Red car" becomes red and car, and each word is looked up in the index: red → 1, 3 and car → 1, 2.', duration: 11000 },
    {
      caption: 'We want documents that contain both words.',
      duration: 6500,
      checkpoint: {
        prompt: 'red → {1, 3} and car → {1, 2}. Which documents contain both words?',
        options: ['Document 1 only', 'Documents 1, 2 and 3', 'Documents 1 and 3'],
        answer: 0,
        explanation: 'Only document 1 appears in both lists. Intersecting the lists gives {1}.',
      },
    },
    { caption: '**Intersecting** the two lists gives document 1: "Red car for sale". No row was scanned. Search engines also **rank** results, scoring documents higher when they match more of the words, and rarer words.', duration: 12500 },
    { caption: 'The cost: every new or changed document must update the index. Usually a separate **search engine** holds it, and changes from the main database are copied into it, so search results can lag slightly behind.', duration: 12000 },
    { caption: 'Interview answer: LIKE \'%word%\' scans every row. Full-text search tokenizes documents into an inverted index from each word to its documents; a query looks up its words, combines the lists and ranks the matches.', duration: 12000 },
  ],
  Scene,
});

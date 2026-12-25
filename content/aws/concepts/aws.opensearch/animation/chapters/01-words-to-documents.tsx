'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   documents ink · inverted index info · the search query warning · hits success
 *   slow scan danger · app muted
 */

const DOCS = [
  { id: 1, text: 'payment timeout user 42' },
  { id: 2, text: 'login ok user 7' },
  { id: 3, text: 'db timeout on orders' },
  { id: 4, text: 'payment ok user 9' },
];
const DX = 290;
const docY = (i: number) => 250 + i * 100;

const INDEX: [string, string][] = [
  ['timeout', '1, 3'],
  ['payment', '1, 4'],
  ['ok', '2, 4'],
  ['login', '2'],
  ['orders', '3'],
  ['user', '1, 2, 4'],
];
const TX = 560;
const TY = 190;
const RH = 58;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const docsOn = s <= 5;
  const indexOn = s >= 1 && s <= 5;

  const docTone = (id: number): Tone => {
    if (s === 0) return 'danger';
    if (s === 4 && (id === 1 || id === 3)) return 'success';
    if (s === 5 && id === 1) return 'success';
    if (s === 5 && (id === 3 || id === 4)) return 'info';
    return 'ink';
  };
  const rank: Record<number, string> = { 1: 'rank 1: both words', 3: 'rank 2', 4: 'rank 2' };

  return (
    <>
      <SceneTitle sub="each word points to the documents that contain it">OpenSearch: the inverted index</SceneTitle>

      {DOCS.map((d, i) => (
        <Box key={d.id} x={DX} y={docY(i)} w={380} h={66} label={d.text} sub={s === 5 ? rank[d.id] : undefined} mono labelSize="sm" tag={`doc ${d.id}`} tone={docTone(d.id)} glow={(s === 4 && (d.id === 1 || d.id === 3)) || (s === 5 && d.id === 1)} glowTone="success" show={docsOn} />
      ))}

      {/* step 0: SQL LIKE checks every row */}
      <CodeBlock x={510} y={230} w={470} lang="sql" code={"SELECT * FROM logs\nWHERE message LIKE '%timeout%';"} highlight={[2]} show={s === 0} />
      {s === 0 && <Travel key="scan" path={[[DX - 240, docY(0)], [DX - 240, docY(3)]]} label="check" size="xs" tone="danger" delay={0.6} duration={2.6} />}
      <Label x={745} y={420} size="sm" tone="danger" wrap={460} show={s === 0} delay={2.6}>
        checked 4 of 4 rows; with millions of rows, millions of checks
      </Label>

      {/* steps 1-5: the inverted index */}
      <Table x={TX} y={TY} columns={['term', 'documents']} colW={[180, 220]} rowH={RH} rows={s === 1 ? INDEX.slice(0, 2) : INDEX} highlightRows={s === 4 ? { 0: 'success' } : s === 5 ? { 0: 'success', 1: 'success' } : {}} show={indexOn} label="inverted index" />
      {s === 1 && <Travel key="t1" path={[[DX + 60, docY(0)], [TX + 60, rowY(0)]]} label="timeout" size="xs" tone="info" absorb delay={0.4} duration={1.2} />}
      {s === 1 && <Travel key="t2" path={[[DX - 60, docY(0)], [TX + 60, rowY(1)]]} label="payment" size="xs" tone="info" absorb delay={1.2} duration={1.2} />}
      {s === 1 && <Travel key="t3" path={[[DX + 60, docY(2)], [TX + 60, rowY(0)]]} label="timeout" size="xs" tone="info" absorb delay={2.2} duration={1.2} />}

      <Box x={760} y={630} w={390} h={60} label={s === 5 ? 'search: payment timeout' : 'search: timeout'} mono labelSize="sm" tone="warning" show={s >= 3 && s <= 5} />
      {s === 4 && <Travel key="q" path={[[760, 600], [760, rowY(0) + 20]]} label="look up" size="xs" tone="warning" absorb delay={0.3} duration={1} />}
      {s === 4 && <Travel key="h1" path={[[TX, rowY(0)], [DX + 190, docY(0)]]} label="1" size="xs" tone="success" absorb delay={1.5} duration={0.9} />}
      {s === 4 && <Travel key="h3" path={[[TX, rowY(0)], [DX + 190, docY(2)]]} label="3" size="xs" tone="success" absorb delay={1.7} duration={0.9} />}

      {/* step 6: where it fits */}
      <NetNode kind="server" x={150} y={400} size={90} label="app" tone="muted" show={s === 6} />
      <NetNode kind="db" x={540} y={250} size={100} label="RDS" sub="source of truth" tone="ink" show={s === 6} />
      <NetNode kind="db" x={540} y={560} size={100} label="OpenSearch" sub="search copy" tone="info" show={s === 6} delay={0.3} />
      <Arrow from={[200, 370]} to={[480, 260]} label="writes" tone="muted" trim={10} show={s === 6} />
      <Arrow from={[200, 430]} to={[480, 550]} label="searches" tone="warning" trim={10} show={s === 6} delay={0.4} />
      <Arrow from={[540, 345]} to={[540, 500]} dashed tone="info" trim={10} show={s === 6} delay={0.6} />
      {s === 6 && <Travel key="sync" path={[[540, 345], [540, 500]]} label="change" size="xs" tone="info" absorb delay={1.2} duration={1.2} />}
      <Label x={810} y={405} size="sm" tone="info" wrap={300} show={s === 6} delay={2.4}>
        broken copy? rebuild it from the database
      </Label>

      <Table
        x={60}
        y={190}
        columns={['OpenSearch is good at', 'it is not']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['keyword and full-text search', 'a transactional database'],
          ['ranking the best matches first', 'instantly searchable on write'],
          ['typo-tolerant (fuzzy) matching', 'free: a cluster to pay for'],
          ['log analytics and dashboards', 'your only copy of the data'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        OpenSearch Service is a managed search engine built on an inverted index: each word maps to the documents containing it, so search stays fast and ranked. Keep the database as the source of truth and sync a searchable copy.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Words point to documents',
  steps: [
    { caption: 'Logs live in a database table. To find every line mentioning "timeout", SQL uses `LIKE \'%timeout%\'`. The word could be anywhere in the text, so the database **checks every row**.', duration: 10500 },
    { caption: '**OpenSearch** works differently. Each document it receives is split into words, called **terms**, and each term is added to an **inverted index**: a map from a term to the documents that contain it.', duration: 11500 },
    { caption: 'After all four documents are indexed, every term has its list. "timeout" points to documents 1 and 3. (Only some of the terms are shown.)', duration: 8500 },
    {
      caption: 'Now a user searches for "timeout".',
      duration: 6000,
      checkpoint: {
        prompt: 'With the inverted index, how much work does the search for "timeout" take?',
        options: ['Check all four documents, like SQL', 'Look up one entry and read its list', 'Re-split every document into words'],
        answer: 1,
        explanation: 'The words were split and indexed when the documents arrived. A search is one lookup of the term, which already lists its documents.',
      },
    },
    { caption: 'One lookup: the "timeout" entry lists documents 1 and 3, and those are the hits. The work happened once, at write time, so search stays fast as the data grows.', duration: 10500 },
    { caption: 'For "payment timeout", document 1 contains both words, so it gets a higher **relevance score** and comes first. Ranking, typo-tolerant matching and counts by field are what a search engine adds on top.', duration: 11500 },
    { caption: 'Where it fits: the app writes to RDS, the **source of truth**. Changes are copied into OpenSearch, and the search box queries OpenSearch. **OpenSearch Service** is AWS running the OpenSearch cluster (its servers) for you.', duration: 12500 },
    { caption: 'The trade-off: great at search and log analytics, but it has no multi-row transactions, a new document becomes searchable after a short delay, and it is a second copy to pay for and keep in sync.', duration: 11000 },
    { caption: 'The interview answer: an inverted index maps each word to its documents, so search is a lookup instead of a scan. Use OpenSearch beside the database, not instead of it.', duration: 10000 },
  ],
  Scene,
});

'use client';
import { Fragment } from 'react';
import { Box, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the query accent · keyword search info · semantic search warning
 *   documents found success · relevant documents missed danger
 * Keyword scores are real word-match counts; the cosine scores are illustrative.
 */

interface Doc { id: string; text: string; kwCar: number; semCar: string; kwCode: number; semCode: string }
const DOCS: readonly Doc[] = [
  { id: 'd1', text: 'Car insurance renewal', kwCar: 1, semCar: '0.82', kwCode: 0, semCode: '0.11' },
  { id: 'd2', text: 'Automobile repair costs', kwCar: 0, semCar: '0.78', kwCode: 0, semCode: '0.14' },
  { id: 'd3', text: 'Vehicle registration steps', kwCar: 0, semCar: '0.71', kwCode: 0, semCode: '0.09' },
  { id: 'd4', text: 'Cake recipe for parties', kwCar: 0, semCar: '0.12', kwCode: 0, semCode: '0.05' },
  { id: 'd5', text: 'Error E-4012: reset sensor', kwCar: 0, semCar: '0.20', kwCode: 1, semCode: '0.86' },
  { id: 'd6', text: 'Error E-4021: replace battery', kwCar: 0, semCar: '0.21', kwCode: 0, semCode: '0.85' },
];

const TX = 70;
const TY = 260;
const COLS = [70, 470, 130, 140];

const RULES: readonly { title: string; a: string; av: number; b: string; bv: number }[] = [
  { title: 'Rare words count more', a: '"the" (in every doc)', av: 0.08, b: '"E-4012" (in one doc)', bv: 0.9 },
  { title: 'Repeats help, less and less', a: 'word appears once', av: 0.45, b: 'word appears 10 times', bv: 0.75 },
  { title: 'Long documents scaled down', a: 'match in a 2,000-word doc', av: 0.35, b: 'match in a 50-word doc', bv: 0.7 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 2 || s === 4;
  const code = s === 4;
  const query = code ? 'E-4012' : 'car';

  const rows = DOCS.map((d) => [
    d.id,
    d.text,
    s >= 1 ? String(code ? d.kwCode : d.kwCar) : '',
    s >= 2 ? (code ? d.semCode : d.semCar) : '',
  ]);
  const hl: Record<number, Tone> = {};
  if (s === 1) Object.assign(hl, { 0: 'success', 1: 'danger', 2: 'danger' });
  if (s === 2) Object.assign(hl, { 0: 'success', 1: 'success', 2: 'success' });
  if (code) Object.assign(hl, { 4: 'success', 5: 'warning' });
  const cols: Record<number, Tone> = {};
  if (s === 1) cols[2] = 'info';
  if (s === 2) cols[3] = 'warning';

  return (
    <>
      <SceneTitle sub="match the exact words, or match the meaning?">Keyword vs semantic search</SceneTitle>

      {/* the query */}
      <Label x={TX} y={190} anchor="start" size="sm" tone="muted" show={table}>query</Label>
      <Box x={TX + 230} y={190} w={260} h={56} label={`"${query}"`} labelSize="md" mono tone="accent" fill="soft" show={table} />
      <Label x={TX + 400} y={190} anchor="start" size="sm" weight={650} tone="info" show={s === 1} delay={0.2}>keyword: count exact words</Label>
      <Label x={TX + 400} y={190} anchor="start" size="sm" weight={650} tone="warning" show={s === 2} delay={0.2}>semantic: compare embeddings</Label>
      <Label x={TX + 400} y={190} anchor="start" size="sm" weight={650} tone="ink" show={code} delay={0.2}>a user pastes an error code</Label>
      {s === 1 && <Travel key="kw" path={[[TX + 230, 220], [TX + 230, 240], [TX + 600, 240], [TX + 600, TY + 20]]} tone="info" label="car" w={70} duration={1} absorb />}
      {s === 2 && <Travel key="sem" path={[[TX + 230, 220], [TX + 230, 240], [TX + 770, 240], [TX + 770, TY + 20]]} tone="warning" label="embed" w={90} duration={1} absorb />}

      <Table
        columns={['id', 'document', 'keyword', 'semantic']}
        rows={rows}
        rowKeys={DOCS.map((d) => d.id)}
        x={TX}
        y={TY}
        colW={COLS}
        rowH={52}
        highlightRows={hl}
        highlightCols={cols}
        show={table}
      />
      <Label x={500} y={660} size="sm" weight={650} tone="danger" wrap={860} show={s === 1} delay={1.2}>d2 and d3 mean "car" but share no word with the query: score 0</Label>
      <Label x={500} y={660} size="sm" weight={650} tone="success" wrap={860} show={s === 2} delay={1.2}>car, automobile and vehicle sit close in embedding space: all found</Label>
      <Label x={500} y={665} size="sm" weight={650} tone="warning" wrap={900} show={code} delay={1}>semantic: 0.86 vs 0.85, nearly a tie</Label>
      <Label x={500} y={710} size="sm" weight={650} tone="info" wrap={900} show={code} delay={1.6}>keyword: only d5 contains the exact token, so it wins clearly</Label>
      <Label x={950} y={TY - 24} anchor="end" size="xs" tone="faint" show={s >= 2 && table}>cosine scores illustrative</Label>

      {/* BM25's three rules */}
      <Label x={60} y={170} anchor="start" size="md" weight={650} tone="info" show={s === 3}>BM25 (Best Matching 25): word counting, refined</Label>
      {RULES.map((r, i) => {
        const y = 250 + i * 160;
        return (
          <Fragment key={r.title}>
            <Label x={60} y={y} anchor="start" size="sm" weight={650} show={s === 3} delay={i * 0.6}>{`${i + 1}. ${r.title}`}</Label>
            <Meter x={100} y={y + 58} w={360} value={s === 3 ? r.av : 0} tone="info" label={r.a} duration={0.8} delay={0.3 + i * 0.6} show={s === 3} />
            <Meter x={540} y={y + 58} w={360} value={s === 3 ? r.bv : 0} tone="info" label={r.b} duration={0.8} delay={0.5 + i * 0.6} show={s === 3} />
          </Fragment>
        );
      })}
      <Label x={500} y={700} size="xs" tone="faint" show={s === 3} delay={2}>bar = how much the matching word adds to the score (illustrative)</Label>

      {/* side by side */}
      <Swimlane x={50} y={150} w={440} h={470} title="Keyword (BM25)" sub="matches exact words" tone="info" active show={s === 5} />
      <Swimlane x={510} y={150} w={440} h={470} title="Semantic (vectors)" sub="matches meaning" tone="warning" active show={s === 5} delay={0.2} />
      {[
        ['great for: codes, ids, names', 'misses: synonyms, paraphrases', 'needs: a text index, no model', 'easy to explain a match'],
        ['great for: questions in plain words', 'misses: exact rare tokens', 'needs: an embedding model', 'finds "automobile" for "car"'],
      ].map((lines, li) =>
        lines.map((t, i) => (
          <Label key={`${li}-${i}`} x={li === 0 ? 75 : 535} y={270 + i * 80} anchor="start" size="sm" tone={t.startsWith('misses') ? 'danger' : t.startsWith('great') ? 'success' : 'ink'} wrap={400} show={s === 5} delay={0.5 + i * 0.35 + li * 0.15}>
            {t}
          </Label>
        )),
      )}
      <Label x={500} y={675} size="sm" weight={650} show={s === 5} delay={2.2}>Their failures are opposite, so systems often run both</Label>

      {/* interview line */}
      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(6)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(6)}>Words vs meaning</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(6)} delay={0.2}>
        Keyword search (BM25) scores exact word matches and weights rare words more. Semantic search compares embeddings. Keyword misses synonyms; semantic blurs exact codes and names. Combine them: hybrid search.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Words or meaning?',
  steps: [
    { caption: 'Six documents and the query "car". Three of them are about cars, but only one uses that exact word. Two ways to search: by **words** or by **meaning**.', duration: 9500 },
    { caption: '**Keyword search** counts query words that appear in each document. d1 contains "car" and scores 1. "Automobile" and "vehicle" mean the same thing but score 0: keyword search only sees spelling.', duration: 12500 },
    { caption: '**Semantic search** embeds the query and compares vectors. "car", "automobile" and "vehicle" sit close in embedding space, so d1, d2 and d3 all score high. The cake recipe stays low.', duration: 12000 },
    { caption: 'Real keyword search uses **BM25** (Best Matching 25), word counting with three refinements: rare words count more, repeats help with diminishing returns, and long documents are scaled down. No model needed, and every match is explainable.', duration: 15000 },
    {
      caption: 'Now a user pastes "E-4012". Keyword search finds the one document with that exact token. Semantic search scores d5 and d6 almost the same, because both just read as "an error code".',
      checkpoint: {
        prompt: 'The query is the error code "E-4012". Which search reliably ranks d5 ("Error E-4012: reset sensor") above d6 ("Error E-4021")?',
        options: ['Semantic search', 'Keyword search', 'Both equally'],
        answer: 1,
        explanation: 'Only d5 contains the exact token "E-4012". Embeddings capture meaning, and two error codes mean nearly the same thing to them, so the scores almost tie.',
      },
      duration: 14000,
    },
    { caption: 'Side by side: keyword search is great for codes, ids and names but misses synonyms. Semantic search handles questions in the user\'s own words but can blur exact rare tokens. Each fails where the other is strong.', duration: 13500 },
    { caption: 'Interview answer: keyword search, usually BM25, scores exact word matches and weights rare words more; semantic search compares embeddings, so it matches meaning. Keyword misses synonyms, semantic blurs exact codes and names, so I often combine them.', duration: 13000 },
  ],
  Scene,
});

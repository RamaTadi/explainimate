'use client';
import { Fragment } from 'react';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the query accent · keyword (BM25) list info · vector list warning
 *   documents both lists agree on success · the raw-score trap danger
 * Raw BM25 and cosine scores are illustrative; every RRF number is computed below (k = 60)
 * and matches the Python in the explanation.
 */

const NAMES: Record<string, string> = {
  A: 'E-4012 codes',
  B: 'Reset sensor',
  C: 'Export log',
  D: 'Troubleshooting',
  E: 'Notes: E-4012',
  F: 'Frozen screen',
};
const KW: readonly { id: string; score: string }[] = [
  { id: 'A', score: '14.2' },
  { id: 'E', score: '11.8' },
  { id: 'B', score: '6.1' },
  { id: 'C', score: '4.0' },
];
const VEC: readonly { id: string; score: string }[] = [
  { id: 'D', score: '0.83' },
  { id: 'B', score: '0.81' },
  { id: 'A', score: '0.79' },
  { id: 'F', score: '0.62' },
];
const K = 60;
const rankIn = (list: readonly { id: string }[], id: string) => {
  const i = list.findIndex((d) => d.id === id);
  return i < 0 ? null : i + 1;
};
const FUSED = Object.keys(NAMES).map((id) => {
  const a = rankIn(KW, id);
  const b = rankIn(VEC, id);
  return { id, a, b, rrf: (a ? 1 / (K + a) : 0) + (b ? 1 / (K + b) : 0) };
});
const SORTED = [...FUSED].sort((x, y) => y.rrf - x.rrf);

const LX = 40;
const RX = 520;
const ROW_Y = (i: number) => 280 + i * 76;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lists = s <= 2;
  const fusedRows = s >= 4 ? SORTED : FUSED;
  const hl: Record<number, Tone> = {};
  if (s === 4) {
    hl[0] = 'success';
    hl[1] = 'success';
  }

  const list = (items: readonly { id: string; score: string }[], x: number, tone: Tone, title: string, scoreName: string) => (
    <>
      <Label x={x} y={230} anchor="start" size="sm" weight={650} tone={tone} show={lists}>{title}</Label>
      {items.map((d, i) => {
        const both = rankIn(KW, d.id) && rankIn(VEC, d.id);
        return (
          <Fragment key={d.id}>
            <Box x={x + 210} y={ROW_Y(i)} w={420} h={60} tone={tone} fill="soft" show={lists} delay={i * 0.15} glow={s === 2 && !!both} glowTone="success" />
            <Label x={x + 18} y={ROW_Y(i)} anchor="start" size="sm" mono weight={650} tone={tone} show={lists} delay={i * 0.15}>{`${i + 1}. ${d.id}`}</Label>
            <Label x={x + 90} y={ROW_Y(i)} anchor="start" size="sm" show={lists} delay={i * 0.15}>{NAMES[d.id]!}</Label>
            <Label x={x + 405} y={ROW_Y(i)} anchor="end" size="xs" mono tone="muted" show={s <= 1}>{`${scoreName} ${d.score}`}</Label>
            <Label x={x + 405} y={ROW_Y(i)} anchor="end" size="sm" mono weight={650} tone={tone} show={s === 2} delay={0.6 + i * 0.25}>{`1/${K + i + 1}`}</Label>
          </Fragment>
        );
      })}
    </>
  );

  return (
    <>
      <SceneTitle sub="run both searches, merge the two ranked lists">Hybrid search</SceneTitle>

      <Box x={500} y={170} w={380} h={52} label={'"how do I fix E-4012?"'} labelSize="sm" tone="accent" fill="soft" show={lists} />
      {s === 0 && <Travel key="q1" path={[[400, 196], [250, 210]]} tone="accent" w={20} h={20} duration={0.8} absorb />}
      {s === 0 && <Travel key="q2" path={[[600, 196], [750, 210]]} tone="accent" w={20} h={20} duration={0.8} absorb />}
      {list(KW, LX, 'info', 'Keyword (BM25) list', 'bm25')}
      {list(VEC, RX, 'warning', 'Vector list', 'cos')}
      <Label x={500} y={600} size="xs" tone="faint" show={s === 0}>raw scores illustrative</Label>

      {/* the raw-score trap */}
      <Label x={500} y={625} size="sm" weight={650} tone="danger" show={s === 1} delay={0.4}>A: 14.2 + 0.79 = 14.99 · D: 0 + 0.83 = 0.83</Label>
      <Label x={500} y={675} size="sm" weight={650} tone="danger" wrap={880} show={s === 1} delay={1.2}>BM25 is unbounded, cosine is at most 1: keyword wins</Label>

      {/* the RRF rule */}
      <Box x={500} y={650} w={620} h={84} tone="ink" fill="surface" show={s === 2} delay={0.2} />
      <Label x={500} y={634} size="md" mono weight={650} show={s === 2} delay={0.2}>RRF score = Σ 1 / (60 + rank)</Label>
      <Label x={500} y={672} size="xs" tone="muted" show={s === 2} delay={0.4}>summed over every list the document appears in</Label>

      {/* fused table */}
      <Table
        columns={['doc', 'name', 'keyword', 'vector', 'RRF']}
        rows={fusedRows.map((r) => [r.id, NAMES[r.id]!, r.a ? `1/${K + r.a}` : '—', r.b ? `1/${K + r.b}` : '—', r.rrf.toFixed(4)])}
        rowKeys={fusedRows.map((r) => r.id)}
        x={60}
        y={210}
        colW={[80, 330, 150, 150, 170]}
        rowH={56}
        highlightRows={hl}
        highlightCols={s === 3 ? { 4: 'accent' } : {}}
        label={s >= 4 ? 'fused list, sorted by RRF' : 'add each document\'s shares'}
        show={c.during(3, 4)}
      />
      <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={s === 3} delay={0.8}>a document missing from a list gets nothing from it ("—")</Label>
      <Label x={500} y={640} size="sm" weight={650} tone="success" wrap={880} show={s === 4} delay={0.9}>A and B are in both lists, so they beat D, the vector #1</Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={880} show={s === 4} delay={1.5}>B, the actual fix steps, climbs from 3rd and 2nd to 2nd overall</Label>

      <CodeBlock
        x={60}
        y={160}
        w={880}
        size="xs"
        lineH={36}
        code={'def rrf(rankings, k=60):\n    scores = {}\n    for ranking in rankings:\n        for rank, doc in enumerate(ranking, start=1):\n            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)\n    return sorted(scores, key=scores.get, reverse=True)\n\nkeyword = ["A", "E", "B", "C"]   # BM25 order\nvector = ["D", "B", "A", "F"]    # embedding order\nprint(rrf([keyword, vector]))\n# [\'A\', \'B\', \'D\', \'E\', \'C\', \'F\']'}
        highlight={[4]}
        show={s === 5}
      />

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(6)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(6)}>Run both, fuse by rank</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(6)} delay={0.2}>
        BM25 and vector search on the same query, merged with reciprocal rank fusion: each document scores the sum of 1/(60 + rank). Ranks, not raw scores, because the scales differ.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fuse the ranks',
  steps: [
    { caption: 'One query, two searches. **Keyword search** (BM25) ranks the code table and release notes first, because they contain "E-4012". **Vector search** ranks by meaning: the troubleshooting guide and the reset steps.', duration: 12500 },
    {
      caption: 'Adding raw scores fails. BM25 scores have no upper limit, here 14.2, while cosine similarity is at most 1. The sum is just the keyword ranking again: the vector list barely counts.',
      checkpoint: {
        prompt: 'Why not merge the lists by adding each document\'s BM25 score (e.g. 14.2) and cosine score (e.g. 0.79)?',
        options: ['It works fine', 'The scales differ, so BM25 would decide everything', 'Cosine scores can be negative'],
        answer: 1,
        explanation: 'BM25 scores are unbounded and often in the tens; cosine is at most 1. The sum is dominated by the keyword score.',
      },
      duration: 12000,
    },
    { caption: '**Reciprocal rank fusion (RRF)** ignores scores and uses only **ranks**. Rank 1 is worth 1/61, rank 2 is 1/62, and so on. The 60 is the usual constant; it stops the very first rank from dominating.', duration: 13000 },
    { caption: 'Add up each document\'s shares. A gets 1/61 from keyword and 1/63 from vector. D gets 1/61 from vector only. A document missing from a list gets nothing from it.', duration: 12000 },
    { caption: 'Sort by the total. A and B, which **both** searches liked, rise to the top, ahead of D, the vector list\'s winner. B, the real fix steps, ends 2nd overall.', duration: 12500 },
    { caption: 'RRF in Python is a few lines: loop over each ranked list, add 1/(k + rank) per document, sort. It needs no score normalisation and no tuning, which is why it is the common default.', duration: 11500 },
    { caption: 'Interview answer: hybrid search runs BM25 and vector search on the same query and merges the lists, usually with reciprocal rank fusion: each document scores the sum of 1/(60 + rank). Ranks, not raw scores, because the scales differ. Documents both searches agree on rise to the top.', duration: 14000 },
  ],
  Scene,
});

'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, LineChart, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   retrieved chunks info · gold (known-correct) chunks success · the k cut-off warning
 *   recall accent · precision ink · missed gold danger
 * Every number is computed below from the rankings and matches the Python in the explanation.
 */

const TESTS: readonly { ranked: readonly string[]; gold: readonly string[] }[] = [
  { ranked: ['d1', 'd3', 'd5', 'd8', 'd7'], gold: ['d3', 'd7'] },
  { ranked: ['d4', 'd2', 'd9', 'd1', 'd6'], gold: ['d4'] },
  { ranked: ['d2', 'd5', 'd1', 'd6', 'd9'], gold: ['d6'] },
];
const Q1 = TESTS[0]!;
const hits = (t: (typeof TESTS)[number], k: number) => t.ranked.slice(0, k).filter((d) => t.gold.includes(d)).length;
const recall = (t: (typeof TESTS)[number], k: number) => hits(t, k) / t.gold.length;
const precision = (t: (typeof TESTS)[number], k: number) => hits(t, k) / k;
const firstRank = (t: (typeof TESTS)[number]) => t.ranked.findIndex((d) => t.gold.includes(d)) + 1;
const RR = TESTS.map((t) => 1 / firstRank(t));
const MRR = RR.reduce((a, b) => a + b, 0) / RR.length;
const f2 = (x: number) => x.toFixed(2);

const LX = 230;
const rowY = (i: number) => 220 + i * 74;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const list = s <= 3;
  const k = c.pick({ 0: 0, 1: 3, 2: 5, 3: 5 });

  return (
    <>
      <SceneTitle sub="score the ranked results against known-correct chunks">Retrieval metrics</SceneTitle>

      {/* question 1's ranking */}
      <Label x={LX - 170} y={175} anchor="start" size="sm" weight={650} tone="info" show={list}>question 1: retrieved, ranked</Label>
      {Q1.ranked.map((d, i) => {
        const gold = Q1.gold.includes(d);
        const inK = i < k;
        const tone: Tone = gold ? 'success' : 'info';
        return (
          <Fragment key={d}>
            <Label x={LX - 150} y={rowY(i)} anchor="end" size="sm" mono tone="faint" show={list}>{String(i + 1)}</Label>
            <Box x={LX} y={rowY(i)} w={260} h={58} label={d} labelSize="sm" mono tone={tone} fill="soft" glow={gold && inK && s <= 2} glowTone="success" show={list} delay={i * 0.12} opacity={k > 0 && !inK ? 0.35 : 1} />
            <Label x={LX + 150} y={rowY(i)} anchor="start" size="xs" weight={650} tone="success" show={list && gold}>gold</Label>
          </Fragment>
        );
      })}
      <Arrow from={[LX - 180, rowY(k - 1) + 37]} to={[LX + 200, rowY(k - 1) + 37]} head="none" dashed tone="warning" width="bold" show={list && k > 0} />
      <Label x={LX + 210} y={rowY(k - 1) + 37} anchor="start" size="xs" weight={650} tone="warning" show={list && k > 0}>{`k = ${k}`}</Label>
      <Label x={LX} y={620} size="xs" tone="muted" wrap={360} show={s === 0} delay={0.6}>gold = chunks a person labelled as containing the answer</Label>

      {/* recall / precision at k */}
      {[1, 2].map((stepK) => {
        const kk = stepK === 1 ? 3 : 5;
        return (
          <Fragment key={kk}>
            <Label x={530} y={260} anchor="start" size="md" weight={650} tone="accent" show={s === stepK} delay={0.4}>{`recall@${kk} = ${hits(Q1, kk)} / ${Q1.gold.length} = ${f2(recall(Q1, kk))}`}</Label>
            <Label x={530} y={300} anchor="start" size="xs" tone="muted" show={s === stepK} delay={0.5}>gold found in top k ÷ all gold</Label>
            <Label x={530} y={390} anchor="start" size="md" weight={650} show={s === stepK} delay={0.9}>{`precision@${kk} = ${hits(Q1, kk)} / ${kk} = ${f2(precision(Q1, kk))}`}</Label>
            <Label x={530} y={430} anchor="start" size="xs" tone="muted" show={s === stepK} delay={1}>gold in top k ÷ k</Label>
          </Fragment>
        );
      })}
      <Label x={530} y={520} anchor="start" size="sm" weight={650} tone="danger" wrap={420} show={s === 1} delay={1.5}>d7 is gold but below the cut: the model would never see it</Label>
      <Label x={530} y={520} anchor="start" size="sm" weight={650} tone="success" wrap={420} show={s === 2} delay={1.5}>all gold found, but 3 of 5 chunks are noise</Label>

      {/* the trade-off curve */}
      <LineChart
        series={[
          { id: 'rec', points: [1, 2, 3, 4, 5].map((kk) => [kk, recall(Q1, kk)] as const), tone: 'accent', label: 'recall@k' },
          { id: 'pre', points: [1, 2, 3, 4, 5].map((kk) => [kk, precision(Q1, kk)] as const), tone: 'ink', label: 'precision@k', dashed: true },
        ]}
        x={540}
        y={230}
        w={300}
        h={260}
        xDomain={[1, 5]}
        yDomain={[0, 1]}
        xLabel="k"
        yLabel="question 1"
        show={s === 3}
      />
      {[
        [540, 515, '1'],
        [840, 515, '5'],
        [525, 490, '0'],
        [525, 230, '1'],
      ].map(([lx, ly, t]) => (
        <Label key={`${lx}-${ly}`} x={lx as number} y={ly as number} anchor={ly === 515 ? 'middle' : 'end'} size="xs" mono tone="faint" show={s === 3}>{t as string}</Label>
      ))}
      <Label x={690} y={580} size="sm" weight={650} wrap={420} show={s === 3} delay={1.2}>raising k can only raise recall; precision usually falls</Label>

      {/* MRR across three questions */}
      {TESTS.map((t, qi) => {
        const x = 200 + qi * 300;
        const fr = firstRank(t);
        return (
          <Fragment key={qi}>
            <Label x={x} y={175} size="sm" weight={650} show={s === 4}>{`question ${qi + 1}`}</Label>
            {t.ranked.map((d, i) => {
              const gold = t.gold.includes(d);
              const first = i + 1 === fr;
              return (
                <Box key={d} x={x} y={225 + i * 62} w={200} h={50} label={`${i + 1}. ${d}`} labelSize="sm" mono tone={gold ? 'success' : 'info'} fill="soft" glow={first} glowTone="success" show={s === 4} delay={0.1 * i + 0.2 * qi} opacity={i + 1 > fr ? 0.35 : 1} />
              );
            })}
            <Label x={x} y={560} size="md" mono weight={650} tone="accent" show={s === 4} delay={1 + qi * 0.4}>{`1/${fr} = ${f2(RR[qi]!)}`}</Label>
          </Fragment>
        );
      })}
      <Label x={500} y={640} size="md" weight={650} tone="accent" show={s === 4} delay={2.4}>{`MRR = (0.50 + 1.00 + 0.25) / 3 = ${f2(MRR)}`}</Label>
      <Label x={500} y={690} size="xs" tone="muted" show={s === 4} delay={2.8}>reciprocal rank of the first gold chunk, averaged over questions</Label>

      <CodeBlock
        x={30}
        y={150}
        w={940}
        size="xs"
        lineH={28}
        code={'def recall_at_k(ranked, gold, k):\n    return len(set(ranked[:k]) & gold) / len(gold)\n\ndef reciprocal_rank(ranked, gold):\n    for rank, doc in enumerate(ranked, start=1):\n        if doc in gold:\n            return 1 / rank\n    return 0.0\n\ntests = [  # (retrieved ranking, gold set)\n    (["d1", "d3", "d5", "d8", "d7"], {"d3", "d7"}),\n    (["d4", "d2", "d9", "d1", "d6"], {"d4"}),\n    (["d2", "d5", "d1", "d6", "d9"], {"d6"}),\n]\nfor k in (1, 3, 5):\n    scores = [recall_at_k(r, g, k) for r, g in tests]\n    print(f"recall@{k}", round(sum(scores) / len(scores), 2))\nrrs = [reciprocal_rank(r, g) for r, g in tests]\nprint("MRR", round(sum(rrs) / len(rrs), 2))\n# recall@1 0.33   recall@3 0.5   recall@5 1.0   MRR 0.58'}
        highlight={[2, 7]}
        show={s === 5}
      />

      {/* what matters for RAG */}
      <Box x={500} y={250} w={820} h={90} label="recall@k at your real k" sub="a gold chunk below the cut never reaches the prompt" labelSize="md" tone="accent" fill="soft" show={s === 6} />
      <Box x={500} y={390} w={820} h={90} label="MRR" sub="when position matters, e.g. judging a reranker" labelSize="md" tone="ink" fill="surface" show={s === 6} delay={0.4} />
      <Box x={500} y={530} w={820} h={90} label="precision@k" sub="low precision mostly costs tokens and adds noise" labelSize="md" tone="ink" fill="surface" show={s === 6} delay={0.8} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.2}>re-run them after every change to chunking, embeddings, k or reranking</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(7)}>Gold labels, then recall@k and MRR</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Score retrieval alone against labelled gold chunks: recall@k is the share of gold chunks in the top k; MRR averages 1/rank of the first gold chunk. For RAG, recall@k at the real k matters most.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Score the ranking',
  steps: [
    { caption: 'To measure retrieval you need **gold** chunks: for each test question, a person labels which chunks contain the answer. Question 1 has two gold chunks, d3 and d7. Retrieval ranked them 2nd and 5th.', duration: 12500 },
    { caption: 'Cut at k = 3. **recall@3** is the share of gold chunks found: 1 of 2, so 0.50. **precision@3** is the share of the top 3 that are gold: 1 of 3, so 0.33. d7 is below the cut, so the model would never see it.', duration: 15000 },
    { caption: 'Cut at k = 5. Both gold chunks are in: recall@5 = 1.00. But precision@5 = 2/5 = 0.40: three of the five chunks are noise.', duration: 11000 },
    { caption: 'Plotted against k: recall can only stay level or rise as k grows, while precision usually falls. Choosing k trades missed facts against noise and tokens.', duration: 11500 },
    {
      caption: '**MRR** (mean reciprocal rank) looks only at the first gold chunk: score 1/rank per question, then average. Ranks 2, 1 and 4 give 0.50, 1.00 and 0.25, so MRR = 0.58. It rewards putting a correct chunk near the top.',
      checkpoint: {
        prompt: 'For question 3, the first gold chunk (d6) is at rank 4. What is its reciprocal rank?',
        options: ['4', '0.25', '0.40'],
        answer: 1,
        explanation: 'Reciprocal rank is 1 ÷ the rank of the first gold chunk: 1/4 = 0.25. Averaging 0.50, 1.00 and 0.25 gives MRR ≈ 0.58.',
      },
      duration: 15000,
    },
    { caption: 'In Python: recall@k intersects the top k with the gold set; reciprocal rank returns 1/rank at the first gold chunk. Average each over all test questions.', duration: 11000 },
    { caption: 'For RAG, **recall@k at the k you actually send** matters most: a gold chunk below the cut never reaches the prompt. MRR matters when position matters, such as judging a reranker. Low precision mostly costs tokens.', duration: 13000 },
    { caption: 'Interview answer: I label real questions with their gold chunks and score retrieval alone: recall@k, the share of gold chunks in the top k, and MRR, the average of one over the rank of the first gold chunk. For RAG, recall@k at my real k matters most.', duration: 14000 },
  ],
  Scene,
});

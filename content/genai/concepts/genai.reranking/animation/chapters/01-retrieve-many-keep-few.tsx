'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question accent · first-stage vector search info · the reranker (cross-encoder) warning
 *   chunks kept for the prompt success · the missed chunk danger
 * Both score columns are illustrative.
 */

const CANDS: readonly { id: string; text: string; vec: number; rr: number }[] = [
  { id: 'c1', text: 'Vacation days: new staff get 18', vec: 0.86, rr: 0.3 },
  { id: 'c2', text: "Next year's holiday calendar", vec: 0.84, rr: 0.06 },
  { id: 'c3', text: 'Unused sick days are not paid out', vec: 0.83, rr: 0.35 },
  { id: 'c4', text: 'Unused vacation days carry over, up to 5', vec: 0.81, rr: 0.97 },
  { id: 'c5', text: 'Vacation request form', vec: 0.79, rr: 0.12 },
  { id: 'c6', text: 'Year-end performance reviews', vec: 0.77, rr: 0.02 },
];
const BY_RR = [...CANDS].sort((a, b) => b.rr - a.rr);

const FUNNEL: readonly { y: number; w: number; label: string; tone: Tone }[] = [
  { y: 220, w: 780, label: '1,000,000 chunks in the index', tone: 'ink' },
  { y: 350, w: 560, label: 'top 50 by vector search (fast)', tone: 'info' },
  { y: 480, w: 380, label: 'top 5 after reranking', tone: 'warning' },
  { y: 610, w: 220, label: 'the prompt', tone: 'success' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const funnel = s === 0 || s === 5;
  const table = c.during(3, 4);
  const rows = s >= 4 ? BY_RR : CANDS;
  const hl: Record<number, Tone> = {};
  if (s === 4) [0, 1, 2, 3, 4].forEach((i) => (hl[i] = i === 0 ? 'success' : 'faint'));
  if (s === 3) hl[3] = 'info';

  return (
    <>
      <SceneTitle sub="fetch many candidates cheaply, re-score a few carefully">Reranking</SceneTitle>

      {/* the funnel */}
      {FUNNEL.map((f, i) => (
        <Fragment key={f.label}>
          <Box x={500} y={f.y} w={f.w} h={70} label={f.label} labelSize="sm" tone={f.tone} fill="soft" show={funnel} delay={i * 0.3} />
          {i < FUNNEL.length - 1 && <Arrow from={[500, f.y + 36]} to={[500, FUNNEL[i + 1]!.y - 36]} tone="faint" show={funnel} delay={i * 0.3} />}
        </Fragment>
      ))}
      {s === 0 && [0, 1, 2].map((i) => <Travel key={`t${i}`} path={[[440 + i * 60, 220], [470 + i * 30, 350], [490 + i * 10, 480], [500, 610]]} tone="success" w={22} h={22} duration={2.4} delay={1.2 + i * 0.3} absorb />)}
      {s === 5 && <Travel key="miss" path={[[880, 220], [880, 280]]} tone="danger" label="rank 80" w={110} duration={1.2} delay={0.4} />}
      <Label x={880} y={340} size="sm" weight={650} tone="danger" wrap={190} show={s === 5} delay={1.6}>never in the 50</Label>
      <Label x={500} y={690} size="sm" weight={650} tone="danger" wrap={900} show={s === 5} delay={2.2}>The reranker only reorders what it is given</Label>

      {/* bi-encoder */}
      <Label x={60} y={175} anchor="start" size="md" weight={650} tone="info" show={s === 1}>Bi-encoder: embed separately, compare after</Label>
      {[
        { y: 280, what: 'question', tag: 'at query time', tone: 'accent' as Tone },
        { y: 460, what: 'chunk', tag: 'computed ahead of time', tone: 'ink' as Tone },
      ].map((r, i) => (
        <Fragment key={r.what}>
          <Box x={150} y={r.y} w={200} h={64} label={r.what} labelSize="sm" tone={r.tone} fill="soft" tag={r.tag} show={s === 1} delay={i * 0.3} />
          <Arrow from={[252, r.y]} to={[338, r.y]} tone="faint" show={s === 1} delay={i * 0.3} />
          <Box x={420} y={r.y} w={160} h={64} label="encoder" labelSize="sm" tone="info" fill="soft" show={s === 1} delay={i * 0.3} />
          <Arrow from={[502, r.y]} to={[578, r.y]} tone="faint" show={s === 1} delay={i * 0.3} />
          <Box x={680} y={r.y} w={200} h={64} label="[0.2, 0.7, …]" labelSize="xs" mono tone="info" fill="surface" show={s === 1} delay={0.2 + i * 0.3} />
          <Arrow from={[782, r.y]} to={[828, 370]} tone="info" show={s === 1} delay={0.8} />
        </Fragment>
      ))}
      <Box x={900} y={370} w={140} h={64} label="cos 0.84" labelSize="sm" mono tone="info" fill="soft" show={s === 1} delay={1.1} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 1} delay={1.5}>each text is squeezed into one vector on its own: the question's words never meet the chunk's words</Label>

      {/* cross-encoder */}
      <Label x={60} y={175} anchor="start" size="md" weight={650} tone="warning" show={s === 2}>Cross-encoder: read both together</Label>
      <Box x={300} y={280} w={340} h={64} label="question" labelSize="sm" tone="accent" fill="soft" show={s === 2} />
      <Box x={700} y={280} w={340} h={64} label="one chunk" labelSize="sm" tone="ink" fill="soft" show={s === 2} />
      <Label x={500} y={280} size="md" weight={650} show={s === 2}>+</Label>
      {s === 2 && <Travel key="qa" path={[[300, 315], [460, 420]]} tone="accent" w={22} h={22} duration={0.9} delay={0.4} absorb />}
      {s === 2 && <Travel key="qb" path={[[700, 315], [540, 420]]} tone="ink" w={22} h={22} duration={0.9} delay={0.4} absorb />}
      <Box x={500} y={450} w={420} h={70} label="cross-encoder" labelSize="sm" tone="warning" fill="soft" glow={s === 2} glowTone="warning" show={s === 2} delay={0.2} />
      <Arrow from={[500, 487]} to={[500, 553]} tone="warning" show={s === 2} delay={1.4} />
      <Box x={500} y={590} w={260} h={60} label="relevance 0.97" labelSize="sm" mono tone="success" fill="soft" show={s === 2} delay={1.6} />
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 2} delay={2}>one model pass per (question, chunk) pair; nothing can be computed ahead</Label>

      {/* candidates */}
      <Box x={500} y={175} w={720} h={50} label={'"Can I carry unused vacation days into next year?"'} labelSize="sm" tone="accent" fill="soft" show={table} />
      <Table
        columns={['id', 'candidate (6 of 50 shown)', 'vector', 'rerank']}
        rows={rows.map((r) => [r.id, r.text, r.vec.toFixed(2), s >= 4 ? r.rr.toFixed(2) : ''])}
        rowKeys={rows.map((r) => r.id)}
        x={40}
        y={235}
        colW={[70, 600, 130, 120]}
        rowH={54}
        highlightRows={hl}
        highlightCols={s === 4 ? { 3: 'warning' } : { 2: 'info' }}
        dimRows={s === 4 ? [5] : []}
        show={table}
      />
      <Label x={500} y={655} size="sm" tone="info" wrap={880} show={s === 3} delay={0.8}>the real answer, c4, is only 4th: the others share words like "vacation" and "next year"</Label>
      <Label x={500} y={655} size="sm" weight={650} tone="success" wrap={880} show={s === 4} delay={1}>c4 jumps to 1st; the top 5 go into the prompt</Label>
      <Label x={960} y={700} anchor="end" size="xs" tone="faint" show={table}>scores illustrative</Label>

      {/* cost */}
      <Label x={60} y={185} anchor="start" size="md" weight={650} show={s === 6}>Model passes per question</Label>
      <Meter x={80} y={280} w={820} value={s === 6 ? 0.01 : 0} tone="info" label="vector search: 1 embedding + fast index lookup" duration={0.6} show={s === 6} />
      <Meter x={80} y={400} w={820} value={s === 6 ? 0.06 : 0} tone="warning" label="rerank top 50: 50 cross-encoder passes" duration={0.8} delay={0.6} show={s === 6} />
      <Meter x={80} y={520} w={820} value={s === 6 ? 1 : 0} tone="danger" label="rerank all 1,000,000 chunks: far too slow" duration={2} delay={1.4} show={s === 6} />
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 6} delay={3.2}>so the reranker sees only the shortlist, and its added latency should be measured</Label>
      <Label x={960} y={700} anchor="end" size="xs" tone="faint" show={s === 6}>bars not to scale</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(7)}>Retrieve many, rerank few</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Vector search fetches many candidates cheaply; a cross-encoder reads the question and each candidate together and keeps the best few. More accurate, too slow for the whole index, and it can only reorder what was retrieved.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Retrieve many, keep few',
  steps: [
    { caption: 'Retrieval as a **funnel**: fast vector search narrows a million chunks to 50 candidates; a **reranker** re-scores those 50 and keeps the best 5 for the prompt.', duration: 11000 },
    { caption: 'First-stage vector search uses a **bi-encoder**: the question and each chunk are embedded separately, and only the vectors are compared. Chunk vectors are computed ahead of time, so this is fast, but the two texts never meet.', duration: 14000 },
    { caption: 'A reranker is usually a **cross-encoder**: one model reads the question and one chunk together, in a single pass, and outputs one relevance score. It can check that the chunk actually answers this question.', duration: 13000 },
    { caption: 'The question "Can I carry unused vacation days into next year?" Vector search returns 50 candidates; here are six. The chunk that answers it, c4, sits 4th, behind chunks that merely share words like "vacation" and "next year".', duration: 14000 },
    { caption: 'The cross-encoder scores each candidate against the question. c4 jumps to 1st with 0.97; the holiday calendar drops. The top 5 by rerank score go into the prompt.', duration: 12500 },
    {
      caption: 'The trap: the chunk the user needed was ranked 80th by vector search, so it never made the 50. The reranker cannot see it. **Rerankers reorder; they do not find.** Fix recall upstream: hybrid search, better chunks, a larger pool.',
      checkpoint: {
        prompt: 'Vector search ranked the answer chunk 80th, and you rerank the top 50. Can the reranker bring it to the top?',
        options: ['Yes, the cross-encoder is more accurate', 'No, it only reorders the 50 it receives', 'Only if you lower the score threshold'],
        answer: 1,
        explanation: 'A reranker scores only the candidates it is given. A chunk outside the first-stage pool never reaches it.',
      },
      duration: 15000,
    },
    { caption: 'Why not rerank everything? A cross-encoder needs one model pass per (question, chunk) pair, with nothing computed ahead. Fifty passes are affordable; a million per question are not.', duration: 12000 },
    { caption: 'Interview answer: a reranker is a second stage. Vector search fetches many candidates cheaply, then a cross-encoder reads the question and each candidate together and keeps the best few. It is more accurate but too slow for the whole index, and it can only reorder what was retrieved.', duration: 14500 },
  ],
  Scene,
});

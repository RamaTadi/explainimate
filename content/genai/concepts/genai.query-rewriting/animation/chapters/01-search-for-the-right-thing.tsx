'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the user's raw message accent · the LLM rewriter warning · stored chunks info
 *   chunks that answer the question success · wrong chunks danger
 * Chat text and the 2D embedding positions are illustrative.
 */

type P = readonly [number, number];
// 2D embedding map (illustrative), in stage units
const MAP_CHUNKS: readonly { id: string; label: string; p: P; answer: boolean }[] = [
  { id: 'a1', label: 'contractors: 10 days', p: [640, 300], answer: true },
  { id: 'a2', label: 'part-time: prorated', p: [760, 360], answer: true },
  { id: 'a3', label: 'leave carries over', p: [650, 420], answer: true },
  { id: 'x1', label: 'invoices: 30 days', p: [250, 560], answer: false },
  { id: 'x2', label: 'onboarding checklist', p: [200, 300], answer: false },
];
const Q_PT: P = [400, 470];
const HYDE_PT: P = [690, 360];

const QUERIES = ['remote laptop allowance', 'shipping equipment home', 'laptop replacement'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chat = s <= 2;
  const map = c.during(4, 5);

  return (
    <>
      <SceneTitle sub="turn the user's message into a better search before retrieving">Query rewriting</SceneTitle>

      {/* chat */}
      <Box x={290} y={195} w={480} h={50} label="How many vacation days do new staff get?" labelSize="xs" tone="accent" fill="soft" tag="user" show={chat} />
      <Box x={290} y={285} w={480} h={50} label="18 days." labelSize="xs" tone="ink" fill="surface" tag="bot" show={chat} />
      <Box x={290} y={375} w={480} h={50} label="what about contractors?" labelSize="sm" tone="accent" fill="soft" glow={s === 0} tag="user" show={chat} delay={0.4} />

      {/* raw search */}
      {s === 1 && <Travel key="raw" path={[[530, 375], [640, 375]]} tone="accent" w={22} h={22} duration={0.8} absorb />}
      <Box x={810} y={375} w={300} h={64} label="invoices: paid in 30 days" labelSize="xs" tone="danger" fill="soft" tag="top hit" show={s === 1} delay={0.8} />
      <Label x={500} y={470} size="sm" weight={650} tone="danger" wrap={860} show={s === 1} delay={1.3}>"contractors" alone matches contractor invoices, not leave</Label>

      {/* standalone rewrite */}
      <Arrow from={[290, 402]} to={[290, 462]} tone="warning" show={s === 2} />
      <Box x={290} y={498} w={300} h={64} label="LLM rewrite" sub="reads the chat history" labelSize="sm" tone="warning" fill="soft" glow={s === 2} glowTone="warning" show={s === 2} delay={0.2} />
      <Arrow from={[290, 532]} to={[290, 580]} tone="warning" show={s === 2} delay={0.8} />
      <Box x={330} y={615} w={560} h={60} label="How many vacation days do contractors get?" labelSize="xs" tone="warning" fill="surface" show={s === 2} delay={1} />
      {s === 2 && <Travel key="rw" path={[[612, 615], [700, 615], [810, 530]]} tone="warning" w={22} h={22} duration={0.9} delay={1.5} absorb />}
      <Box x={810} y={495} w={300} h={64} label="contractors: 10 days" labelSize="xs" tone="success" fill="soft" tag="top hit" show={s === 2} delay={2.3} />

      {/* multi-query */}
      <Box x={500} y={185} w={640} h={56} label={'"is the laptop policy fair for remote staff?"'} labelSize="xs" tone="accent" fill="soft" show={s === 3} />
      <Box x={500} y={270} w={260} h={50} label="LLM: 3 queries" labelSize="sm" tone="warning" fill="soft" show={s === 3} delay={0.3} />
      {QUERIES.map((q, i) => {
        const x = 180 + i * 320;
        return (
          <Fragment key={q}>
            <Arrow from={[500, 296]} to={[x, 344]} tone="warning" show={s === 3} delay={0.6} />
            <Box x={x} y={380} w={300} h={64} label={q} labelSize="xs" tone="warning" fill="surface" show={s === 3} delay={0.7 + i * 0.2} />
            {s === 3 && <Travel key={`mq-${i}`} path={[[x, 414], [x, 470]]} tone="warning" w={18} h={18} duration={0.6} delay={1.5 + i * 0.2} absorb />}
            <Box x={x} y={500} w={300} h={56} label={['r2  r5  r7', 'r3  r5', 'r1  r7'][i]} labelSize="sm" mono tone="info" fill="soft" show={s === 3} delay={2 + i * 0.2} />
            <Arrow from={[x, 530]} to={[500, 586]} tone="faint" show={s === 3} delay={2.6} />
          </Fragment>
        );
      })}
      <Box x={500} y={625} w={460} h={60} label="merged: r1 r2 r3 r5 r7" labelSize="sm" mono tone="success" fill="soft" show={s === 3} delay={2.9} />
      <Label x={500} y={695} size="xs" tone="muted" show={s === 3} delay={3.2}>duplicates removed; no single phrasing decides</Label>

      {/* HyDE map */}
      <Box x={500} y={430} w={840} h={440} tone="faint" fill="none" dashed show={map} />
      <Label x={90} y={232} anchor="start" size="xs" tone="faint" show={map}>embedding space (illustrative 2D)</Label>
      {MAP_CHUNKS.map((m) => {
        const lit = s === 5 && m.answer;
        const tone: Tone = lit ? 'success' : 'info';
        return (
          <Fragment key={m.id}>
            <Box x={m.p[0]} y={m.p[1]} w={18} h={18} radius={9} tone={tone} fill="solid" show={map} glow={lit} glowTone="success" />
            <Label x={m.p[0] + 18} y={m.p[1] + 24} anchor="start" size="xs" tone={lit ? 'success' : 'muted'} show={map}>{m.label}</Label>
          </Fragment>
        );
      })}
      <Box x={Q_PT[0]} y={Q_PT[1]} w={22} h={22} radius={11} tone="accent" fill="solid" show={map} />
      <Label x={Q_PT[0]} y={Q_PT[1] + 32} size="xs" weight={650} tone="accent" show={map}>the question</Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.6}>a question is worded unlike its answers, so it can sit far from them</Label>
      <Box x={500} y={175} w={720} h={56} label={'fake answer: "Contractors get 12 vacation days a year."'} labelSize="xs" tone="warning" fill="soft" show={s === 5} />
      {s === 5 && <Travel key="hyde" path={[[500, 205], [HYDE_PT[0], HYDE_PT[1]]]} tone="warning" w={24} h={24} duration={1.2} delay={0.6} glow />}
      <Label x={HYDE_PT[0] - 26} y={HYDE_PT[1]} anchor="end" size="xs" weight={650} tone="warning" show={s === 5} delay={1.8}>HyDE</Label>
      <Label x={500} y={690} size="sm" weight={650} tone="success" wrap={860} show={s === 5} delay={2.2}>its nearest neighbours are the real answer chunks; its wrong "12" never reaches the user</Label>

      {/* trade-offs */}
      <Table
        columns={['technique', 'fixes', 'cost']}
        rows={[
          ['standalone', 'chat follow-ups', '+1 LLM call'],
          ['multi-query', 'vague, multi-part asks', '+1 call, N searches'],
          ['HyDE', 'question far from answer', '+1 LLM call'],
        ]}
        x={60}
        y={220}
        colW={[220, 380, 300]}
        rowH={70}
        highlightCols={{ 2: 'danger' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" weight={650} wrap={860} show={s === 6} delay={0.8}>Every rewrite adds latency and cost, and can drift from what the user meant</Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.3}>measure retrieval quality on real questions with and without it</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(7)}>Fix the query before you search</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        An LLM rewrites the message first: a standalone question from chat history, several focused queries merged, or HyDE, a fake answer whose embedding lands near real answers. Each adds an LLM call, so measure the gain.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Search for the right thing',
  steps: [
    { caption: 'A chat with an HR bot. The second question, "what about contractors?", only makes sense together with the first one. But retrieval embeds just the latest message.', duration: 10500 },
    { caption: 'Searched on its own, "what about contractors?" matches the chunk about contractor **invoices**. The model then answers from the wrong policy.', duration: 9500 },
    { caption: '**Standalone rewriting**: an LLM reads the chat history and rewrites the message as a self-contained question, "How many vacation days do contractors get?" That query retrieves the contractor leave policy.', duration: 13000 },
    { caption: '**Multi-query**: a vague question is rewritten into several focused queries. Each one is searched, and the result lists are merged with duplicates removed, so one bad phrasing cannot sink retrieval.', duration: 13000 },
    { caption: 'Another problem: questions and answers are worded differently. In embedding space the question can sit far from the chunks that answer it, closer to unrelated text.', duration: 11000 },
    {
      caption: '**HyDE** (Hypothetical Document Embeddings): the LLM writes a short **fake answer**, and that is embedded instead. Shaped like an answer, it lands among the real answer chunks. Its "12 days" is wrong, but it is only used to search.',
      checkpoint: {
        prompt: 'HyDE embeds a made-up answer instead of the question. Why can that retrieve better chunks?',
        options: ['The fake answer contains the true facts', 'It is worded like real answer chunks, so its vector lands near them', 'It is shorter than the question'],
        answer: 1,
        explanation: 'Its facts may be wrong; what matters is its shape. Answer-like text sits near answer chunks in embedding space, and only the real chunks go into the prompt.',
      },
      duration: 15000,
    },
    { caption: 'The price: each technique adds at least one LLM call before retrieval, so latency and cost go up, and a rewrite can drift from what the user meant. Keep it where measurements show retrieval improves.', duration: 12000 },
    { caption: 'Interview answer: the user\'s message is often a bad search query, so an LLM rewrites it first: a standalone question from chat history, several focused queries whose results are merged, or HyDE, a fake answer whose embedding lands near real answers. Each adds an LLM call, so I measure the gain.', duration: 15000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, NetNode, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the incoming question info · the cache checks ink · the LLM accent
 *   cache hit success · miss / wrong hit danger · the threshold warning
 * Similarity scores are illustrative.
 */

const Q = [
  'What is your refund policy?',
  'What is your refund policy?',
  'How do refunds work?',
  'What is your shipping policy?',
  'What is your shipping policy?',
];
const Y = 330;
const QUERY: Point = [150, Y];
const EXACT: Point = [400, Y];
const SEM: Point = [630, Y];
const LLM: Point = [880, Y];

type Outcome = { exact: boolean | null; sem: boolean | null; score?: string; llm: boolean; note: string; tone: 'success' | 'danger' | 'accent' };
const OUT: Outcome[] = [
  { exact: false, sem: false, score: 'cache empty', llm: true, note: 'miss: call the LLM, store the answer', tone: 'accent' },
  { exact: true, sem: null, llm: false, note: 'exact hit: instant, no tokens paid', tone: 'success' },
  { exact: false, sem: true, score: '0.93 ≥ 0.90', llm: false, note: 'semantic hit: same meaning, different words', tone: 'success' },
  { exact: false, sem: false, score: '0.86 < 0.90', llm: true, note: 'miss: a different question, so the LLM answers it', tone: 'accent' },
  { exact: false, sem: true, score: '0.86 ≥ 0.80', llm: false, note: 'wrong hit: the shipping question gets the refund answer', tone: 'danger' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 4;
  const o = OUT[Math.min(s, 4)]!;
  const mark = (v: boolean | null) => (v === null ? '' : v ? '✓' : '✗');

  return (
    <>
      <SceneTitle sub="reuse an answer instead of calling the model again">Response caching</SceneTitle>

      <Place show={flow}>
        <Box x={QUERY[0]} y={QUERY[1]} w={240} h={120} tone="info" fill="soft" />
        <Label key={`q${s}`} x={QUERY[0]} y={QUERY[1]} size="sm" wrap={210} tone={s === 4 ? 'danger' : 'ink'}>
          {Q[Math.min(s, 4)]!}
        </Label>
        <Box x={EXACT[0]} y={EXACT[1]} w={170} h={90} label="exact" sub="same text?" tone={o.exact ? 'success' : 'ink'} fill="surface" glow={o.exact === true} glowTone="success" />
        <Box x={SEM[0]} y={SEM[1]} w={190} h={90} label="semantic" sub={s >= 4 ? 'score ≥ 0.80?' : 'score ≥ 0.90?'} tone={o.sem ? (s === 4 ? 'danger' : 'success') : 'ink'} fill="surface" glow={o.sem === true} glowTone={s === 4 ? 'danger' : 'success'} />
        <NetNode kind="cloud" x={LLM[0]} y={LLM[1]} size={90} label="LLM" tone="accent" glow={o.llm} />
        <Arrow from={QUERY} to={EXACT} trim={[120, 85]} tone="muted" />
        <Arrow from={EXACT} to={SEM} trim={[85, 95]} tone="muted" />
        <Arrow from={SEM} to={LLM} trim={[95, 50]} tone="muted" />
        <Label x={EXACT[0]} y={EXACT[1] - 75} size="md" weight={650} tone={o.exact ? 'success' : 'danger'} delay={0.9}>
          {mark(o.exact)}
        </Label>
        <Label x={SEM[0]} y={SEM[1] - 75} size="sm" mono weight={650} tone={o.sem ? (s === 4 ? 'danger' : 'success') : 'danger'} delay={1.4} show={o.sem !== null}>
          {o.score ?? mark(o.sem)}
        </Label>
      </Place>

      {/* the request travels as far as it needs to */}
      {flow && <Travel key={`t${s}`} path={[[QUERY[0] + 120, Y], o.exact ? [EXACT[0] - 85, Y] : o.sem ? [SEM[0] - 95, Y] : [LLM[0] - 50, Y]]} tone="info" w={24} h={24} duration={o.llm ? 1.6 : 1} absorb />}

      {/* the cache itself */}
      <Place show={flow}>
        <Table
          x={60}
          y={460}
          columns={['stored question', 'stored answer']}
          colW={[470, 410]}
          rowH={56}
          rows={s === 0 ? [] : s === 4 ? [['What is your refund policy?', 'Refunds within 30 days.']] : s === 3 ? [['What is your refund policy?', 'Refunds within 30 days.'], ['What is your shipping policy?', 'Ships in 2 days.']] : [['What is your refund policy?', 'Refunds within 30 days.']]}
          rowKeys={s === 3 ? ['refund', 'ship'] : ['refund']}
          highlightRows={o.exact || o.sem ? { 0: s === 4 ? 'danger' : 'success' } : {}}
        />
        {s === 0 && <Travel key="store" path={[[LLM[0], LLM[1] + 50], [LLM[0], 520], [700, 520]]} tone="accent" label="answer" duration={1.2} delay={1.8} absorb />}
        <Label x={500} y={690} size="sm" tone={o.tone} weight={650} wrap={880} delay={1.6}>
          {o.note}
        </Label>
      </Place>

      {/* rules */}
      <Place show={s === 5}>
        <Box x={500} y={240} w={860} h={90} tone="danger" fill="soft" />
        <Label x={500} y={240} size="sm" wrap={820}>
          never share personal answers (“What is my balance?”) between users
        </Label>
        <Box x={500} y={370} w={860} h={90} tone="warning" fill="soft" delay={0.5} />
        <Label x={500} y={370} size="sm" wrap={820} delay={0.5}>
          expire entries; clear on a new prompt, model or source document
        </Label>
        <Box x={500} y={500} w={860} h={90} tone="success" fill="soft" delay={1} />
        <Label x={500} y={500} size="sm" wrap={820} delay={1}>
          tune the threshold on real question pairs; count wrong hits
        </Label>
        <Label x={500} y={630} size="sm" tone="muted" wrap={860} delay={1.6}>
          prompt caching is different: the model still runs, reusing work on a repeated prompt start
        </Label>
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Response caching
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="success">
          exact match: safe, misses rephrasings
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="warning">
          semantic: embedding similarity above a threshold
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="danger">
          wrong hits, personal and stale answers are the risks
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Hit or miss',
  steps: [
    { caption: 'The first time someone asks “What is your refund policy?”, the cache is empty: a **miss**. The LLM answers, and the question and answer are **stored**.', duration: 9500 },
    { caption: 'The same question again. The **exact-match** check finds the same text (after trimming spaces and case) and returns the stored answer: a **hit**. Instant, and no tokens paid.', duration: 10000 },
    { caption: '“How do refunds work?” is different text, so exact match misses. The **semantic** check embeds it and compares it with stored questions by cosine similarity: **0.93**, above the 0.90 threshold. Hit (illustrative score).', duration: 12000 },
    {
      caption: '“What is your shipping policy?” scores **0.86** against the refund question, below 0.90. So it is a **miss**, the LLM answers, and that is correct: it is a different question.',
      checkpoint: {
        prompt: 'The shipping question scores 0.86 against the stored refund question. The threshold is 0.90. Hit or miss?',
        options: ['Hit: the wording is very similar', 'Miss: 0.86 is below the threshold, so the LLM answers', 'Exact hit, because both end in “policy?”'],
        answer: 1,
        explanation: 'A semantic hit needs a score at or above the threshold. 0.86 is below 0.90, so the question goes to the LLM, which is right: it asks something different.',
      },
      duration: 11500,
    },
    { caption: 'Now lower the threshold to 0.80 to get more hits. The shipping question “hits” and is served the **refund answer**, confidently wrong. Similar words are not the same question.', duration: 11000 },
    { caption: 'Safe caching rules: never reuse personal answers across users, expire old entries, clear the cache when the prompt, model or documents change, and tune the threshold on real question pairs.', duration: 11000 },
    { caption: 'Interview answer: cache answers by exact match (safe, misses rephrasings) or by embedding similarity above a threshold (more hits, risk of wrong hits). Never reuse personal or stale answers.', duration: 10000 },
  ],
  Scene,
});

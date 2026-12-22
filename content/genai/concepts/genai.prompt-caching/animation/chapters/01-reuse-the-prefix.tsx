'use client';
import { Box, Label, Meter, NetNode, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the shared prompt start (prefix) info · the user's question warning
 *   the cache store and cached KV accent · a cache miss danger · a hit success
 * Colour says WHO; brightness says WHERE TO LOOK.
 * Token counts are illustrative: 10,000-token prefix + 50-token question.
 * Work meters are drawn to scale: 10,050 tokens = full width, 50 tokens ≈ 0.5%.
 */

const ROW = (i: number) => 220 + i * 140;
const MW = 712; // meter width = 10,050 tokens
const FULL = 1;
const HIT = 50 / 10050;
const CACHE: [number, number] = [880, 360];

interface Req {
  date: string;
  dateTone: 'info' | 'danger';
  work: number;
  tag: string;
  tone: 'danger' | 'success' | 'muted';
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const caching = s >= 2;
  const reqs: Req[] = [
    { date: 'Today is Tue', dateTone: 'info', work: FULL, tag: 'request 1: full prefill', tone: 'muted' },
    { date: 'Today is Tue', dateTone: 'info', work: caching ? HIT : FULL, tag: caching ? 'request 2: cache hit, 50 tokens' : 'request 2: full prefill again', tone: caching ? 'success' : 'danger' },
    { date: 'Today is Wed', dateTone: 'danger', work: FULL, tag: 'request 3: one early word changed, cache miss', tone: 'danger' },
  ];
  const rows = s <= 4 ? (s === 0 ? 1 : s <= 3 ? 2 : 3) : 0;
  return (
    <>
      <SceneTitle sub="compute the shared start once, reuse it">Prompt (prefix) caching</SceneTitle>

      {reqs.slice(0, rows).map((r, i) => (
        <Place key={i} show from="left" delay={s === i && i > 0 ? 0.2 : 0}>
          <Box x={148} y={ROW(i)} w={176} h={56} tone={r.dateTone} fill="soft" label={r.date} labelSize="sm" glow={s === 4 && i === 2} glowTone="danger" />
          <Box x={442} y={ROW(i)} w={404} h={56} tone="info" fill="soft" label="system prompt + manual" labelSize="sm" glow={s === 3 && i === 1} glowTone="success" />
          <Box x={710} y={ROW(i)} w={124} h={56} tone="warning" fill="soft" label="question" labelSize="sm" />
          <Meter key={`m${i}-${caching}`} x={60} y={ROW(i) + 50} w={Math.max(12, MW * r.work)} value={1} h={12} tone={r.tone === 'muted' ? 'info' : r.tone} duration={r.work === FULL ? 1.6 : 0.3} delay={0.4} />
          <Label x={60} y={ROW(i) + 88} anchor="start" size="sm" tone={r.tone === 'muted' ? 'faint' : r.tone} delay={0.6}>
            {r.tag}
          </Label>
        </Place>
      ))}
      <Label x={352} y={ROW(0) - 52} size="sm" tone="info" show={s === 0} delay={0.4}>
        the same 10,000 tokens on every request
      </Label>
      <Label x={710} y={ROW(0) - 52} size="sm" tone="warning" show={s === 0} delay={0.8}>
        50 tokens
      </Label>

      {/* the cache store */}
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} label="KV cache" sub="saved prefix" tone="accent" show={caching && s <= 4} glow={s === 2} />
      {s === 2 && <Travel key="save" path={[[420, ROW(0) + 30], [420, ROW(0) + 30], [CACHE[0], ROW(0) + 30], [CACHE[0], CACHE[1] - 60]]} tone="accent" label="keys + values" duration={1.6} delay={1.6} />}
      {s === 3 && <Travel key="load" path={[[CACHE[0] - 60, CACHE[1]], [442, ROW(1) - 34]]} tone="accent" label="reuse" duration={1.1} glow />}

      {/* step 5: fix the ordering */}
      <Place show={s === 5}>
        <Label x={60} y={230} anchor="start" size="sm" tone="danger" weight={650}>
          changing part first: every request misses
        </Label>
        <Box x={135} y={290} w={150} h={56} tone="danger" fill="soft" label="date" labelSize="sm" />
        <Box x={420} y={290} w={410} h={56} tone="info" fill="soft" label="system prompt + manual" labelSize="sm" />
        <Box x={695} y={290} w={130} h={56} tone="warning" fill="soft" label="question" labelSize="sm" />
        <Label x={60} y={420} anchor="start" size="sm" tone="success" weight={650} delay={0.6}>
          stable first, changing last: every request hits
        </Label>
        <Box x={265} y={480} w={410} h={56} tone="info" fill="soft" label="system prompt + manual" labelSize="sm" glow glowTone="success" delay={0.6} />
        <Box x={550} y={480} w={150} h={56} tone="warning" fill="soft" label="date" labelSize="sm" delay={0.6} />
        <Box x={695} y={480} w={130} h={56} tone="warning" fill="soft" label="question" labelSize="sm" delay={0.6} />
      </Place>

      {/* step 6: limits */}
      <Place show={s === 6}>
        <Box x={500} y={300} w={820} h={90} tone="accent" fill="soft" label="prompt caching: reuses the prefix's keys and values" labelSize="sm" sub="the answer is still generated fresh" />
        <Box x={500} y={430} w={820} h={90} tone="muted" fill="soft" label="response caching: returns a stored answer" labelSize="sm" sub="only when the whole request is identical" delay={0.5} />
        <Label x={500} y={560} size="sm" tone="muted" wrap={780} delay={1}>
          caches expire after a short idle time: they pay off when the same prefix repeats often
        </Label>
      </Place>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={280} tone="ink" fill="surface" />
        <Label x={100} y={330} anchor="start" size="sm" weight={650}>
          save the KV cache of a shared prompt start
        </Label>
        <Label x={100} y={385} anchor="start" size="sm" tone="success">
          exact same prefix → only new tokens are processed
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="accent">
          faster first token, cheaper input
        </Label>
        <Label x={100} y={495} anchor="start" size="sm" tone="info">
          stable content first, changing content last
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Compute the shared start once',
  steps: [
    { caption: 'A support bot. Every request starts with the same **10,000 tokens**, a short date line, the system prompt and the product manual, and ends with the user\'s question, about 50 tokens. The bar shows the prefill work.', duration: 11500 },
    { caption: 'Without caching, request 2 repeats the full **prefill**: the model reads all 10,050 tokens again and recomputes the same keys and values it computed a moment ago.', duration: 10000 },
    { caption: '**Prompt caching**: after request 1, the server keeps the **KV cache** of the shared start, the keys and values of every prefix token, labelled by those exact tokens.', duration: 10000 },
    { caption: 'Request 2 begins with identical tokens: a **cache hit**. It loads the saved keys and values and runs prefill on only its 50 new tokens. The first word arrives sooner, and cached input tokens cost less.', duration: 12000 },
    {
      caption: 'Request 3 changes one early word, "Tue" to "Wed". Every token after it now has different keys and values, so the whole prompt is reprocessed: a **cache miss**.',
      checkpoint: {
        prompt: 'Request 3 is identical except the first line says "Wed" instead of "Tue". How much of the saved prefix can it reuse?',
        options: ['All of it except the date', 'None of it', 'About half'],
        answer: 1,
        explanation: 'Each token\'s keys and values depend on every token before it. A change at the very start changes everything after it, so the match must be exact from the first token.',
      },
      duration: 12000,
    },
    { caption: 'The fix is ordering: **stable content first** (system prompt, tool definitions, documents), **changing content last** (date, user details, the question). Now every request shares the long prefix.', duration: 11000 },
    { caption: 'Two limits. Caches **expire** after a short idle time, so they pay off when a prefix repeats often. And the answer is still generated fresh, unlike **response caching**, which returns a stored answer for an identical request.', duration: 12000 },
    { caption: 'Interview answer: prompt caching saves the KV cache of a prompt\'s shared start and reuses it for later requests with exactly the same prefix, so only new tokens are processed. Keep stable content first so it matches.', duration: 11500 },
  ],
  Scene,
});

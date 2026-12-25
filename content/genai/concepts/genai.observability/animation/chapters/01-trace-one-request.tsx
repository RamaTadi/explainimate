'use client';
import { Box, Label, Place, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the whole request ink · retrieval span info · prompt span muted
 *   LLM call span accent · safety check span warning · problems danger · healthy success
 * Times, tokens, prices and dashboard values are illustrative.
 * Cost check: 2000 × $3/M + 300 × $15/M = $0.0105.
 */

type SpanId = 'request' | 'retrieval' | 'prompt' | 'llm' | 'safety';
const SPANS: { id: SpanId; label: string; start: number; end: number; tone: Tone; text: string }[] = [
  { id: 'request', label: 'request', start: 0, end: 2150, tone: 'ink', text: '2,150 ms total' },
  { id: 'retrieval', label: 'retrieval', start: 20, end: 160, tone: 'info', text: '' },
  { id: 'prompt', label: 'prompt', start: 160, end: 175, tone: 'muted', text: '' },
  { id: 'llm', label: 'LLM call', start: 180, end: 2100, tone: 'accent', text: '1,920 ms' },
  { id: 'safety', label: 'safety', start: 2100, end: 2150, tone: 'warning', text: '' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const focus = c.pick<SpanId | null>({ 0: 'request', 1: null, 2: 'llm', 3: 'retrieval', 4: null });
  const traceShown = s <= 3;
  const lanes = SPANS.filter((sp) => s >= 1 || sp.id === 'request').map((sp) => ({
    id: sp.id,
    label: sp.label,
    segments: [{ start: sp.start, end: sp.end, tone: (focus && focus !== sp.id ? 'faint' : sp.tone) as Tone, label: sp.text }],
  }));

  return (
    <>
      <SceneTitle sub="record each request so you can explain it later">Tracing an LLM request</SceneTitle>

      <Timeline show={traceShown} lanes={lanes} x={40} y={150} w={920} laneH={62} labelW={180} domain={[0, 2200]} ticks={[0, 500, 1000, 1500, 2000]} tickFormat={(v) => `${v} ms`} />

      {/* 0: one useless log line */}
      <Place show={s === 0} delay={0.6}>
        <Box x={500} y={400} w={760} h={80} tone="danger" fill="soft" label="user: “the answer was wrong and slow”" labelSize="sm" />
        <Label x={500} y={520} size="sm" mono tone="muted" delay={0.6}>
          log: POST /chat 200 OK 2150ms
        </Label>
        <Label x={500} y={600} size="sm" wrap={820} delay={1.2}>
          which part was slow? which part was wrong? no way to tell
        </Label>
      </Place>

      {/* 1: trace and spans */}
      <Label x={500} y={580} size="sm" wrap={860} show={s === 1} delay={1}>
        a trace = one request’s whole journey · a span = one timed step inside it
      </Label>

      {/* 2: the LLM span */}
      <Place show={s === 2} delay={0.5}>
        <Table
          x={140}
          y={530}
          columns={['LLM call span', '']}
          colW={[340, 380]}
          rowH={44}
          rows={[
            ['model · prompt', 'chat-large · support v3'],
            ['tokens in / out', '2,000 / 300'],
            ['cost', '$0.0105'],
          ]}
          highlightRows={{ 2: 'accent' }}
        />
      </Place>

      {/* 3: the retrieval span finds the bug */}
      <Place show={s === 3} delay={0.5}>
        <Table
          x={140}
          y={530}
          columns={['retrieval span', '']}
          colW={[340, 380]}
          rowH={44}
          rows={[
            ['query', 'how do refunds work'],
            ['top document', 'shipping-policy.md'],
            ['score', '0.71'],
          ]}
          highlightRows={{ 1: 'danger' }}
        />
      </Place>

      {/* 4: monitoring */}
      <Place show={s === 4}>
        <Label x={60} y={180} anchor="start" size="sm" tone="muted">
          all requests, added up over time (illustrative)
        </Label>
        {[
          { k: 'p95 latency', v: '3.1 s', tone: 'success' as Tone, x: 270, y: 300 },
          { k: 'error rate', v: '0.8%', tone: 'success' as Tone, x: 730, y: 300 },
          { k: 'cost today', v: '$412', tone: 'danger' as Tone, x: 270, y: 470 },
          { k: 'thumbs-down rate', v: '6%', tone: 'warning' as Tone, x: 730, y: 470 },
        ].map((m, i) => (
          <Box key={m.k} x={m.x} y={m.y} w={400} h={130} label={m.v} sub={m.k} tone={m.tone} fill="soft" delay={i * 0.3} glow={m.tone === 'danger'} glowTone="danger" />
        ))}
        <Label x={500} y={600} size="sm" tone="danger" wrap={860} delay={1.6}>
          alert: cost doubled overnight
        </Label>
        <Label x={500} y={660} size="sm" tone="muted" wrap={860} delay={2}>
          p95 = the time that 95% of requests beat
        </Label>
      </Place>

      {/* 5: what to log */}
      <Place show={s === 5}>
        <Box x={500} y={380} w={860} h={330} tone="ink" fill="surface" />
        <Label x={100} y={260} anchor="start" size="sm" weight={650}>
          log with every request
        </Label>
        <Label x={100} y={380} anchor="start" size="sm" lineHeight={1.6}>
          {'inputs and outputs · model and prompt version\nretrieved document ids and scores\ntokens · cost · latency · errors\nuser feedback'}
        </Label>
        <Box x={500} y={620} w={860} h={80} tone="danger" fill="soft" delay={0.8} label="redact personal data; restrict who can read logs" labelSize="sm" />
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Observability
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">
          trace each request as spans with latency, tokens, cost
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="accent">
          the slow or wrong span shows where to fix
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="warning">
          monitor p95, errors, cost, feedback, with alerts
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Trace one request',
  steps: [
    { caption: 'A user complains: the answer was **wrong and slow**. All you have is one log line saying the request took 2.15 seconds. Which part was slow, and which part was wrong?', duration: 9500 },
    { caption: '**Observability** fixes this. A **trace** follows one request; each step is a timed **span**: retrieval, prompt building, the LLM call, a safety check. Now the timeline has parts.', duration: 10500 },
    { caption: 'Each span carries details. The LLM call span records the model, the **prompt version**, tokens in and out, and the **cost**. It also took 1,920 of the 2,150 milliseconds: that is the slow part (illustrative).', duration: 11500 },
    {
      caption: 'The retrieval span shows the query “how do refunds work” found **shipping-policy.md**. The model answered from the wrong page. So you fix **search**, not the prompt or the model.',
      checkpoint: {
        prompt: 'The answer was wrong. The retrieval span shows the refund question found the shipping page. What do you fix first?',
        options: ['Switch to a bigger model', 'The retrieval: search or chunking', 'Raise the temperature'],
        answer: 1,
        explanation: 'The model answered faithfully from the page it was given. The fault is upstream, in retrieval, and the span is what shows it.',
      },
      duration: 12000,
    },
    { caption: '**Monitoring** adds spans up across all requests into **metrics** on a dashboard: p95 latency (the time 95% of requests beat), error rate, cost, thumbs-down rate. **Alerts** fire when one crosses a line.', duration: 12000 },
    { caption: 'Log inputs and outputs, model and prompt version, retrieved documents, tokens, cost, latency, errors and feedback. And **redact personal data** before storing it.', duration: 10000 },
    { caption: 'Interview answer: trace every request as spans with inputs, outputs, latency, tokens, cost and versions; monitor p95 latency, errors, cost and feedback with alerts; and redact personal data.', duration: 10000 },
  ],
  Scene,
});

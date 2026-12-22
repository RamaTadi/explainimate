'use client';
import { Box, Counter, Label, Meter, NetNode, Queue, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   critical requests (checkout) success · normal (browse) info · low priority (analytics) warning
 *   shed / timed out danger · the server ink · the admission check accent
 * All rates are illustrative.
 */

const SOURCES = [
  { k: 'checkout', label: 'checkout', sub: 'critical · 30/s', tone: 'success' as const, y: 250 },
  { k: 'browse', label: 'browse', sub: 'normal · 70/s', tone: 'info' as const, y: 400 },
  { k: 'analytics', label: 'analytics', sub: 'low · 50/s', tone: 'warning' as const, y: 550 },
];
const DOOR: [number, number] = [400, 400];
const SERVER: [number, number] = [890, 400];

// what is waiting in the queue at each step
const QUEUE: Record<number, { id: string; tone: 'success' | 'info' | 'warning' | 'danger' }[]> = {
  1: [
    { id: 'q1', tone: 'info' },
    { id: 'q2', tone: 'warning' },
    { id: 'q3', tone: 'success' },
    { id: 'q4', tone: 'info' },
  ],
  2: [
    { id: 'q1', tone: 'danger' },
    { id: 'q2', tone: 'danger' },
    { id: 'q3', tone: 'danger' },
    { id: 'q4', tone: 'danger' },
  ],
  3: [
    { id: 'n1', tone: 'success' },
    { id: 'n2', tone: 'info' },
  ],
  4: [
    { id: 'n1', tone: 'success' },
    { id: 'n2', tone: 'info' },
  ],
};
const ON_TIME: Record<number, number> = { 0: 100, 1: 100, 2: 0, 3: 100, 4: 100 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const shed = s >= 3 && s <= 4;
  const q = QUEUE[s] ?? [];

  return (
    <>
      <SceneTitle sub="reject a little, early, so the rest succeed">Load shedding</SceneTitle>

      {/* load meter */}
      <Meter x={560} y={190} w={380} value={1} tone={shed ? 'success' : 'danger'} label="load" valueLabel={shed ? '100 of 100 req/s' : '150 of 100 req/s'} show={main} />

      {SOURCES.map((src) => (
        <Box key={src.k} x={130} y={src.y} w={190} h={84} label={src.label} sub={src.sub} labelSize="sm" tone={src.tone} fill="soft" show={main} />
      ))}

      {/* the admission check (load shedding) */}
      <Box x={DOOR[0]} y={DOOR[1]} w={120} h={110} label="load?" labelSize="sm" tone="accent" fill="soft" glow={s === 3} show={shed} />

      <Queue items={q.map((it) => ({ id: it.id, label: 'req', tone: it.tone }))} x={480} y={400} capacity={4} slot={76} label="queue" show={main && s >= 1} />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={100} label="server" show={main} />

      {/* everything accepted */}
      {(s === 1 || s === 2) &&
        SOURCES.map((src, i) => <Travel key={`in${s}${src.k}`} path={[[230, src.y], [440, 400]]} label="req" tone={src.tone} delay={i * 0.25} duration={0.9} absorb />)}
      <Label x={640} y={300} size="sm" tone="danger" weight={650} show={s === 1} delay={0.8}>
        + 50 more waiting every second
      </Label>
      <Label x={640} y={300} size="sm" tone="danger" weight={650} show={s === 2}>
        after 10 s: wait 5 s &gt; timeout 2 s
      </Label>
      <Label x={640} y={545} size="sm" tone="muted" wrap={420} show={s === 2} delay={0.6}>
        clients gave up, but the server still does the work
      </Label>

      {/* shedding: analytics rejected at the door */}
      {shed && (
        <>
          <Travel key={`c${s}`} path={[[230, 250], [345, 380]]} label="req" tone="success" duration={0.8} absorb />
          <Travel key={`b${s}`} path={[[230, 400], [340, 400]]} label="req" tone="info" delay={0.2} duration={0.7} absorb />
          <Travel key={`a${s}`} path={[[230, 550], [345, 430], [400, 640]]} label="req" tone="warning" delay={0.4} duration={1.3} absorb />
        </>
      )}
      <Label x={400} y={672} size="sm" tone="danger" weight={650} show={shed} delay={1.5}>
        503 · Retry-After
      </Label>
      <Label x={640} y={540} size="sm" tone="success" weight={650} show={s === 4}>
        analytics shed first · checkout always served
      </Label>
      {s === 4 && <Travel key="out" path={[[730, 400], [838, 400]]} label="ok" tone="success" duration={0.6} absorb />}

      <Counter x={890} y={600} value={ON_TIME[s] ?? 0} size="lg" label="on-time answers/s" tone={s === 2 ? 'danger' : 'success'} show={main} delay={s === 2 ? 0.6 : 1} />

      {/* how to decide */}
      <Table
        x={50}
        y={180}
        columns={['decide', 'how']}
        colW={[280, 620]}
        rowH={66}
        rows={[
          ['when to shed', 'in-flight requests or queue wait too high'],
          ['what first', 'sheddable → normal → critical last'],
          ['how', 'reject before real work: fast 503'],
          ['always drop', 'requests whose deadline already passed'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s >= 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        rate limiting caps one client · load shedding protects the whole server
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Drop to survive',
  steps: [
    { caption: 'A server can finish **100 requests per second** (illustrative numbers). A spike sends 150: 30 checkout, 70 browsing, 50 analytics events. What should it do with the extra 50?', duration: 10000 },
    { caption: 'Option one: accept everything. The extra requests wait in a **queue**, and the line grows by 50 every second. Each new request waits longer than the one before.', duration: 9500 },
    {
      caption: 'Soon the wait is longer than the clients\' **timeout**. They give up and retry, adding load, while the server keeps working on requests nobody is waiting for. On-time answers fall to almost zero, checkout included.',
      duration: 12500,
      checkpoint: {
        prompt: 'The queue keeps growing for a minute. What happens to checkout requests?',
        options: ['They are still fine; only the extra 50 suffer', 'They wait behind everyone and time out too', 'The server speeds up to catch up'],
        answer: 1,
        explanation: 'A queue does not know what is important. Every request waits in the same line, so once the wait exceeds the timeout, all of them fail.',
      },
    },
    { caption: '**Load shedding**: before doing real work, check the load. Above the limit, reject right away with a fast **503** and a Retry-After header. The lowest-priority traffic, analytics, goes first.', duration: 11000 },
    { caption: 'Now the server accepts only what it can finish. The queue stays short, checkout and browsing answer on time, and a rejection costs almost nothing.', duration: 9000 },
    { caption: 'How to decide: watch a load signal at the server, shed sheddable traffic before normal and critical last, reject before doing work, and drop requests whose client has already given up.', duration: 11000 },
    { caption: 'The interview answer: when overloaded, reject some requests early and cheaply instead of letting the queue grow until everything times out, and shed low-priority traffic first to protect critical paths.', duration: 10000 },
  ],
  Scene,
});

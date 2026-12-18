'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   time axis and waits muted · a failed attempt danger · a successful attempt success
 *   a hanging attempt and the timeout warning · requests in flight info · the database rows accent
 * Timings are illustrative.
 */

const T0 = 100;
const PX = 50; // pixels per second
const tx = (t: number) => T0 + t * PX;
const ATTEMPTS = [
  { n: 1, t: 0, ok: false, from: 0 },
  { n: 2, t: 2, ok: false, from: 1 },
  { n: 3, t: 5, ok: false, from: 1 },
  { n: 4, t: 10, ok: true, from: 1 },
];
const WAITS = [
  { t: 1, w: 1, label: 'wait 1 s' },
  { t: 3, w: 2, label: 'wait 2 s' },
  { t: 6, w: 4, label: 'wait 4 s' },
];
const ROW_Y = 290;
const CLIENT_X = 180;
const DB_X = 810;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const timeline = s <= 3;
  const db = s >= 5 && s <= 7;
  const rows = s === 5 ? [['42', '30.0']] : s === 6 ? [['42', '30.0'], ['42', '30.0']] : [['42', '30.0']];

  return (
    <>
      <SceneTitle sub="timeout · backoff · limit, and the danger">Retries, backoff and timeouts</SceneTitle>

      {/* the time axis */}
      <Arrow from={[T0, 345]} to={[tx(16.5), 345]} head="end" tone="muted" show={timeline} />
      {[0, 2, 4, 6, 8, 10, 12, 14, 16].map((t) => (
        <Label key={t} x={tx(t)} y={370} size="xs" mono tone="faint" show={timeline}>
          {`${t}s`}
        </Label>
      ))}

      {/* attempts with growing waits */}
      <g opacity={s === 3 ? 0.3 : 1}>
        {ATTEMPTS.map((a) => (
          <Box
            key={a.n}
            x={tx(a.t + 0.5)}
            y={ROW_Y}
            w={PX}
            h={58}
            label={String(a.n)}
            mono
            labelSize="sm"
            tone={a.ok ? 'success' : 'danger'}
            fill="soft"
            glow={a.ok && s === 1}
            glowTone="success"
            show={timeline && s >= a.from}
            delay={s === 1 && a.from === 1 ? 0.6 + (a.n - 2) * 1.1 : 0.3}
          />
        ))}
        {WAITS.map((w, i) => (
          <Label key={w.label} x={tx(w.t + w.w / 2)} y={235} size="sm" tone="muted" show={timeline && s >= 1} delay={s === 1 ? 0.3 + i * 1.1 : 0}>
            {w.label}
          </Label>
        ))}
        <Label x={tx(13.3)} y={ROW_Y} size="sm" tone="success" show={timeline && s >= 1} delay={s === 1 ? 3.8 : 0}>
          attempt 4 works
        </Label>
      </g>
      <Label x={500} y={440} size="sm" tone="muted" wrap={860} show={s === 2} delay={0.3}>
        + jitter: a small random extra wait, so clients that failed together do not retry together
      </Label>
      <Label x={500} y={500} size="sm" tone="danger" wrap={860} show={s === 2} delay={1.2}>
        limit: after 4 attempts, stop and fail loudly
      </Label>

      {/* timeouts */}
      <Box x={(tx(0) + 945) / 2} y={460} w={945 - tx(0)} h={56} label="no timeout: waits forever ..." labelSize="sm" tone="danger" fill="soft" dashed show={s === 3} />
      <Box x={tx(5)} y={580} w={10 * PX} h={56} label="no reply ..." labelSize="sm" tone="warning" fill="soft" dashed show={s === 3} delay={0.6} />
      <Arrow from={[tx(10), 540]} to={[tx(10), 630]} head="none" dashed tone="warning" show={s === 3} delay={1.2} />
      <Label x={tx(10)} y={522} size="xs" tone="warning" show={s === 3} delay={1.2}>
        timeout 10 s
      </Label>
      <Box x={tx(11)} y={580} w={PX} h={56} label="2" mono labelSize="sm" tone="success" fill="soft" show={s === 3} delay={1.8} />
      <Label x={tx(13.6)} y={580} size="sm" tone="success" show={s === 3} delay={2}>
        error, then retry
      </Label>

      {/* retry only transient errors */}
      <Table
        x={60}
        y={170}
        columns={['error', 'kind', 'action']}
        colW={[420, 220, 240]}
        rowH={62}
        rows={[
          ['timeout, connection reset', 'transient', 'retry'],
          ['service busy', 'transient', 'retry'],
          ['wrong password', 'permanent', 'fail fast'],
          ['text in a number column', 'permanent', 'fail fast'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'danger', 3: 'danger' }}
        show={s === 4}
      />

      {/* the danger: a retried write */}
      <Box x={CLIENT_X} y={300} w={220} h={80} label="pipeline task" labelSize="sm" tone="ink" fill="surface" show={db} />
      <Box x={DB_X} y={300} w={220} h={80} label="database" labelSize="sm" tone="accent" fill="soft" show={db} />
      {s === 5 && <Travel key="req1" path={[[CLIENT_X + 110, 282], [DB_X - 110, 282]]} label="INSERT 42" tone="info" absorb delay={0.2} duration={1.4} />}
      {s === 5 && <Travel key="ack1" path={[[DB_X - 110, 322], [CLIENT_X + 110, 322]]} until={0.45} label="ok" tone="info" delay={2.2} duration={1.4} />}
      <Label x={495} y={365} size="sm" tone="danger" show={s === 5} delay={3}>
        reply lost
      </Label>
      <Label x={CLIENT_X} y={370} size="sm" tone="warning" show={s === 5 || s === 6} delay={s === 5 ? 3.6 : 0}>
        timeout!
      </Label>
      {s === 6 && <Travel key="req2" path={[[CLIENT_X + 110, 282], [DB_X - 110, 282]]} label="INSERT 42" tone="info" absorb delay={0.4} duration={1.4} />}
      {s === 7 && <Travel key="req3" path={[[CLIENT_X + 110, 282], [DB_X - 110, 282]]} label="UPSERT 42" tone="info" absorb delay={0.4} duration={1.4} />}
      <Table
        x={DB_X - 130}
        y={420}
        columns={['order_id', 'amount']}
        colW={[140, 120]}
        rowH={54}
        rows={rows}
        rowKeys={rows.map((_, i) => `r${i}`)}
        highlightRows={s === 6 ? { 0: 'danger', 1: 'danger' } : s === 7 ? { 0: 'success' } : {}}
        show={db}
        delay={s === 5 ? 1.5 : 0}
      />
      <Label x={330} y={520} size="sm" tone={s === 7 ? 'success' : 'danger'} wrap={480} show={s === 6 || s === 7} delay={2}>
        {s === 7 ? 'upsert keyed on order_id: the retry updates the same row' : 'the retry inserted order 42 a second time'}
      </Label>

      <Table
        x={60}
        y={170}
        columns={['rule', 'why']}
        colW={[400, 480]}
        rowH={62}
        rows={[
          ['timeout per attempt', 'a hang becomes an error'],
          ['backoff + jitter', 'let the service recover'],
          ['limit, then alert', 'fail loudly'],
          ['transient errors only', 'permanent ones repeat'],
          ['idempotent writes', 'a retry may repeat a write'],
        ]}
        highlightRows={{ 4: 'accent' }}
        show={s === 8}
      />
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 8} delay={0.4}>
        Timeout per attempt, exponential backoff with jitter, a limit, transient errors only, idempotent writes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Retry safely',
  steps: [
    { caption: 'A pipeline task calls a service, and attempt 1 fails with a network blip. Errors like this are **transient**: short-lived, and often gone a moment later. So we **retry**.', duration: 8500 },
    { caption: 'Each failure is followed by a longer wait: 1 second, then 2, then 4. Doubling the wait is **exponential backoff**. It gives a struggling service time to recover instead of hammering it. Attempt 4 works.', duration: 11000 },
    { caption: 'Two more rules. Add **jitter**, a small random extra wait, so many clients that failed at once do not retry at the same instant. And set a **limit**: after a few attempts, stop and fail loudly.', duration: 10500 },
    { caption: 'Every attempt also needs a **timeout**. Without one, a call to a server that never answers waits forever and the pipeline stalls with no error. With a 10 second timeout, the hang becomes an error, and the error can be retried.', duration: 11500 },
    { caption: 'Retry only transient errors. A wrong password or a bad row fails the same way every time, so retrying just wastes time and hides the real problem. Fail fast instead.', duration: 9500 },
    { caption: 'Now the danger. The task inserts order 42. The database saves the row, but the reply is **lost** on the way back. The task only sees a timeout.', duration: 10000 },
    {
      caption: 'The task retries the insert, and order 42 is now in the table **twice**. A timeout means "I don\'t know what happened", not "it failed".',
      duration: 10000,
      checkpoint: {
        prompt: 'The insert reached the database and was saved, but the reply was lost. The task times out and retries. How many rows does order 42 have now?',
        options: ['One: the database rejects the retry', 'Two: the retry inserts it again', 'Zero: the timeout rolled it back'],
        answer: 1,
        explanation: 'The first insert really happened. A plain INSERT has no way to know it is a repeat, so the retry adds a duplicate.',
      },
    },
    { caption: 'The fix is an **idempotent** write: doing it twice has the same effect as once. An **upsert** keyed on `order_id` inserts the row, or updates it if that id exists, so the retry changes nothing.', duration: 11000 },
    { caption: 'The interview answer: retry transient errors with a timeout per attempt, exponential backoff with jitter and a maximum number of attempts, then fail loudly. A timeout does not mean the write failed, so only retry idempotent writes.', duration: 11000 },
  ],
  Scene,
});

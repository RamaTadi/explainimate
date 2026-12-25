'use client';
import { Box, Cells, CodeBlock, Counter, Label, NetNode, Queue, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens success · requests info · rejected requests danger
 *   the bucket and server ink · the key number accent
 */

const CAP = 5;
// tokens left in the bucket after each step (capacity 5, refill 1 per second)
const TOKENS: Record<number, number> = { 0: 5, 1: 4, 2: 0, 3: 0, 4: 3 };
const ALLOWED: Record<number, number> = { 0: 0, 1: 1, 2: 5, 3: 5, 4: 5 };
const REJECTED: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 1, 4: 1 };

const CLIENT: [number, number] = [165, 500];
const GATE: [number, number] = [500, 500];
const SERVER: [number, number] = [835, 500];
const TOKEN_Y = 280;

const CODE = `def allow(self):
    now = time.monotonic()
    refill = (now - self.last) * self.rate
    self.tokens = min(self.cap, self.tokens + refill)
    self.last = now
    if self.tokens >= 1:
        self.tokens -= 1
        return True
    return False`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const tokens = TOKENS[s] ?? 0;
  const tx = 500 - (CAP * 54 - 6) / 2;
  const tokenAt = (i: number): [number, number] => [tx + 24 + i * 54, TOKEN_Y];
  // the leaky-bucket queue: a burst of 4 waits, then leaves one per second
  const leaky = s === 6 ? ['r1', 'r2', 'r3', 'r4'] : [];

  return (
    <>
      <SceneTitle sub="each request spends one token">Token bucket</SceneTitle>

      {/* the bucket and its refill */}
      <Label x={500} y={180} size="sm" tone="success" show={main}>
        refill: +1 token every second
      </Label>
      <Box x={500} y={TOKEN_Y} w={340} h={96} fill="none" tone="ink" show={main} />
      <Cells values={Array.from({ length: CAP }, (_, i) => (i < tokens ? '●' : null))} x={tx} y={TOKEN_Y} cell={48} indices={false} highlight={Object.fromEntries(Array.from({ length: tokens }, (_, i) => [i, 'success']))} show={main} delay={s >= 1 && s <= 3 ? 0.9 : s === 4 ? 1.2 : 0} />
      <Label x={500} y={352} size="sm" tone="muted" show={main}>
        bucket: holds at most 5 tokens
      </Label>
      {s === 4 && [0, 1, 2].map((i) => <Travel key={`drip${i}`} path={[[500, 215], tokenAt(i)]} label="●" tone="success" absorb delay={0.3 * i} duration={0.8} />)}

      {/* client → gate → server */}
      <NetNode kind="client" x={110} y={500} size={100} label="client" show={main} />
      <Box x={GATE[0]} y={GATE[1]} w={170} h={64} label="token?" labelSize="sm" show={main} glow={s === 3} glowTone="danger" />
      <NetNode kind="server" x={890} y={500} size={100} label="server" show={main} />

      {/* step 1: one request, one token */}
      {s === 1 && <Travel key="r1" path={[CLIENT, [415, 500]]} label="req" tone="info" duration={0.9} absorb />}
      {s === 1 && <Travel key="t1" path={[tokenAt(4), [500, 468]]} label="●" tone="success" delay={0.9} duration={0.5} absorb />}
      {s === 1 && <Travel key="r1b" path={[[585, 500], SERVER]} label="req" tone="info" delay={1.4} duration={0.8} absorb />}

      {/* step 2: a burst of four at once */}
      {s === 2 &&
        [0, 1, 2, 3].map((i) => (
          <g key={`b${i}`}>
            <Travel path={[CLIENT, [415, 500]]} label="req" tone="info" delay={i * 0.18} duration={0.9} absorb />
            <Travel path={[tokenAt(3 - i), [500, 468]]} label="●" tone="success" delay={0.9 + i * 0.18} duration={0.5} absorb />
            <Travel path={[[585, 500], SERVER]} label="req" tone="info" delay={1.4 + i * 0.18} duration={0.8} absorb />
          </g>
        ))}

      {/* step 3: empty bucket, the 6th request is rejected */}
      {s === 3 && <Travel key="r6" path={[CLIENT, [415, 500], [500, 560], [500, 610]]} label="req" tone="danger" duration={1.4} />}
      <Label x={640} y={612} size="sm" tone="danger" weight={650} show={s === 3 || s === 4} delay={s === 3 ? 1.4 : 0}>
        429 Too Many Requests
      </Label>

      <Counter x={250} y={680} value={ALLOWED[s] ?? 0} size="lg" label="allowed" tone="info" show={main} delay={1.6} />
      <Counter x={750} y={680} value={REJECTED[s] ?? 0} size="lg" label="rejected" tone="danger" show={main} delay={1.4} />
      <Label x={500} y={430} size="sm" tone="accent" weight={650} show={s === 4} delay={1.6}>
        3 seconds later: 3 tokens back
      </Label>

      {/* the code: lazy refill, no timer */}
      <CodeBlock x={50} y={150} w={900} lineH={44} code={CODE} highlight={s === 5 ? [3, 4] : []} focus show={s === 5} />
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.8}>
        per client: just a token count and the time of the last request
      </Label>

      {/* leaky bucket */}
      <Label x={500} y={190} size="md" weight={650} show={s === 6}>
        Leaky bucket: a queue that drains at a fixed rate
      </Label>
      <NetNode kind="client" x={110} y={400} size={100} label="client" show={s === 6} />
      <Queue items={leaky.map((id) => ({ id, label: 'req', tone: 'info' as const }))} x={230} y={400} capacity={5} slot={84} label="queue (holds 5)" show={s === 6} delay={0.3} />
      <NetNode kind="server" x={890} y={400} size={100} label="server" show={s === 6} />
      {s === 6 && [0, 1, 2, 3].map((i) => <Travel key={`leak${i}`} path={[[280, 400], [835, 400]]} label="req" tone="info" delay={1.2 + i * 1.1} duration={0.9} absorb />)}
      <Label x={560} y={540} size="sm" tone="success" show={s === 6} delay={1.2}>
        out: 1 request per second, however bursty the input
      </Label>
      <Label x={560} y={590} size="sm" tone="danger" show={s === 6} delay={1.6}>
        queue full: the next request is rejected
      </Label>

      {/* comparison */}
      <Table
        x={50}
        y={190}
        columns={['', 'token bucket', 'leaky bucket']}
        colW={[240, 330, 330]}
        rowH={64}
        rows={[
          ['a burst', 'passes at once', 'waits in line'],
          ['output', 'bursty, avg ≤ rate', 'smooth, = rate'],
          ['rejects when', 'no token left', 'queue is full'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 7}
      />
      <Label x={500} y={530} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.4}>
        capacity bounds the burst · refill rate bounds the average
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Spend a token',
  steps: [
    { caption: 'A **token bucket** for one client: it holds at most **5 tokens** (its capacity) and refills at **1 token per second**. A quiet client has a full bucket. Every request must take one token to pass.', duration: 10000 },
    { caption: 'A request arrives. The gate takes one token from the bucket and lets the request through to the server. Four tokens left.', duration: 8000 },
    { caption: 'Now a **burst**: four requests at the same instant. Each takes a token, so all four pass. The bucket is empty. Saved-up tokens are what make a burst possible.', duration: 10000 },
    {
      caption: 'A sixth request arrives a moment later. There is no token, so the gate rejects it with **429 Too Many Requests**. The client must wait for tokens to drip back.',
      duration: 10000,
      checkpoint: {
        prompt: 'The bucket is empty and another request arrives right away. What happens?',
        options: ['It waits in line for the next token', 'It is rejected', 'It passes, and the bucket goes negative'],
        answer: 1,
        explanation: 'A token bucket does not queue: with no token available, the request is rejected straight away (usually HTTP 429).',
      },
    },
    { caption: 'Three seconds later, three tokens have dripped in, so three more requests could pass. Over a long time a client can never average more than the **refill rate**, because tokens arrive only that fast.', duration: 11000 },
    { caption: 'In code there is no timer. On each request, add *(seconds since last request) × rate* tokens, cap at the capacity, then spend one if there is one. Each client needs just two numbers.', duration: 11000 },
    { caption: 'The **leaky bucket** is the smoothing cousin. Requests join a queue of fixed size and leave at a constant rate, like water from a hole. A burst waits in line instead of passing at once; only a full queue rejects.', duration: 12000 },
    { caption: 'The interview answer: a token bucket allows bursts up to its capacity and averages the refill rate; a leaky bucket queues and drains at a fixed rate, giving a smooth output.', duration: 10000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, CodeBlock, Counter, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client A (sends too much) warning · client B (normal) info · the limiter accent · the server ink
 *   rejected requests danger · requests that pass success
 * The limit (10 requests per second per API key) and rates are illustrative.
 */

const A: [number, number] = [110, 250];
const B: [number, number] = [110, 500];
const LIM: [number, number] = [470, 375];
const SRV: [number, number] = [850, 375];

const RESP = `HTTP/1.1 429 Too Many Requests
Retry-After: 1`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 3;
  const limiter = s >= 1 && s <= 3;
  const into = (from: [number, number], dy = 0): [number, number][] => [[from[0] + 60, from[1] + dy], [limiter ? LIM[0] - 95 : SRV[0] - 55, limiter ? LIM[1] + (from === A ? -40 : 40) : SRV[1]]];

  return (
    <>
      <SceneTitle sub="cap how often each client may call you">Rate limiting</SceneTitle>

      <NetNode kind="client" x={A[0]} y={A[1]} label="client A" sub="50 req/s" size={84} tone="warning" show={net} />
      <NetNode kind="client" x={B[0]} y={B[1]} label="client B" sub="2 req/s" size={84} tone="info" show={net} />
      <NetNode kind="server" x={SRV[0]} y={SRV[1]} label="API server" size={100} tone={s === 0 ? 'danger' : 'ink'} glow={s === 0} show={net} />
      <Meter x={770} y={515} w={160} h={16} value={s === 0 ? 1 : 0.35} tone={s === 0 ? 'danger' : 'success'} label="load" duration={2} delay={0.6} show={net} />

      {/* step 0: no limit */}
      {s === 0 &&
        [0, 1, 2, 3, 4].map((i) => <Travel key={`a0${i}`} path={into(A, -12 + i * 6)} label="req" size="xs" tone="warning" absorb delay={i * 0.35} duration={1.2} />)}
      {s === 0 && <Travel key="b0" path={into(B)} label="req" size="xs" tone="info" absorb delay={0.6} duration={1.6} />}
      <Label x={500} y={660} size="sm" tone="danger" wrap={880} show={s === 0} delay={2}>
        one heavy client overloads the server, and client B gets slow answers too
      </Label>

      {/* the limiter */}
      <Box x={LIM[0]} y={LIM[1]} w={190} h={300} label="rate limiter" sub="10 req/s per key" tone="accent" fill="soft" show={limiter} />
      <Arrow from={[LIM[0] + 97, LIM[1]]} to={[SRV[0] - 55, SRV[1]]} tone="success" show={limiter} />
      <Arrow from={[A[0] + 50, A[1]]} to={[LIM[0] - 97, LIM[1] - 40]} tone="warning" show={limiter} />
      <Arrow from={[B[0] + 50, B[1]]} to={[LIM[0] - 97, LIM[1] + 40]} tone="info" show={limiter} />
      <Counter x={LIM[0]} y={LIM[1] - 100} value={c.pick({ 1: 10, 2: 11 })} label="A this second" size="md" tone={s >= 2 ? 'danger' : 'warning'} show={limiter && s <= 3} />

      {limiter && <Travel key={`pass${s}`} path={[[LIM[0] + 97, LIM[1] + 20], [SRV[0] - 55, SRV[1] + 20]]} label="ok" size="xs" tone="success" absorb delay={0.6} duration={0.9} />}
      {s >= 1 && s <= 2 && <Travel key={`rej${s}`} path={[[LIM[0] - 97, LIM[1] - 60], [A[0] + 60, A[1] + 30]]} label="429" size="xs" tone="danger" absorb delay={1.4} duration={0.9} />}
      {s === 2 && <Travel key="b-ok" path={[[B[0] + 50, B[1]], [LIM[0] - 97, LIM[1] + 40]]} label="B req" size="xs" tone="info" absorb delay={2.4} duration={0.9} />}
      <Label x={LIM[0]} y={580} size="xs" tone="success" show={s === 2} delay={3.3}>
        B is under its limit: passes
      </Label>
      <CodeBlock x={200} y={600} w={600} code={RESP} lang="text" lineNumbers={false} show={s === 1} delay={1.6} />
      <Label x={500} y={690} size="sm" tone="success" wrap={880} show={s === 3} delay={0.3}>
        the extra load is refused cheaply at the door; the server stays healthy for everyone
      </Label>

      {/* why */}
      <Table
        x={40}
        y={180}
        columns={['why limit', 'example']}
        colW={[330, 590]}
        rowH={64}
        rows={[
          ['protect from overload', 'a buggy script in a loop'],
          ['stop abuse', 'password guessing, scraping'],
          ['fairness', 'one customer cannot starve others'],
          ['cost and plans', 'free tier: 100 calls a day'],
        ]}
        show={s === 4}
      />

      {/* where */}
      <NetNode kind="client" x={110} y={360} label="clients" size={84} tone="info" show={s === 5} />
      <Box x={430} y={360} w={240} h={90} label="reverse proxy" sub="limit here, at the edge" tone="accent" fill="soft" show={s === 5} />
      {[0, 1, 2].map((i) => (
        <NetNode key={`app${i}`} kind="server" x={840} y={230 + i * 140} size={70} label={i === 1 ? 'app servers' : undefined} tone="ink" show={s === 5} />
      ))}
      <Arrow from={[160, 360]} to={[305, 360]} tone="info" show={s === 5} />
      {[0, 1, 2].map((i) => (
        <Arrow key={`ap${i}`} from={[555, 360]} to={[800, 230 + i * 140]} tone="faint" show={s === 5} />
      ))}
      <NetNode kind="cache" x={430} y={560} size={70} label="shared counters" tone="accent" show={s === 5} delay={0.8} />
      <Arrow from={[430, 410]} to={[430, 520]} tone="accent" dashed head="both" show={s === 5} delay={0.8} />
      <Label x={500} y={690} size="sm" tone="muted" wrap={880} show={s === 5} delay={1.4}>
        several proxies share one count per key, or each would allow the full limit
      </Label>

      <Table
        x={40}
        y={180}
        columns={['limit by', 'good for']}
        colW={[330, 590]}
        rowH={64}
        rows={[
          ['user or API key', 'fair shares, paid plans'],
          ['IP address', 'visitors not logged in'],
          ['endpoint', 'strict limit on /login'],
        ]}
        show={s >= 6}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={880} show={s >= 6} delay={0.3}>
        Clients that get 429 should wait for Retry-After and back off, not retry at once.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Too many requests',
  steps: [
    { caption: 'Client A runs a buggy script that sends 50 requests a second; client B sends 2. With no limit, the server does whatever it is asked, gets overloaded, and **everyone**, including B, gets slow answers or errors.', duration: 12000 },
    { caption: 'A **rate limiter** sits in front and counts requests per client: at most 10 per second per API key (illustrative). Requests within the limit pass. Extra ones get **429 Too Many Requests**, often with a `Retry-After` header saying when to try again.', duration: 13500 },
    {
      caption: 'A has already used its 10 requests this second and sends an 11th: rejected instantly with 429. B sends a request: it is well under its own limit, so it passes. Limits are counted **per client**.',
      duration: 12500,
      checkpoint: {
        prompt: 'The limit is 10 requests per second per key. A has sent 10 this second and sends an 11th. B sends its 2nd. What happens?',
        options: ['Both are rejected', 'A gets 429; B passes', 'Both pass; the server copes'],
        answer: 1,
        explanation: 'Each key has its own count. A is over its limit, B is not, so only A is refused.',
      },
    },
    { caption: 'Rejecting at the door is cheap: the limiter answers almost instantly without doing the real work, so the server stays healthy for all well-behaved clients.', duration: 9500 },
    { caption: 'Why limit at all: protect the system from overload, stop abuse such as password guessing and scraping, keep things **fair** between customers, and enforce paid plans.', duration: 10500 },
    { caption: 'Where: usually at the edge, in the **reverse proxy** or API gateway, before any expensive work. With several proxies, the counts live in a **shared store**, or each proxy would allow the full limit on its own.', duration: 12000 },
    { caption: 'What to count by: user or API key, IP address for anonymous visitors, and stricter limits on sensitive endpoints such as login. The interview answer: rate limiting caps requests per client per time window, rejecting extras with 429 at the edge to protect capacity and keep things fair.', duration: 14000 },
  ],
  Scene,
});

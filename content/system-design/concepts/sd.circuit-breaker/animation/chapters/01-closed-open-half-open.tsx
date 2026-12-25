'use client';
import { Arrow, Box, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   caller ink · the sick service info (danger while failing)
 *   breaker states: closed success · open danger · half-open warning
 *   requests in flight info · failures danger · fallback answers muted
 * Threshold (5 failures) and cool-down (30 s) are illustrative.
 */

type St = 'closed' | 'open' | 'half-open';
const ST_TONE: Record<St, Tone> = { closed: 'success', open: 'danger', 'half-open': 'warning' };
const NODE: Record<St, [number, number]> = { closed: [200, 470], open: [800, 470], 'half-open': [500, 640] };
const CALLER: [number, number] = [110, 215];
const BRK: [number, number] = [450, 215];
const SVC: [number, number] = [840, 215];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick<St>({ 0: 'closed', 2: 'open', 4: 'half-open', 5: 'closed' });
  const machine = s <= 5;
  const failures = c.pick<number>({ 0: 0, 1: 5, 2: 5, 5: 0 });
  const svcTone: Tone = s <= 3 ? 'danger' : s === 4 ? 'warning' : 'info';
  const lit = (a: St, b: St) => (s === 2 && a === 'closed' && b === 'open') || (s === 4 && a === 'open' && b === 'half-open') || (s === 5 && a === 'half-open' && b === 'closed');

  return (
    <>
      <SceneTitle sub="stop calling a service that keeps failing">Circuit breaker</SceneTitle>

      {/* the call path */}
      <Box x={CALLER[0]} y={CALLER[1]} w={150} h={64} label="caller" tone="ink" fill="surface" show={machine} />
      <Box x={BRK[0]} y={BRK[1]} w={230} h={74} label={`breaker: ${st}`} labelSize="sm" tone={ST_TONE[st]} fill="soft" glow={s === 2 || s === 4 || s === 5} glowTone={ST_TONE[st]} show={machine} />
      <NetNode kind="server" x={SVC[0]} y={SVC[1]} label="recommendations" size={90} tone={svcTone} show={machine} />
      <Arrow from={[CALLER[0] + 78, CALLER[1]]} to={[BRK[0] - 118, BRK[1]]} tone="ink" show={machine} />
      <Arrow from={[BRK[0] + 118, BRK[1]]} to={[SVC[0] - 50, SVC[1]]} tone={st === 'open' ? 'danger' : 'ink'} dashed={st === 'open'} show={machine} />
      <Counter x={BRK[0]} y={320} value={failures} label="failures in a row (trip at 5)" size="md" tone={failures >= 5 ? 'danger' : 'ink'} show={machine && s <= 5} />

      {/* step 0-1: calls that wait and fail */}
      {(s === 0 || s === 1) &&
        [0, 1, 2].map((i) => (
          <Travel key={`slow${s}-${i}`} path={[[CALLER[0] + 78, CALLER[1] - 10 + i * 10], [SVC[0] - 50, SVC[1] - 10 + i * 10]]} label={s === 0 ? 'wait 2 s… fail' : 'fail'} size="xs" tone="danger" absorb delay={0.3 + i * 1.1} duration={1.4} />
        ))}
      <Label x={500} y={712} size="sm" tone="danger" show={s === 0} delay={1.5}>
        each call waits for its timeout, then fails
      </Label>

      {/* step 3: fail fast while open */}
      {s === 3 && <Travel key="ff" path={[[CALLER[0] + 78, CALLER[1]], [BRK[0] - 118, BRK[1]]]} label="request" size="xs" tone="info" absorb delay={0.3} duration={0.8} />}
      {s === 3 && <Travel key="fb" path={[[BRK[0] - 118, BRK[1] + 25], [CALLER[0] + 78, CALLER[1] + 25]]} label="fallback, instantly" size="xs" tone="muted" absorb delay={1.2} duration={0.8} />}
      <Label x={SVC[0]} y={310} size="xs" tone="muted" show={s === 2 || s === 3} delay={0.6}>
        no traffic: time to recover
      </Label>

      {/* step 4-5: one trial call */}
      {s === 4 && <Travel key="trial" path={[[BRK[0] + 118, BRK[1]], [SVC[0] - 50, SVC[1]]]} label="1 trial call" size="xs" tone="warning" absorb delay={0.6} duration={1} />}
      {s === 5 && <Travel key="ok" path={[[SVC[0] - 50, SVC[1] + 20], [BRK[0] + 118, BRK[1] + 20]]} label="OK" size="xs" tone="success" absorb delay={0.2} duration={0.9} />}

      {/* the state machine */}
      {(Object.keys(NODE) as St[]).map((k) => (
        <Box key={k} x={NODE[k][0]} y={NODE[k][1]} w={200} h={70} label={k} tone={ST_TONE[k]} fill={st === k ? 'soft' : 'surface'} glow={st === k} glowTone={ST_TONE[k]} show={machine} />
      ))}
      <Arrow from={[NODE.closed[0] + 104, NODE.closed[1]]} to={[NODE.open[0] - 104, NODE.open[1]]} tone={lit('closed', 'open') ? 'danger' : 'faint'} show={machine} />
      <Arrow from={[NODE.open[0] - 40, NODE.open[1] + 38]} to={[NODE['half-open'][0] + 60, NODE['half-open'][1] - 38]} tone={lit('open', 'half-open') ? 'warning' : 'faint'} show={machine} />
      <Arrow from={[NODE['half-open'][0] + 104, NODE['half-open'][1]]} to={[NODE.open[0] + 40, NODE.open[1] + 38]} bend={0.3} tone="faint" show={machine && s >= 4} />
      <Arrow from={[NODE['half-open'][0] - 60, NODE['half-open'][1] - 38]} to={[NODE.closed[0] + 40, NODE.closed[1] + 38]} tone={lit('half-open', 'closed') ? 'success' : 'faint'} show={machine} />
      <Label x={500} y={445} size="xs" tone={lit('closed', 'open') ? 'danger' : 'muted'} show={machine}>
        5 failures in a row
      </Label>
      <Label x={600} y={530} size="xs" anchor="end" tone={lit('open', 'half-open') ? 'warning' : 'muted'} show={machine}>
        cool-down over (30 s)
      </Label>
      <Label x={330} y={585} size="xs" anchor="end" tone={lit('half-open', 'closed') ? 'success' : 'muted'} show={machine}>
        trial succeeds
      </Label>
      <Label x={900} y={640} size="xs" tone="muted" show={machine && s >= 4}>
        trial fails
      </Label>

      <Table
        x={40}
        y={170}
        columns={['state', 'requests', 'leaves when']}
        colW={[200, 330, 390]}
        rowH={70}
        rows={[
          ['closed', 'pass through', 'failures hit limit'],
          ['open', 'fail fast', 'cool-down ends'],
          ['half-open', 'one trial', 'trial ok or fails'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger', 2: 'warning' }}
        show={s >= 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={880} show={s >= 6} delay={0.3}>
        Retries handle a brief blip; the breaker handles a failure that keeps going. Use both.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Closed, open, half-open',
  steps: [
    { caption: 'The recommendations service is failing. Each call waits for its timeout and then fails, holding the caller\'s threads, and retries pile even more load onto a service that is already struggling.', duration: 11500 },
    { caption: 'A **circuit breaker** sits in front of the call. In the **closed** state, like a closed electrical circuit, requests pass through and the breaker counts failures in a row. Here it reaches the limit: 5.', duration: 11500 },
    { caption: 'The breaker **trips** to **open**. Now it stops calling the service at all. The struggling service gets a break from traffic and time to recover.', duration: 10000 },
    {
      caption: 'While open, a new request **fails fast**: the breaker answers immediately with an error or a fallback, such as hiding recommendations, without waiting on the network.',
      duration: 11000,
      checkpoint: {
        prompt: 'The breaker is open, 10 seconds into a 30-second cool-down. A request arrives. What happens?',
        options: ['It is sent to the service', 'It fails immediately, without calling the service', 'It waits until the cool-down ends'],
        answer: 1,
        explanation: 'Open means "do not call". The breaker returns an error or fallback at once, which protects both the caller\'s threads and the sick service.',
      },
    },
    { caption: 'When the cool-down ends, the breaker goes **half-open**: it lets **one trial request** through to test whether the service has recovered.', duration: 10000 },
    { caption: 'The trial succeeds, so the breaker **closes** and resets the failure count; normal traffic resumes. Had it failed, the breaker would go back to open for another cool-down.', duration: 11000 },
    { caption: 'The three states side by side. Retries and breakers work together: retries ride out a brief blip, and the breaker stops the retrying once the failure clearly persists.', duration: 11000 },
    { caption: 'The interview answer: a circuit breaker counts failures to a dependency. Past a threshold it opens and fails fast so callers stay responsive and the service can recover; after a cool-down it half-opens to test with one request, then closes on success.', duration: 13000 },
  ],
  Scene,
});

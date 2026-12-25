'use client';
import { Arrow, Box, CodeBlock, Flow, Label, NetNode, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const REQ_X = 110;
const REQS = ['A', 'B', 'C', 'D', 'E'];
const reqY = (i: number) => 320 + i * 78;
const POOL_X = 500;
const CONN_Y = [390, 476, 562];
const DB: [number, number] = [855, 476];
const BOTTOM = 728;

type Conn = { user: string | null; tone: Tone };
/** who holds each pooled connection, per step */
function conns(s: number): Conn[] {
  const free: Conn = { user: null, tone: 'muted' };
  switch (s) {
    case 2:
      return [{ user: 'A', tone: 'accent' }, free, free];
    case 3:
      return [{ user: 'B', tone: 'success' }, free, free];
    case 4:
      return [{ user: 'A', tone: 'accent' }, { user: 'B', tone: 'accent' }, { user: 'C', tone: 'accent' }];
    case 5:
      return [{ user: 'A (leaked)', tone: 'danger' }, { user: 'B (leaked)', tone: 'danger' }, { user: 'C', tone: 'accent' }];
    default:
      return [free, free, free];
  }
}

function reqTone(s: number, i: number): Tone {
  if (s === 0) return 'warning';
  if (s === 2 && i === 0) return 'accent';
  if (s === 3 && i === 1) return 'success';
  if (s === 4) return i < 3 ? 'accent' : 'warning';
  if (s === 5) return i < 2 ? 'danger' : i === 2 ? 'accent' : 'warning';
  return 'muted';
}

const CODE = 'conn = pool.acquire()     # borrow\nconn.execute(...)         # BEGIN ... COMMIT\npool.release(conn)        # give it back';
const LEAK = 'conn = pool.acquire()\nconn.execute(...)         # raises an error\n# release never runs: leaked';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pool = conns(s);
  const usingPool = s >= 1 && s <= 5;

  return (
    <>
      <SceneTitle sub="open a few connections once, lend them out">Connection pooling</SceneTitle>
      <CodeBlock x={40} y={130} w={720} lineH={34} lang="python" code={s === 5 ? LEAK : CODE} show={s >= 2 && s <= 5} highlight={s === 2 ? [1] : s === 3 ? [3] : s === 5 ? [2, 3] : []} highlightTone={s === 5 ? 'danger' : 'accent'} />

      {REQS.map((r, i) => (
        <Box key={r} x={REQ_X} y={reqY(i)} w={150} h={54} label={`request ${r}`} labelSize="sm" tone={reqTone(s, i)} fill={reqTone(s, i) === 'muted' ? 'surface' : 'soft'} show={s <= 5} />
      ))}

      {/* without a pool: everyone connects directly */}
      {REQS.map((r, i) => (
        <Arrow key={`d${r}`} from={[REQ_X + 75, reqY(i)]} to={DB} trim={[8, 66]} tone="warning" show={s === 0} delay={i * 0.08} />
      ))}
      <Label x={500} y={260} size="sm" tone="warning" wrap={560} show={s === 0}>
        every request: handshake, login, a new worker on the server
      </Label>

      {/* the pool */}
      <Box x={POOL_X} y={476} w={270} h={290} dashed tone="faint" fill="none" tag="pool: 3 open connections" show={usingPool} />
      {pool.map((p, i) => (
        <Box key={i} x={POOL_X} y={CONN_Y[i]!} w={230} h={60} mono labelSize="sm" label={`conn ${i + 1}`} sub={p.user ? `held by ${p.user}` : 'free'} tone={p.tone} fill={p.user ? 'soft' : 'surface'} show={usingPool} glow={s === 3 && i === 0} />
      ))}
      {CONN_Y.map((y, i) => (
        <Flow key={i} from={[POOL_X + 118, y]} to={[DB[0] - 62, DB[1] + (i - 1) * 30]} tone="info" show={usingPool} speed={0.6} />
      ))}

      {/* borrow arrows */}
      <Arrow from={[REQ_X + 77, reqY(0)]} to={[POOL_X - 116, CONN_Y[0]!]} trim={[4, 6]} tone="accent" show={s === 2} label="borrow" labelSize="xs" />
      <Arrow from={[POOL_X - 116, CONN_Y[0]! + 12]} to={[REQ_X + 77, reqY(0) + 12]} trim={[6, 4]} tone="faint" dashed show={s === 3} />
      <Arrow from={[REQ_X + 77, reqY(1)]} to={[POOL_X - 116, CONN_Y[0]! + 20]} trim={[4, 6]} tone="success" show={s === 3} label="B reuses it" labelSize="xs" />
      {[0, 1, 2].map((i) => (
        <Arrow key={`b${i}`} from={[REQ_X + 77, reqY(i)]} to={[POOL_X - 116, CONN_Y[i]!]} trim={[4, 6]} tone={s === 5 && i < 2 ? 'danger' : 'accent'} show={s === 4 || s === 5} />
      ))}
      <Label x={40} y={reqY(4) + 46} anchor="start" size="sm" tone="warning" show={s === 4 || s === 5}>
        D and E wait in a queue
      </Label>

      <NetNode kind="db" x={DB[0]} y={DB[1]} size={110} show={s <= 5} label="database" sub={s === 0 ? '5 connections opened' : usingPool ? 'sees only 3' : undefined} tone={s === 0 ? 'warning' : 'ink'} />

      {/* summary */}
      <Label x={60} y={190} anchor="start" size="md" weight={650} show={s === 6}>
        Pooling, with judgment
      </Label>
      <Label x={60} y={260} anchor="start" size="sm" tone="success" show={s === 6}>
        borrow late, return early, always return (finally)
      </Label>
      <Label x={60} y={330} anchor="start" size="sm" tone="warning" show={s === 6}>
        no slow outside calls while holding a connection
      </Label>
      <Label x={60} y={400} anchor="start" size="sm" tone="muted" show={s === 6}>
        bigger is not faster: size to what the database handles
      </Label>
      <Label x={60} y={470} anchor="start" size="sm" tone="accent" show={s === 6}>
        watch how long requests wait for a connection
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={940} show={s === 0}>
        no pool: a new connection per request, paid every time
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={940} show={s === 1}>
        the pool opens 3 connections once and keeps them open
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={940} show={s === 2}>
        A borrows conn 1 and runs its whole transaction on it
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 3}>
        returned and reused: no new handshake, no new login
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={940} show={s === 4}>
        all 3 borrowed: new requests wait; the database stays at 3
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={940} show={s === 5}>
        a leak: never returned, so the pool shrinks until all wait
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Borrow a connection, give it back',
  steps: [
    { caption: 'A **connection** is a logged-in session between the app and the database. Here every request opens its own: a network handshake, a login check, and a new worker with its own memory on the server. Under load, that cost piles up and the database hits its connection limit.', duration: 11000 },
    { caption: 'A **connection pool** opens a few connections once, here 3, and keeps them open for the life of the app.', duration: 7000 },
    { caption: 'Request A **borrows** a free connection and runs its queries. A whole transaction, from `BEGIN` to `COMMIT`, stays on that one connection.', duration: 8000 },
    { caption: 'A **returns** the connection to the pool. Request B borrows the same one at once: no handshake, no login. That reuse is the whole speed-up.', duration: 8000 },
    {
      caption: 'A, B and C hold all 3 connections. D and E arrive, so they **wait** in a queue until a connection comes back, or give up after a timeout. The database still sees only 3 connections, so it is never swamped.',
      checkpoint: {
        prompt: 'The pool has 3 connections and all are borrowed. Request D arrives. What happens?',
        options: ['The pool opens a 4th connection for D', 'D waits until a connection is returned, or times out', 'D shares C\'s connection in the middle of C\'s transaction'],
        answer: 1,
        explanation: 'A pool has a fixed size. Extra requests queue for the next returned connection (or fail after a timeout), which caps the load on the database.',
      },
      duration: 10500,
    },
    { caption: 'The classic bug: an error skips `pool.release`, so the connection is **leaked**, never returned. Each leak shrinks the pool, until every request waits. Always release in a `finally` block (or a `with` block).', duration: 10000 },
    { caption: 'Interview judgment: borrow late, return early, and never hold a connection while calling a slow outside service. A **bigger pool is not faster**: the database can only run so much at once, so size the pool to the database and watch wait times.', duration: 10500 },
  ],
  Scene,
});

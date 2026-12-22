'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   requests ink · database info · open pooled connections success (idle) / accent (busy)
 *   messages in flight warning · waiting requests muted · overload danger
 * Request counts, pool sizes and limits are illustrative.
 */

const REQ_X = 120;
const REQ_Y = [250, 340, 430, 520, 610];
const POOL = { x: 300, y: 180, w: 330, h: 500 };
const CONN_X = 465;
const CONN_Y = [300, 430, 560];
const DB: Point = [850, 430];

type ConnState = { who?: string };
const CONNS: Record<number, ConnState[]> = {
  2: [{}, {}, {}],
  3: [{ who: 'r1' }, {}, {}],
  4: [{}, {}, {}],
  5: [{ who: 'r1' }, { who: 'r2' }, { who: 'r3' }],
  6: [{ who: 'r1' }, { who: 'r4' }, { who: 'r3' }],
};

const CODE = 'from psycopg_pool import ConnectionPool\n\npool = ConnectionPool(db_url, max_size=3)\n\ndef handle(request):\n    # borrow; it is returned when the block ends\n    with pool.connection() as conn:\n        return conn.execute(QUERY).fetchall()';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pooled = s >= 2 && s <= 6;
  const conns = c.pick(CONNS);
  const reqCount = c.pick<number>({ 0: 1, 1: 5, 2: 0, 3: 1, 5: 5, 7: 0 });
  const reqTone = (i: number): Tone => (s === 6 && i === 4 ? 'muted' : 'ink');

  // step 0: the cost of opening a fresh connection for one request
  const handshake: [string, boolean][] = [
    ['connect', true],
    ['ok', false],
    ['log in', true],
    ['ok', false],
    ['query', true],
    ['rows', false],
    ['close', true],
  ];
  const A: Point = [REQ_X + 70, 430];
  const D: Point = [DB[0] - 60, 430];

  return (
    <>
      <SceneTitle sub="keep a few connections open and share them">Connection pooling</SceneTitle>

      <NetNode kind="db" x={DB[0]} y={DB[1]} size={90} label="database" tone={s === 1 ? 'danger' : 'info'} show={s <= 6} />
      {REQ_Y.map((y, i) => (
        <Box key={`r${i}`} x={REQ_X} y={s === 0 ? 430 : y} w={110} h={60} label={`r${i + 1}`} sub={s === 6 && i === 4 ? 'waiting' : undefined} mono labelSize="sm" tone={reqTone(i)} dashed={s === 6 && i === 4} show={i < reqCount} delay={s === 1 || s === 5 ? i * 0.12 : 0} />
      ))}

      {/* step 0: open, use, close, for every request */}
      {s === 0 &&
        handshake.map(([label, out], i) => (
          <Travel key={`h${i}`} path={out ? [A, D] : [D, A]} label={label} size="xs" tone={label === 'query' || label === 'rows' ? 'success' : 'warning'} delay={0.3 + i * 0.75} duration={0.7} absorb />
        ))}
      <Label x={500} y={560} size="sm" tone="muted" show={s === 0} delay={5.6} wrap={620}>
        Only one of these trips is the real work.
      </Label>

      {/* step 1: one fresh connection per request overloads the database */}
      {s === 1 && REQ_Y.map((y, i) => <Arrow key={`l${i}`} from={[REQ_X + 60, y]} to={[DB[0] - 50, DB[1] + (i - 2) * 14]} tone="danger" show delay={0.4 + i * 0.12} />)}
      <Box x={540} y={660} w={640} h={80} label="every connection costs database memory" sub="past its connection limit, new ones are refused" labelSize="sm" tone="danger" fill="soft" show={s === 1} delay={1.2} />

      {/* steps 2-6: the pool */}
      <Swimlane x={POOL.x} y={POOL.y} w={POOL.w} h={POOL.h} title="connection pool" sub="opened once, at start-up" tone="success" active={pooled} show={pooled} />
      {CONN_Y.map((y, i) => {
        const who = conns[i]?.who;
        return (
          <Box key={`c${i}-${who ?? 'idle'}`} x={CONN_X} y={y} w={210} h={74} label={`conn ${i + 1}`} sub={who ? `busy: ${who}` : 'idle, open'} mono labelSize="sm" tone={who ? 'accent' : 'success'} fill="soft" glow={(s === 3 && i === 0) || (s === 6 && i === 1)} glowTone="accent" show={pooled} delay={s === 2 ? 0.3 + i * 0.2 : s === 3 || s === 5 ? 0.9 + i * 0.1 : s === 6 && i === 1 ? 1.6 : 0} />
        );
      })}
      {CONN_Y.map((y, i) => (
        <Arrow key={`o${i}`} from={[CONN_X + 110, y]} to={[DB[0] - 50, DB[1] + (i - 1) * 20]} tone="success" dashed show={pooled} delay={s === 2 ? 0.8 : 0} />
      ))}
      {s === 3 && <Travel key="b1" path={[[REQ_X + 55, REQ_Y[0]!], [CONN_X - 110, CONN_Y[0]!]]} label="borrow" size="xs" tone="warning" delay={0.2} duration={0.7} absorb />}
      {s === 3 && <Travel key="q1" path={[[CONN_X + 110, CONN_Y[0]!], [DB[0] - 50, DB[1] - 20]]} label="query" size="xs" tone="warning" delay={1.4} duration={0.9} absorb />}
      {s === 4 && <Travel key="ret" path={[[CONN_X - 110, CONN_Y[0]!], [REQ_X + 55, REQ_Y[0]!]]} label="rows" size="xs" tone="success" delay={0.2} duration={0.8} absorb />}
      <Label x={CONN_X} y={650} size="sm" tone="success" show={s === 4} delay={0.8} wrap={300}>
        returned, still open for the next request
      </Label>
      {s === 6 && <Travel key="ret2" path={[[CONN_X, CONN_Y[1]! - 40], [REQ_X + 55, REQ_Y[1]!]]} label="r2 done" size="xs" tone="success" delay={0.2} duration={0.8} absorb />}
      {s === 6 && <Travel key="r4" path={[[REQ_X + 55, REQ_Y[3]!], [CONN_X - 110, CONN_Y[1]!]]} label="r4" size="xs" tone="warning" delay={1.1} duration={0.6} absorb />}
      <Label x={REQ_X + 20} y={700} size="xs" tone="muted" show={s === 6} delay={2} wrap={260}>
        r5 waits; too long = timeout error
      </Label>
      <Label x={REQ_X} y={700} size="sm" tone="warning" show={s === 5} delay={1.4}>
        r4, r5: ?
      </Label>

      {/* step 7: sizing */}
      <Box x={500} y={300} w={800} h={100} label="app servers × pool size ≤ database limit" sub="e.g. 10 servers × 20 = 200 connections (illustrative)" labelSize="md" tone="info" fill="soft" show={s === 7} />
      <Label x={500} y={440} size="sm" tone="muted" show={s === 7} delay={0.6} wrap={800}>
        A bigger pool is not always faster: the database still runs only so many queries at once.
      </Label>

      <CodeBlock x={60} y={200} w={880} code={CODE} highlight={[6, 7]} lineH={38} size="sm" show={s === 8} />
      <Label x={500} y={610} size="sm" tone="muted" show={s === 8} delay={0.6} wrap={820}>
        Borrow inside a with-block so the connection is always returned, even on errors.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Borrow and return',
  steps: [
    { caption: 'Without a pool, each request opens a fresh **connection** to the database: a network link plus a login check, several round trips. Only then does the query run, and then the connection is closed and thrown away.', duration: 12500 },
    { caption: 'Under load, hundreds of requests open hundreds of connections. Each one uses database memory, and past the database\'s **connection limit** new ones are refused. The database spends its effort on setup, not queries.', duration: 12500 },
    { caption: 'A **connection pool** opens a few connections once, when the app starts, and keeps them open. Here the pool holds three.', duration: 9000 },
    { caption: 'Request r1 **borrows** an idle connection from the pool and sends its query straight away: no connect, no login.', duration: 9500 },
    { caption: 'When the query finishes, r1 **returns** the connection to the pool. It is not closed; it stays open, ready for the next request.', duration: 9500 },
    {
      caption: 'Five requests arrive at once. Three borrow the three connections. Requests r4 and r5 find none free.',
      duration: 9000,
      checkpoint: {
        prompt: 'All three pooled connections are busy. What happens to request r4?',
        options: ['It opens a fourth connection', 'It waits until a connection is returned', 'The database runs it without a connection'],
        answer: 1,
        explanation: 'A pool has a maximum size. Extra requests wait in line for a returned connection, and fail with a timeout if they wait too long.',
      },
    },
    { caption: 'They **wait in line**. When r2 finishes and returns its connection, r4 takes it at once. If a request waits too long, it fails with a **timeout** error rather than overloading the database.', duration: 12000 },
    { caption: 'Each app server has its own pool, so size them together: servers × pool size must stay under the database\'s connection limit. A bigger pool is not always faster, because the database still runs only so many queries at once.', duration: 13000 },
    { caption: 'In code you borrow inside a `with` block, so the connection always goes back. Interview answer: a pool keeps a few open connections that requests borrow and return, skipping setup cost and capping the load on the database.', duration: 12000 },
  ],
  Scene,
});

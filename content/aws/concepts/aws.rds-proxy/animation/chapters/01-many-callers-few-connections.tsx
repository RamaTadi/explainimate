'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Lambda environments accent · database ink · proxy and its pooled connections success
 *   queries in flight warning · overload / refused connections danger
 * 8 environments stand in for hundreds; the pool of 3 stands in for a few dozen. Illustrative.
 */

const ENV_X = 120;
const envY = (i: number) => 200 + i * 64;
const DB: Point = [860, 420];
const PROXY: Point = [520, 420];
const POOL_Y = [360, 420, 480];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const nEnv = s === 0 ? 2 : 8;
  const proxy = s >= 3 && diagram;

  const used = s === 0 ? 0.25 : s <= 2 ? 1 : 0.375;

  return (
    <>
      <SceneTitle sub="many functions, a few shared database connections">RDS Proxy</SceneTitle>

      {/* environments */}
      {Array.from({ length: 8 }, (_, i) => (
        <NetNode key={`e${i}`} kind="function" x={ENV_X} y={envY(i)} size={50} tone="accent" show={diagram && i < nEnv} delay={s === 1 ? 0.1 * i : 0} />
      ))}
      <Label x={ENV_X} y={envY(7) + 56} size="xs" tone="muted" show={diagram}>
        {nEnv === 2 ? '2 environments' : '8 stand for hundreds'}
      </Label>

      {/* the database */}
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={110} label="PostgreSQL" sub="on RDS" tone={s === 1 || s === 2 ? 'danger' : 'ink'} glow={s === 1} show={diagram} />
      <Meter x={740} y={610} w={240} h={18} value={used} tone={used >= 1 ? 'danger' : 'success'} label="connections" valueLabel={used >= 1 ? 'full' : 'ok'} duration={1.4} delay={0.4} show={diagram} />

      {/* direct connections, no proxy */}
      {Array.from({ length: 8 }, (_, i) => (
        <Arrow key={`d${i}`} from={[ENV_X + 30, envY(i)]} to={[DB[0] - 60, DB[1] - 30 + i * 8]} tone={s === 2 ? 'faint' : s === 1 && i >= 6 ? 'danger' : 'accent'} head="none" show={!proxy && diagram && i < nEnv} delay={s === 1 ? 0.3 + 0.1 * i : 0} />
      ))}
      <Label x={560} y={envY(7) - 4} size="xs" tone="danger" show={s === 1} delay={1.6}>
        too many connections
      </Label>
      <Label x={480} y={660} size="sm" tone="muted" wrap={440} show={s === 2} delay={0.4}>
        At any instant most of these connections sit idle, yet each one holds memory on the database.
      </Label>

      {/* the proxy */}
      <Box x={PROXY[0]} y={PROXY[1]} w={190} h={240} tag="RDS Proxy" tone="success" fill="soft" glow={s === 3} glowTone="success" show={proxy} />
      {POOL_Y.map((y, k) => (
        <g key={`p${k}`}>
          <Box x={PROXY[0] + 30} y={y} w={90} h={40} label={`conn ${k + 1}`} labelSize="xs" tone="success" fill={s === 4 && k === 0 ? 'solid' : 'surface'} show={proxy} delay={s === 3 ? 0.6 + 0.2 * k : 0} />
          <Arrow from={[PROXY[0] + 95, y]} to={[DB[0] - 60, DB[1] - 20 + k * 20]} tone="success" head="none" show={proxy} delay={s === 3 ? 0.8 : 0} />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Arrow key={`c${i}`} from={[ENV_X + 30, envY(i)]} to={[PROXY[0] - 95, PROXY[1] - 70 + i * 20]} tone="faint" head="none" show={proxy} delay={s === 3 ? 0.4 : 0} />
      ))}

      {/* step 4: lend a connection for one query */}
      {s === 4 && <Travel key="q-in" path={[[ENV_X + 30, envY(2)], [PROXY[0] - 95, PROXY[1] - 30], [PROXY[0] + 30, POOL_Y[0]!]]} label="query" size="xs" duration={1.4} delay={0.3} absorb />}
      {s === 4 && <Travel key="q-db" path={[[PROXY[0] + 95, POOL_Y[0]!], [DB[0] - 60, DB[1] - 20]]} label="query" size="xs" duration={0.9} delay={1.8} absorb />}
      {s === 4 && <Travel key="q-back" path={[[PROXY[0] - 95, PROXY[1] - 30], [ENV_X + 30, envY(2)]]} label="rows" size="xs" tone="success" duration={1.1} delay={3.1} absorb />}
      <Label x={PROXY[0]} y={PROXY[1] + 150} size="xs" tone="success" show={s === 4} delay={3.3}>
        conn 1 returned to the pool
      </Label>

      {/* step 5: busy pool and failover */}
      <Label x={PROXY[0]} y={PROXY[1] + 150} size="xs" tone="muted" show={s === 5}>
        pool busy: callers wait briefly
      </Label>
      <Label x={PROXY[0]} y={PROXY[1] + 182} size="xs" tone="muted" show={s === 5} delay={1}>
        failover: client connections stay open
      </Label>

      <Table
        x={60}
        y={190}
        columns={['fix', 'what it does']}
        colW={[330, 550]}
        rowH={66}
        rows={[
          ['RDS Proxy', 'shares a few real connections'],
          ['reserved concurrency', 'caps functions, so connections'],
          ['SQS in front', 'turns a spike into a steady stream'],
          ['connection outside handler', 'reused by warm requests'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s === 6}
      />

      <Label x={500} y={390} size="md" wrap={860} show={s === 7} delay={0.2}>
        Each environment holds its own connection; RDS Proxy pools a few real ones and lends them per query or transaction.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Many callers, few connections',
  steps: [
    { caption: 'Two Lambda environments, each with its own **connection** to the database: an open, logged-in session. The database has plenty of room.', duration: 8500 },
    { caption: 'A traffic spike: Lambda scales to hundreds of environments, and each opens its own connection. The database hits its **connection limit**, and new ones are refused with "too many connections".', duration: 12000 },
    { caption: 'The waste: each function talks to the database only for a few milliseconds per request. At any instant most connections sit idle, yet every one costs the database memory.', duration: 10500 },
    {
      caption: 'Put **RDS Proxy** in between. Functions connect to the proxy instead; the proxy keeps a small **pool** of real database connections. The database now sees only a few.',
      duration: 11000,
      checkpoint: {
        prompt: 'Hundreds of functions each need to run a short query. How can the database serve them without hundreds of connections?',
        options: ['Give the database more connections forever', 'Share a few real connections, lending one per query', 'Open a new connection for every query'],
        answer: 1,
        explanation: 'A connection pool lends one of a few real connections to each caller only while its query or transaction runs.',
      },
    },
    { caption: 'A function sends a query. The proxy **lends** it pooled connection 1, the query runs, and the rows come back. Connection 1 returns to the pool for the next caller.', duration: 11000 },
    { caption: 'If every pooled connection is busy, callers **wait briefly** instead of overloading the database. During a failover, the proxy keeps the functions\' connections open and reconnects behind them.', duration: 11000 },
    { caption: 'Fixes that work together: the proxy, **reserved concurrency** to cap how many functions run, a **queue** to smooth spikes, and connections created outside the handler.', duration: 10000 },
    { caption: 'The interview answer: each Lambda environment holds its own database connection, so spikes exhaust the limit. RDS Proxy pools a few real connections and lends one per query or transaction.', duration: 10000 },
  ],
  Scene,
});

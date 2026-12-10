'use client';
import { Box, Camera, CodeBlock, Flow, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app ink · primary accent · replicas info · a change in flight warning
 *   read requests ink (answers come back in the answering server's tone) · stale data / mistakes danger
 * A promoted replica takes the primary's tone, because it takes the primary's role.
 * Colour says WHO; brightness (active / dim / glow) says WHAT TO LOOK AT now.
 */

type Srv = 'p' | 'r1' | 'r2';
const LANE_X: Record<Srv, number> = { p: 200, r1: 460, r2: 720 };
const LW = 240;
const LT = 250;
const LH = 440;
const cx = (k: Srv) => LANE_X[k] + LW / 2;
const NODE_Y = 380;
const VAL_Y = 470;
const BUS_Y = 548;
const METER_Y = 642;
const APP: Point = [105, NODE_Y];
const TOP_Y = 232;
const BOTTOM = 728;

const CODE: Record<number, string> = {
  0: "UPDATE customers SET city = 'Mumbai'\nWHERE id = 1;",
  3: 'SELECT city FROM customers\nWHERE id = 1;',
  4: "UPDATE customers SET city = 'Mumbai'\nWHERE id = 1;  -- then, at once: SELECT",
  6: "UPDATE customers SET city = 'Mumbai'\nWHERE id = 1;",
  7: 'DROP TABLE customers;  -- by mistake',
};

/** app → primary, straight across. */
const toPrimary = (): Point[] => [[APP[0] + 48, NODE_Y], [cx('p') - 48, NODE_Y]];
/** app → a server, routed over the top of the lanes. */
const overTop = (k: Srv): Point[] => [[APP[0], NODE_Y - 48], [APP[0], TOP_Y], [cx(k), TOP_Y], [cx(k), NODE_Y - 48]];
const backTop = (k: Srv): Point[] => [...overTop(k)].reverse();
/** the change stream: down from one server's value, along the bus, up into another's. */
const stream = (a: Srv, b: Srv): Point[] => [[cx(a), VAL_Y + 26], [cx(a), BUS_Y], [cx(b), BUS_Y], [cx(b), VAL_Y + 26]];

/** What each server holds: [value before the step's motion, value after, when it flips (s)]. */
type Cell = { from: string; to?: string; at?: number; tone?: Tone; glow?: boolean };
function cells(s: number): Partial<Record<Srv, Cell>> {
  const P = 'city: Pune';
  const M = 'city: Mumbai';
  const D = 'table dropped';
  switch (s) {
    case 0:
      return { p: { from: P } };
    case 1:
      return { p: { from: P }, r1: { from: P }, r2: { from: P } };
    case 2:
      return { p: { from: P, to: M, at: 1.0 }, r1: { from: P, to: M, at: 2.6 }, r2: { from: P, to: M, at: 3.6 } };
    case 3:
      return { p: { from: M }, r1: { from: M, glow: true }, r2: { from: M, glow: true } };
    case 4:
      return { p: { from: P, to: M, at: 1.0 }, r1: { from: P, to: M, at: 2.4 }, r2: { from: P } };
    case 5:
      return { p: { from: M }, r1: { from: M }, r2: { from: P, tone: 'danger', glow: true } };
    case 6:
      return { p: { from: M }, r1: { from: M }, r2: { from: M } };
    default:
      return { p: { from: M, to: D, at: 1.1, tone: 'danger' }, r1: { from: M, to: D, at: 2.5, tone: 'danger' }, r2: { from: M, to: D, at: 2.9, tone: 'danger' } };
  }
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>(CODE);
  const failover = s === 6;
  const role: Record<Srv, Tone> = { p: failover ? 'danger' : 'accent', r1: failover ? 'accent' : 'info', r2: 'info' };
  const title: Record<Srv, string> = { p: failover ? 'primary: down' : 'primary', r1: failover ? 'new primary' : 'replica 1', r2: 'replica 2' };
  const sub: Record<Srv, string> = { p: failover ? 'unreachable' : 'takes every write', r1: failover ? 'takes writes now' : 'a live copy', r2: 'a live copy' };
  const vals = cells(s);
  const servers: Srv[] = s === 0 ? ['p'] : ['p', 'r1', 'r2'];
  const streamOn = s >= 1 && s <= 5;

  return (
    <>
      <Camera zoom={s === 5 ? 1.1 : 1} x={s === 5 ? 600 : 500} y={s === 5 ? 445 : 375}>
        {/* actors */}
        <Swimlane x={30} y={LT} w={150} h={LH} title="app" tone="ink" active={s !== 1 && s !== 2} />
        <NetNode kind="client" x={APP[0]} y={APP[1]} size={84} tone="ink" />
        {(['p', 'r1', 'r2'] as const).map((k, i) => (
          <Swimlane
            key={k}
            x={LANE_X[k]}
            y={LT}
            w={LW}
            h={LH}
            title={title[k]}
            sub={sub[k]}
            tone={role[k]}
            show={k === 'p' || s >= 1}
            delay={k === 'p' ? 0 : 0.3 + i * 0.3}
            active={(k === 'p' && (s === 0 || s === 2 || s === 4 || s === 7)) || (k === 'r1' && failover) || (k === 'r2' && (s === 5))}
            dim={(k === 'p' && (failover || s === 3 || s === 5)) || (k === 'r1' && s === 5)}
            focusDelay={k === 'r1' && failover ? 0.8 : 0}
          />
        ))}
        {servers.map((k, i) => (
          <NetNode key={`n-${k}`} kind="db" x={cx(k)} y={NODE_Y} size={80} tone={role[k]} delay={k === 'p' ? 0 : 0.4 + i * 0.3} glow={(k === 'r1' && failover) || (k === 'r2' && s === 5)} />
        ))}

        {/* what each server holds; a new value lands only when its change arrives */}
        {servers.flatMap((k) => {
          const v = vals[k];
          if (!v) return [];
          const tone = v.tone && !v.to ? v.tone : role[k];
          const out = [
            <Box key={`${k}:base:${v.from}`} x={cx(k)} y={VAL_Y} w={216} h={46} label={v.from} labelSize="sm" mono tone={tone} fill="surface" glow={v.glow} glowTone={tone} delay={k === 'p' ? 0 : s === 5 ? 1.8 : 0.6} from={s === 1 ? 'scale' : 'none'} opacity={failover && k === 'p' ? 0.4 : 1} />,
          ];
          if (v.to)
            out.push(<Box key={`${k}:${v.to}:s${s}`} x={cx(k)} y={VAL_Y} w={216} h={46} label={v.to} labelSize="sm" mono tone={v.tone ?? role[k]} fill="surface" glow glowTone={v.tone ?? role[k]} delay={v.at} from="scale" />);
          return out;
        })}

        {/* the change stream (log of changes) */}
        <Flow from={[cx('p'), BUS_Y]} to={[cx('r2'), BUS_Y]} tone="warning" show={streamOn} speed={0.6} delay={0.6} />
        <Label x={(cx('p') + cx('r1')) / 2} y={BUS_Y + 38} size="sm" tone="warning" show={s >= 1 && s <= 3} delay={0.8}>
          log of changes
        </Label>

        {/* step 0: every read and write lands on one server */}
        {s === 0 && [0, 1, 2, 3].map((i) => <Travel key={`t0-${i}`} path={toPrimary()} delay={0.3 + i * 0.45} duration={0.8} label={i % 2 ? 'read' : 'UPDATE'} tone={i % 2 ? 'ink' : 'warning'} absorb />)}
        <Meter x={LANE_X.p + 18} y={METER_Y} w={LW - 36} value={s === 0 ? 0.95 : s === 3 ? 0.35 : 0} tone="accent" label="load" valueLabel={s === 0 ? 'all' : 'writes'} delay={0.4} duration={s === 0 ? 2 : 1} show={s === 0 || s === 3} />

        {/* step 2: the commit's change travels down the stream to each replica */}
        {s === 2 && <Travel key="w2" path={toPrimary()} delay={0.2} duration={0.8} label="UPDATE" absorb />}
        {s === 2 && <Travel key="c2a" path={stream('p', 'r1')} delay={1.5} duration={1.1} label="city=Mumbai" glow absorb />}
        {s === 2 && <Travel key="c2b" path={stream('p', 'r2')} delay={1.85} duration={1.7} label="city=Mumbai" glow absorb />}

        {/* step 3: reads spread over the replicas */}
        {s === 3 && (['r1', 'r2'] as const).map((k, i) => <Travel key={`rd-${k}`} path={overTop(k)} delay={0.3 + i * 0.35} duration={1.1} label="SELECT" tone="ink" absorb />)}
        {s === 3 && (['r1', 'r2'] as const).map((k, i) => <Travel key={`an-${k}`} path={backTop(k)} delay={1.8 + i * 0.35} duration={1.1} label="Mumbai" tone="info" absorb />)}
        {(['r1', 'r2'] as const).map((k, i) => (
          <Meter key={`ml-${k}`} x={LANE_X[k] + 18} y={METER_Y} w={LW - 36} value={s === 3 ? 0.45 : 0} tone="info" label="load" valueLabel="reads" delay={1.4 + i * 0.35} show={s === 3} />
        ))}
        <Label x={500} y={704} size="xs" tone="faint" show={s === 0 || s === 3} delay={1}>
          load bars are illustrative
        </Label>

        {/* step 4: the commit is confirmed before replica 2 has the change */}
        {s === 4 && <Travel key="w4" path={toPrimary()} delay={0.2} duration={0.8} label="UPDATE" absorb />}
        {s === 4 && <Travel key="ok4" path={[[cx('p') - 48, NODE_Y + 22], [APP[0] + 48, NODE_Y + 22]]} delay={1.3} duration={0.8} label="committed" tone="accent" absorb />}
        {s === 4 && <Travel key="c4a" path={stream('p', 'r1')} delay={1.3} duration={1.1} label="city=Mumbai" absorb />}
        {(s === 4 || s === 5) && <Travel key="lag" path={stream('p', 'r2')} until={0.68} delay={1.3} duration={3.2} label="still on the way" glow />}
        <Meter x={LANE_X.p + 18} y={METER_Y} w={LW - 36} value={s === 4 || s === 5 ? 1 : 0} tone="accent" label="commit" valueLabel="done" delay={0.9} duration={0.5} show={s === 4 || s === 5} />
        <Meter x={LANE_X.r1 + 18} y={METER_Y} w={LW - 36} value={s === 4 || s === 5 ? 1 : 0} tone="info" label="applied" valueLabel="yes" delay={1.3} duration={1.1} show={s === 4 || s === 5} />
        <Meter x={LANE_X.r2 + 18} y={METER_Y} w={LW - 36} value={s === 4 || s === 5 ? 0.4 : 0} tone="info" label="applied" valueLabel="not yet" delay={1.3} duration={1.5} show={s === 4 || s === 5} />

        {/* step 5: the reload reads replica 2, which is behind */}
        {s === 5 && <Travel key="rd5" path={overTop('r2')} delay={0.5} duration={1.2} label="SELECT" tone="ink" absorb />}
        {s === 5 && <Travel key="an5" path={backTop('r2')} delay={2.0} duration={1.2} label="Pune" tone="danger" glow />}
        <Label x={cx('r2')} y={598} size="sm" weight={650} tone="danger" show={s === 5} delay={1.8}>
          stale: Pune
        </Label>

        {/* step 6: failover */}
        <Box x={cx('p')} y={BUS_Y + 50} w={216} h={46} label="uncopied: lost" labelSize="sm" tone="danger" fill="soft" show={failover} delay={0.6} from="scale" />
        {failover && <Travel key="w6" path={overTop('r1')} delay={1.4} duration={1.2} label="UPDATE" absorb />}
        <Flow from={[cx('r1'), BUS_Y]} to={[cx('r2'), BUS_Y]} tone="warning" show={failover} speed={0.6} delay={1.0} />

        {/* step 7: a mistake replicates like any other change */}
        {s === 7 && <Travel key="w7" path={toPrimary()} delay={0.3} duration={0.8} label="DROP" tone="danger" absorb />}
        {s === 7 && <Travel key="d7a" path={stream('p', 'r1')} delay={1.4} duration={1.1} label="DROP" tone="danger" glow absorb />}
        {s === 7 && <Travel key="d7b" path={stream('p', 'r2')} delay={1.4} duration={1.5} label="DROP" tone="danger" glow absorb />}
        <Flow from={[cx('p'), BUS_Y]} to={[cx('r2'), BUS_Y]} tone="danger" show={s === 7} speed={0.6} delay={1.2} />
      </Camera>

      <SceneTitle sub="one server takes writes, copies serve reads">Replication</SceneTitle>
      <CodeBlock x={40} y={124} w={640} lineH={34} lang="sql" code={code} show={s !== 1 && s !== 2 && s !== 5} />

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={940} show={s === 0}>
        every write goes to one server: the primary
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 1}>
        replicas: copies that receive the primary&apos;s log of changes
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 2}>
        each replica replays the same change, in the same order
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 3}>
        reads spread over the replicas: read scaling
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 4}>
        the commit is confirmed before replica 2 has the change
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={940} show={s === 5}>
        replication lag: a read right after a write can be stale
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 6}>
        failover: a replica is promoted to be the new primary
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={940} show={s === 7}>
        mistakes replicate too: replication is not a backup
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Writes to the primary, reads from replicas',
  steps: [
    { caption: 'One database server handles everything. The app sends this `UPDATE` to it. We call the server that accepts writes the **primary**. If it is overloaded or dies, the whole app suffers.', duration: 9000 },
    { caption: '**Replication** adds copies on other servers, called **replicas**. The primary keeps a **log of changes**, a list of every committed change in order, and streams it to each replica.', duration: 9000 },
    { caption: 'When the `UPDATE` commits, the change `city = Mumbai` travels down the stream. Each replica **replays** it, in the same order, and ends up with the same data as the primary.', duration: 9500 },
    { caption: 'Now the app sends reads to the replicas. Each replica adds capacity for reads: **read scaling**. Writes do not scale this way; they all still go to the one primary.', duration: 9000 },
    { caption: 'Usually the primary confirms a commit **without waiting** for replicas (asynchronous replication). The user saves Mumbai, and the change is still on its way to replica 2 when the page reloads.', duration: 10000 },
    {
      caption: 'The reload reads from replica 2, which is a moment behind: it returns **Pune**. This gap is **replication lag**. Fixes: send a user\'s reads to the primary right after they write, or use **synchronous** replication, where the commit waits for a replica (no gap, slower writes).',
      checkpoint: {
        prompt: 'Right after the UPDATE commits, the reload reads city from replica 2. What can it return?',
        options: ['Always Mumbai: the commit already finished', 'Pune: replica 2 may not have applied the change yet', 'An error: replicas reject reads during replication'],
        answer: 1,
        explanation: 'With asynchronous replication the commit is confirmed before the replicas apply it, so a replica can briefly return the old value: replication lag.',
      },
      duration: 12500,
    },
    { caption: 'If the primary dies, a replica is **promoted** to be the new primary and the app sends its writes there; the other replica now follows it. This is **failover**. Changes not yet copied when the primary died can be lost.', duration: 10500 },
    { caption: 'Interview judgment: replication copies **mistakes** too. A wrong `DROP TABLE` reaches every replica within moments, so replication is **not a backup**. It gives read scaling and survival of a server crash, not undo.', duration: 10000 },
  ],
  Scene,
});

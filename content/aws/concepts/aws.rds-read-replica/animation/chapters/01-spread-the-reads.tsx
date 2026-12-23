'use client';
import { Arrow, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   primary success · replicas info · writes warning · reads accent
 *   stale data danger · the app ink
 * Load levels, write numbers and lag are illustrative.
 */

const APP: Point = [130, 470];
const PRI: Point = [430, 240];
const REP: Point[] = [[790, 250], [790, 420], [790, 590]];
const REP_SEEN = [105, 104, 103];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const reps = s >= 1 && diagram;
  const split = s >= 2 && diagram;
  const lag = s >= 3 && s <= 5;
  const load = s === 0 ? 0.95 : s >= 2 ? 0.3 : 0.95;

  return (
    <>
      <SceneTitle sub="writes to one, reads spread over many">RDS read replicas</SceneTitle>

      <NetNode kind="server" x={APP[0]} y={APP[1]} size={80} label="app" tone="ink" show={diagram} />
      <NetNode kind="db" x={PRI[0]} y={PRI[1]} size={90} label="primary" tone="success" show={diagram} />
      <Meter x={150} y={250} w={170} value={load} tone={load > 0.9 ? 'danger' : 'success'} label="primary load" duration={1.4} show={diagram} />

      {/* step 0: everything hits the primary */}
      <Arrow from={[APP[0] + 30, APP[1] - 45]} to={[PRI[0] - 45, PRI[1] + 30]} tone={split ? 'warning' : 'accent'} label={split ? 'writes only' : 'reads + writes'} labelSize="xs" labelOffset={24} show={diagram} />
      {s === 0 && [0, 1, 2, 3, 4].map((k) => <Travel key={`r0${k}`} path={[[APP[0] + 30, APP[1] - 45], [PRI[0] - 45, PRI[1] + 30]]} tone={k === 2 ? 'warning' : 'accent'} size="xs" duration={1} delay={0.3 + k * 0.4} absorb />)}
      <Label x={130} y={590} size="xs" tone="muted" show={s === 0} delay={0.6}>9 reads for every write</Label>

      {/* replicas */}
      {REP.map((p, i) => (
        <g key={`rep${i}`}>
          <NetNode kind="db" x={p[0]} y={p[1]} size={80} label={`replica ${i + 1}`} tone="info" glow={s === 1} show={reps} delay={s === 1 ? i * 0.3 : 0} />
          <Arrow from={[PRI[0] + 45, PRI[1] + 10]} to={[p[0] - 42, p[1]]} tone="info" dashed show={reps} delay={s === 1 ? 0.4 + i * 0.3 : 0} />
          <Arrow from={[APP[0] + 40, APP[1] + 5]} to={[p[0] - 42, p[1] + 15]} tone="accent" show={split} />
          <Label x={p[0] + 50} y={p[1] - 5} size="xs" mono anchor="start" tone={lag && REP_SEEN[i]! < 105 ? 'danger' : 'muted'} show={lag}>{`v${REP_SEEN[i]}`}</Label>
        </g>
      ))}
      <Label x={PRI[0] + 85} y={PRI[1] - 30} size="xs" anchor="start" tone="info" show={s === 1} delay={1.2}>copies changes</Label>
      {s === 2 && [0, 1, 2, 3, 4, 5].map((k) => <Travel key={`r2${k}`} path={[[APP[0] + 40, APP[1] + 5], [REP[k % 3]![0] - 42, REP[k % 3]![1] + 15]]} tone="accent" size="xs" duration={1.3} delay={0.3 + k * 0.35} absorb />)}
      <Label x={500} y={700} size="xs" tone="muted" show={s === 2} delay={0.8}>each replica has its own endpoint: the app picks where a query goes</Label>

      {/* step 3: asynchronous replication = lag */}
      <Label x={PRI[0]} y={PRI[1] + 95} size="xs" mono tone="success" show={lag}>last write v105</Label>
      {s === 3 && REP.map((p, i) => <Travel key={`ch${i}`} path={[[PRI[0] + 45, PRI[1] + 10], [p[0] - 42, p[1]]]} label="v105" tone="info" size="xs" duration={1.6} until={i === 0 ? 1 : i === 1 ? 0.6 : 0.3} delay={0.4} />)}
      <Label x={500} y={700} size="xs" tone="danger" show={s === 3} delay={1}>replicas are slightly behind: replica lag</Label>

      {/* step 4: read-after-write */}
      {s === 4 && <Travel key="save" path={[[APP[0] + 30, APP[1] - 45], [PRI[0] - 45, PRI[1] + 30]]} label="save name" tone="warning" duration={1.2} delay={0.2} absorb />}
      {s === 4 && <Travel key="read" path={[[APP[0] + 40, APP[1] + 5], [REP[2]![0] - 42, REP[2]![1] + 15]]} label="read" tone="accent" duration={1.2} delay={1.6} absorb />}
      <Label x={500} y={700} size="sm" tone="danger" weight={650} show={s === 4} delay={2.8}>the user sees the old name</Label>

      {/* step 5: the fix */}
      <Label x={470} y={712} size="xs" tone="success" show={s === 5}>your own fresh writes: read from the primary · stale-tolerant reads: replicas</Label>

      {/* step 6: other uses */}
      <Label x={REP[2]![0]} y={REP[2]![1] + 95} size="xs" tone="info" show={s === 6}>can live in another region</Label>
      <Label x={REP[0]![0]} y={REP[0]![1] - 70} size="xs" tone="success" show={s === 6} delay={0.6}>promote → own writable DB</Label>
      <Label x={300} y={660} size="xs" tone="danger" wrap={380} show={s === 6} delay={1.2}>promotion is manual, and unreplicated writes are lost</Label>

      <Table
        x={60}
        y={180}
        columns={['', 'Multi-AZ standby', 'read replica']}
        colW={[230, 330, 320]}
        rowH={62}
        rows={[
          ['purpose', 'availability', 'read scaling'],
          ['copying', 'synchronous', 'asynchronous'],
          ['serves reads', 'no', 'yes'],
          ['takes over', 'automatically', 'when you promote'],
        ]}
        highlightCols={{ 2: 'info' }}
        show={s >= 7}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={840} show={s >= 7} delay={0.4}>production systems often use both</Label>
      <Label x={500} y={650} size="md" wrap={860} show={s >= 8}>Replicas scale reads but lag; send fresh reads to the primary.</Label>
    </>
  );
}

export default defineChapter({
  title: 'Spread the reads',
  steps: [
    { caption: 'A shop\'s database answers about nine reads for every write. All of them hit one instance, and it is overloaded by **reads**.', duration: 8500 },
    { caption: 'Add **read replicas**: read-only copies of the database. The primary sends each change to every replica, which replays it.', duration: 9500 },
    { caption: 'Writes still go only to the primary. Reads spread across the replicas, each reached through **its own endpoint**, so the primary\'s load drops. Your code, or a proxy, decides where each query goes.', duration: 12000 },
    { caption: 'Copying is **asynchronous**: the primary commits and answers at once, then ships the change. Writes stay fast, but each replica is a little behind. That delay is **replica lag**.', duration: 12000 },
    {
      caption: 'A user saves a new name; it commits on the primary. The very next page reads from replica 3, which has not applied it yet. The user sees the **old name**.',
      duration: 11500,
      checkpoint: {
        prompt: 'A user saves a new name, and the next page is read from a replica that is slightly behind. What does the user see?',
        options: ['The new name: the write committed', 'Possibly the old name', 'An error'],
        answer: 1,
        explanation: 'Replication is asynchronous, so a lagging replica can return data from before the write.',
      },
    },
    { caption: 'The fix: read a user\'s **own recent writes from the primary**, and send reads that can be a moment stale, such as product lists, to replicas. Alert when lag grows.', duration: 11000 },
    { caption: 'Replicas can also sit in **another region**, near distant users or as a disaster copy, and can be **promoted** to an independent writable database. Because copying is asynchronous, the newest writes may be missing.', duration: 12500 },
    { caption: 'Do not confuse them with Multi-AZ: a standby is synchronous, serves no reads and takes over automatically, for availability. Replicas are asynchronous and readable, for read scaling.', duration: 11500 },
    { caption: 'The interview answer: read replicas are asynchronous read-only copies with their own endpoints. They scale reads and can be cross-region or promoted, but they lag, so read-your-own-writes go to the primary.', duration: 11500 },
  ],
  Scene,
});

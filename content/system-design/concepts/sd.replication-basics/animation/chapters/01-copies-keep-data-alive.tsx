'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app ink · primary database accent · replicas info
 *   a change in flight warning · reads in flight success · failure and mistakes danger
 * Order counts and regions are illustrative.
 */

const APP: Point = [110, 420];
const DBS: Point[] = [
  [470, 250],
  [470, 430],
  [470, 610],
];
const FAR: Point = [895, 430];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const copies = s >= 2 && s <= 7;
  const primaryDown = s === 1 || s === 3;
  const deleted = s === 7;
  const orders = c.pick<string>({ 0: '1,204', 2: '1,205' });

  const role = (i: number): Tone => {
    if (deleted) return 'danger';
    if (i === 0) return primaryDown ? 'danger' : 'accent';
    if (i === 1 && s === 3) return 'accent';
    return 'info';
  };
  const name = (i: number) => (i === 0 ? (primaryDown ? 'primary: down' : 'primary') : i === 1 && s === 3 ? 'replica 1 → serving' : `replica ${i}`);
  const val = () => (deleted ? 'orders: 0' : `orders: ${orders}`);

  return (
    <>
      <SceneTitle sub="keep copies of the data on other machines">Why replicate data</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={80} label="app" tone="ink" show={s <= 7} />
      {DBS.map((p, i) => (
        <NetNode key={`db${i}`} kind="db" x={p[0]} y={p[1]} size={80} label={name(i)} tone={role(i)} glow={(s === 3 && i === 1) || (s === 1 && i === 0)} show={(i === 0 || copies) && s <= 7} delay={i === 0 ? 0 : s === 2 ? 0.3 + i * 0.3 : 0} />
      ))}
      {DBS.map((p, i) => (
        <Box key={`v${i}-${val()}`} x={p[0] + 205} y={p[1]} w={240} h={50} label={val()} mono labelSize="sm" tone={role(i)} fill="soft" show={(i === 0 || copies) && s <= 7 && !(i === 0 && primaryDown)} delay={s === 2 ? (i === 0 ? 0.8 : 1.6 + i * 0.4) : deleted ? 0.8 + i * 0.4 : 0} />
      ))}

      {/* step 0: one copy does everything */}
      {s === 0 && [0, 1, 2].map((k) => <Travel key={`t${k}`} path={[[APP[0] + 45, APP[1]], [DBS[0]![0] - 45, DBS[0]![1]]]} label={k === 1 ? 'read' : 'write'} size="xs" tone={k === 1 ? 'success' : 'warning'} delay={0.3 + k * 0.5} duration={0.8} absorb />)}
      <Label x={470} y={520} size="sm" tone="muted" show={s === 0} delay={1.6} wrap={420}>
        every order lives on this one machine
      </Label>

      {/* step 1: it fails */}
      <Box x={500} y={520} w={600} h={80} label="app has no data: a single point of failure" labelSize="sm" tone="danger" fill="soft" show={s === 1} delay={0.6} />

      {/* step 2: each change is copied */}
      {s === 2 && <Travel key="w" path={[[APP[0] + 45, APP[1]], [DBS[0]![0] - 45, DBS[0]![1]]]} label="new order" tone="warning" delay={0.1} duration={0.7} absorb />}
      {s === 2 && [1, 2].map((i) => <Travel key={`r${i}`} path={[[DBS[0]![0], DBS[0]![1] + 45], [DBS[i]![0], DBS[i]![1] - 45]]} label="copy" size="xs" tone="warning" delay={0.9 + i * 0.3} duration={0.8} absorb />)}

      {/* step 3: failover keeps data available */}
      {s === 3 && <Travel key="f" path={[[APP[0] + 45, APP[1]], [DBS[1]![0] - 45, DBS[1]![1]]]} label="read" tone="success" delay={0.8} duration={0.9} absorb />}

      {/* step 4: reads spread over copies */}
      {s === 4 && DBS.map((p, i) => <Travel key={`rd${i}`} path={[[APP[0] + 45, APP[1]], [p[0] - 45, p[1]]]} label="read" size="xs" tone="success" delay={0.3 + i * 0.3} duration={0.9} absorb />)}

      {/* step 5: a copy near far-away users */}
      <Swimlane x={808} y={180} w={175} h={440} title="far region" tone="info" show={s === 5} />
      <NetNode kind="db" x={FAR[0]} y={FAR[1] - 40} size={80} label="replica 3" tone="info" show={s === 5} delay={0.3} />
      <NetNode kind="user" x={FAR[0]} y={FAR[1] + 120} size={60} tone="ink" show={s === 5} delay={0.6} />
      {s === 5 && <Travel key="near" path={[[FAR[0], FAR[1] + 85], [FAR[0], FAR[1] + 5]]} label="short trip" size="xs" tone="success" delay={1} duration={0.8} absorb />}

      {/* steps 6-7: a mistake */}
      <Box x={500} y={700} w={560} h={56} label="DELETE FROM orders;   -- by mistake" mono labelSize="sm" tone="danger" fill="soft" show={s === 6 || s === 7} />
      {s === 7 && [1, 2].map((i) => <Travel key={`d${i}`} path={[[DBS[0]![0], DBS[0]![1] + 45], [DBS[i]![0], DBS[i]![1] - 45]]} label="copy" size="xs" tone="danger" delay={0.5 + i * 0.3} duration={0.8} absorb />)}

      <Table
        x={110}
        y={220}
        columns={['replication protects against', 'backups protect against']}
        colW={[400, 380]}
        rowH={62}
        rows={[
          ['a machine or disk dying', 'mistakes (bad delete)'],
          ['too many reads for one box', 'bugs that corrupt data'],
          ['far-away users waiting', 'need: data as of 9:00'],
        ]}
        show={s === 8}
      />
      <Label x={500} y={540} size="sm" tone="muted" show={s === 8} delay={0.6} wrap={800}>
        You need both: replicas copy mistakes as faithfully as good changes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copies keep data alive',
  steps: [
    { caption: 'An app keeps all its orders in one database on one machine. Every read and every write goes there.', duration: 8500 },
    { caption: 'That machine fails. The app now has no data at all: the database is a **single point of failure**, one part whose loss stops everything.', duration: 10000 },
    { caption: '**Replication** keeps copies of the same data on other machines, called **replicas**. Every change made on the **primary** (the main copy) is copied to each replica, so they all hold the same orders.', duration: 12500 },
    { caption: 'Now the primary fails, and a replica takes over serving the app. The data is still **available**, and nothing is lost because another machine already held it. Copies on separate machines also protect against a dead disk.', duration: 12500 },
    { caption: 'Copies help even when nothing fails. Reads can be spread over all of them, so one machine no longer carries every read. This is **read scaling**.', duration: 10500 },
    { caption: 'A replica can also live in a far-away region, close to users there. Their reads take a short trip instead of crossing the world: **lower latency** (waiting time).', duration: 10500 },
    {
      caption: 'Someone runs `DELETE FROM orders` by mistake on the primary.',
      duration: 7500,
      checkpoint: {
        prompt: 'A bad DELETE runs on the primary. Do the replicas keep the orders safe?',
        options: ['Yes, replicas ignore deletes', 'No, the delete is copied to every replica', 'Only the last replica keeps them'],
        answer: 1,
        explanation: 'Replication copies every change, including mistakes, within moments. Only a backup can bring the old data back.',
      },
    },
    { caption: 'Replication copies **every** change, including mistakes, within moments. All replicas now show zero orders. Replication is **not a backup**.', duration: 10000 },
    { caption: 'A **backup** is a saved snapshot of the data at a moment in time, which you can restore. Replication protects against machines failing; backups protect against mistakes. Interview answer: replicate for availability, durability, read scaling and latency, and still keep backups.', duration: 14500 },
  ],
  Scene,
});

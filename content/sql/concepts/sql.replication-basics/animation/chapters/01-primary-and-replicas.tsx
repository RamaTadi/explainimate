'use client';
import { Arrow, CodeBlock, Flow, Label, NetNode, Packet, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

const APP: Point = [130, 330];
const PRI: Point = [470, 560];
const R1: Point = [820, 330];
const R2: Point = [820, 560];
const BOTTOM = 728;
const NODE = 100;

const CODE: Record<number, string> = {
  0: "UPDATE customers SET city = 'Mumbai'\nWHERE id = 1;",
  3: 'SELECT city FROM customers\nWHERE id = 1;',
  4: "UPDATE customers SET city = 'Mumbai'\nWHERE id = 1;  -- then, at once: SELECT",
  6: "UPDATE customers SET city = 'Mumbai'\nWHERE id = 1;",
  7: 'DROP TABLE customers;  -- by mistake',
};

/** city value each server holds, per step */
function cities(s: number): [string, string, string] {
  if (s <= 1) return s === 0 ? ['Pune', '', ''] : ['Pune', 'Pune', 'Pune'];
  if (s === 2) return ['Mumbai', 'Mumbai', 'Mumbai'];
  if (s === 3) return ['Mumbai', 'Mumbai', 'Mumbai'];
  if (s === 4 || s === 5) return ['Mumbai', 'Mumbai', 'Pune'];
  return ['Mumbai', 'Mumbai', 'Mumbai'];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>(CODE);
  const [cp, c1, c2] = cities(s);
  const priDown = s === 6;
  const promoted = s === 6;
  const below = (p: Point, dy = 0): Point => [p[0], p[1] + NODE / 2 + 56 + dy];
  const tone2: Tone = s === 4 || s === 5 ? 'danger' : 'muted';

  return (
    <>
      <SceneTitle sub="one server takes writes, copies serve reads">Replication</SceneTitle>
      <CodeBlock x={40} y={130} w={600} lineH={34} lang="sql" code={code} show={s <= 7 && s !== 1 && s !== 2} />

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={NODE} label="app" />
      <NetNode kind="db" x={PRI[0]} y={PRI[1]} size={NODE} label={priDown ? 'primary: down' : 'primary'} tone={priDown ? 'danger' : 'ink'} active={s === 0 || s === 2} />
      <NetNode kind="db" x={R1[0]} y={R1[1]} size={NODE} label={promoted ? 'new primary' : 'replica 1'} show={s >= 1} active={s === 3 || promoted} />
      <NetNode kind="db" x={R2[0]} y={R2[1]} size={NODE} label="replica 2" show={s >= 1} tone={s === 4 || s === 5 ? 'danger' : 'ink'} active={s === 3} />

      {/* city values held by each server */}
      <Label x={below(PRI)[0]} y={below(PRI)[1]} size="sm" mono tone={priDown ? 'faint' : 'muted'} show={s <= 6}>{`city: ${cp}`}</Label>
      <Label x={below(R1)[0]} y={below(R1)[1]} size="sm" mono tone="muted" show={s >= 1 && s <= 6}>{`city: ${c1}`}</Label>
      <Label x={below(R2)[0]} y={below(R2)[1]} size="sm" mono tone={tone2} show={s >= 1 && s <= 6}>{`city: ${c2}`}</Label>

      {/* writes: app to primary */}
      <Arrow from={APP} to={PRI} trim={[NODE / 2 + 8, NODE / 2 + 8]} tone="accent" show={s === 0 || s === 2 || s === 4} label={s === 0 ? undefined : 'write'} labelSize="xs" />
      <Packet from={APP} to={PRI} at={0.5} label="UPDATE" w={110} show={s === 0} />

      {/* replication stream */}
      <Flow from={[PRI[0] + NODE / 2 + 6, PRI[1] - 30]} to={[R1[0] - NODE / 2 - 6, R1[1] + 30]} tone="info" show={s >= 1 && s <= 5} />
      <Flow from={[PRI[0] + NODE / 2 + 6, PRI[1]]} to={[R2[0] - NODE / 2 - 6, R2[1]]} tone={s === 4 || s === 5 ? 'warning' : 'info'} show={s >= 1 && s <= 5} speed={s === 4 || s === 5 ? 0.3 : 1} />
      <Label x={645} y={590} size="xs" tone="info" show={s >= 1 && s <= 3}>
        log of changes
      </Label>
      <Packet from={PRI} to={R1} at={0.55} label="city=Mumbai" w={150} tone="info" show={s === 2} />
      <Packet from={PRI} to={R2} at={0.55} label="city=Mumbai" w={150} tone="info" show={s === 2} />
      <Packet from={PRI} to={R2} at={0.45} label="still on the way" w={190} tone="warning" show={s === 4 || s === 5} />

      {/* reads to replicas */}
      <Arrow from={APP} to={R1} trim={[NODE / 2 + 8, NODE / 2 + 8]} tone="success" show={s === 3} label="read" labelSize="xs" />
      <Arrow from={APP} to={R2} trim={[NODE / 2 + 8, NODE / 2 + 8]} bend={0.08} tone={s === 5 ? 'danger' : 'success'} show={s === 3 || s === 5} label="read" labelSize="xs" />
      <Label x={300} y={262} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 5}>
        result: Pune (stale)
      </Label>

      {/* failover */}
      <Arrow from={APP} to={R1} trim={[NODE / 2 + 8, NODE / 2 + 8]} tone="accent" show={s === 6} label="writes now go here" labelSize="xs" />
      <Flow from={[R1[0], R1[1] + NODE / 2 + 70]} to={[R2[0], R2[1] - NODE / 2 - 8]} tone="info" show={s === 6} />

      {/* not a backup */}
      <Label x={PRI[0]} y={below(PRI)[1]} size="sm" mono tone="danger" show={s === 7}>customers: dropped</Label>
      <Label x={R1[0]} y={below(R1)[1]} size="sm" mono tone="danger" show={s === 7}>customers: dropped</Label>
      <Label x={below(R2)[0]} y={below(R2)[1]} size="sm" mono tone="danger" show={s === 7}>customers: dropped</Label>
      <Flow from={[PRI[0] + NODE / 2 + 6, PRI[1] - 30]} to={[R1[0] - NODE / 2 - 6, R1[1] + 30]} tone="danger" show={s === 7} />
      <Flow from={[PRI[0] + NODE / 2 + 6, PRI[1]]} to={[R2[0] - NODE / 2 - 6, R2[1]]} tone="danger" show={s === 7} />

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={940} show={s === 0}>
        every write goes to one server: the primary
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={940} show={s === 1}>
        replicas: copies that receive the primary&apos;s log of changes
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={940} show={s === 2}>
        each replica replays the same change, in the same order
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 3}>
        reads spread over the replicas: read scaling
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={940} show={s === 4}>
        the commit is confirmed before replica 2 has the change
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={940} show={s === 5}>
        replication lag: a read right after a write can be stale
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={940} show={s === 6}>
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
    { caption: 'One database server handles everything. The app sends this `UPDATE` to it. We call the server that accepts writes the **primary**. If it is overloaded or dies, the whole app suffers.', duration: 8500 },
    { caption: '**Replication** adds copies on other servers, called **replicas**. The primary keeps a **log of changes**, a list of every committed change in order, and streams it to each replica.', duration: 9000 },
    { caption: 'When the `UPDATE` commits, the change `city = Mumbai` travels down the stream. Each replica **replays** it, in the same order, and ends up with the same data as the primary.', duration: 8500 },
    { caption: 'Now the app sends reads to the replicas. Each replica adds capacity for reads: **read scaling**. Writes do not scale this way; they all still go to the one primary.', duration: 8500 },
    { caption: 'Usually the primary confirms a commit **without waiting** for replicas (asynchronous replication). The user saves Mumbai, and the change is still on its way to replica 2 when the page reloads.', duration: 9500 },
    {
      caption: 'The reload reads from replica 2, which is a moment behind: it returns **Pune**. This gap is **replication lag**. Fixes: send a user\'s reads to the primary right after they write, or use **synchronous** replication, where the commit waits for a replica (no gap, slower writes).',
      checkpoint: {
        prompt: 'Right after the UPDATE commits, the reload reads city from replica 2. What can it return?',
        options: ['Always Mumbai: the commit already finished', 'Pune: replica 2 may not have applied the change yet', 'An error: replicas reject reads during replication'],
        answer: 1,
        explanation: 'With asynchronous replication the commit is confirmed before the replicas apply it, so a replica can briefly return the old value: replication lag.',
      },
      duration: 12000,
    },
    { caption: 'If the primary dies, a replica is **promoted** to be the new primary and the app sends its writes there; the other replica now follows it. This is **failover**. Changes not yet copied when the primary died can be lost.', duration: 10000 },
    { caption: 'Interview judgment: replication copies **mistakes** too. A wrong `DROP TABLE` reaches every replica within moments, so replication is **not a backup**. It gives read scaling and survival of a server crash, not undo.', duration: 9500 },
  ],
  Scene,
});

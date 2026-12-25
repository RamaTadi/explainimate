'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   router ink · shard A accent · shard B info · shard C success
 *   requests in flight warning · overload / cost danger
 * Twelve illustrative users, split by ranges of user id.
 */

const IDS = Array.from({ length: 12 }, (_, i) => i + 1);
type Shard = { key: string; name: string; range: string; cx: number; tone: Tone; lo: number; hi: number };
const SHARDS: Shard[] = [
  { key: 'A', name: 'shard A', range: 'users 1–4', cx: 180, tone: 'accent', lo: 1, hi: 4 },
  { key: 'B', name: 'shard B', range: 'users 5–8', cx: 500, tone: 'info', lo: 5, hi: 8 },
  { key: 'C', name: 'shard C', range: 'users 9–12', cx: 820, tone: 'success', lo: 9, hi: 12 },
];
const shardOf = (id: number) => SHARDS.find((s) => id >= s.lo && id <= s.hi)!;
const LANE_Y = 250;
const LANE_H = 400;
const ROW_Y = 350;
const BAND_BOTTOM = 220;

function rowPos(id: number, split: boolean): Point {
  if (!split) return [370 + ((id - 1) % 3) * 130, 330 + Math.floor((id - 1) / 3) * 56];
  const sh = shardOf(id);
  return [sh.cx, ROW_Y + (id - sh.lo) * 52];
}
const down = (cx: number): Point[] => [[500, BAND_BOTTOM], [cx, BAND_BOTTOM + 20], [cx, ROW_Y - 40]];
const up = (cx: number): Point[] => [[cx, ROW_Y - 40], [cx, BAND_BOTTOM + 20], [500, BAND_BOTTOM]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const split = s >= 1;
  const glowIds: Record<number, number[]> = { 2: [7], 3: [11], 5: [2, 6, 10] };
  const lit = glowIds[s] ?? [];

  return (
    <>
      <SceneTitle sub="each server holds a different part of the rows">Sharding</SceneTitle>

      {/* the router knows the rule; it is the only thing that knows where rows live */}
      <Swimlane x={40} y={128} w={920} h={92} title="router" sub={split ? 'user id 1–4 → A · 5–8 → B · 9–12 → C' : 'one database: nothing to choose'} tone="ink" active={s >= 2 && s !== 4} />

      <Swimlane x={280} y={LANE_Y} w={440} h={LANE_H} title="one database server" tone="ink" show={!split} />
      {SHARDS.map((sh, i) => (
        <Swimlane key={sh.key} x={sh.cx - 140} y={LANE_Y} w={280} h={LANE_H} title={sh.name} sub={sh.range} tone={sh.tone} show={split} delay={i * 0.15} active={(s === 2 && sh.key === 'B') || (s === 3 && sh.key === 'C') || s === 5} />
      ))}

      {/* rows: one keyed set, so each row visibly moves to its shard */}
      {IDS.map((id) => {
        const [x, y] = rowPos(id, split);
        const sh = shardOf(id);
        return <Box key={id} x={x} y={y} w={120} h={42} label={`user ${id}`} labelSize="sm" mono tone={split ? sh.tone : 'ink'} fill="surface" glow={lit.includes(id)} glowTone={split ? sh.tone : 'accent'} delay={s === 1 ? 0.4 + (id - 1) * 0.08 : 0} />;
      })}

      {/* step 0: one server is filling up */}
      <Meter x={320} y={575} w={360} value={s === 0 ? 0.95 : 0} tone="danger" label="disk" valueLabel="nearly full" duration={2} delay={0.4} show={s === 0} />
      <Meter x={320} y={630} w={360} value={s === 0 ? 0.92 : 0} tone="danger" label="writes" valueLabel="maxed out" duration={2} delay={0.7} show={s === 0} />

      {/* step 2: a read with the key goes to exactly one shard */}
      {s === 2 && <Travel key="r2" path={down(500)} delay={0.4} duration={1.1} label="get user 7" absorb />}
      {/* step 3: a write with the key, and the load per shard */}
      {s === 3 && <Travel key="w3" path={down(820)} delay={0.4} duration={1.1} label="update user 11" absorb />}
      {SHARDS.map((sh) => (
        <Meter key={`m-${sh.key}`} x={sh.cx - 120} y={600} w={240} value={s === 3 ? 0.33 : 0} tone={sh.tone} label="load" valueLabel="1/3" delay={1.6} duration={1} show={s === 3} />
      ))}

      {/* step 4: each shard can be replicated too */}
      {SHARDS.map((sh) =>
        [-45, 45].map((dx) => <NetNode key={`rep-${sh.key}-${dx}`} kind="db" x={sh.cx + dx} y={598} size={48} tone={sh.tone} show={s === 4} delay={0.4} />),
      )}
      {SHARDS.map((sh) => (
        <Label key={`rl-${sh.key}`} x={sh.cx} y={638} size="xs" tone="muted" show={s === 4} delay={0.6}>
          its own replicas
        </Label>
      ))}

      {/* step 5: no shard key in the query: ask every shard */}
      {s === 5 && SHARDS.map((sh) => <Travel key={`q-${sh.key}`} path={down(sh.cx)} delay={0.4} duration={1.1} label="name = Sam?" absorb />)}
      {s === 5 && SHARDS.map((sh, i) => <Travel key={`a-${sh.key}`} path={up(sh.cx)} delay={2 + i * 0.3} duration={1.1} label={`user ${[2, 6, 10][i]}`} tone={sh.tone} absorb />)}
      <Label x={500} y={700} size="sm" tone="danger" weight={650} show={s === 5} delay={3.2}>
        every shard does work, the router merges
      </Label>

      <Label x={500} y={700} size="sm" tone="muted" wrap={920} show={s === 1}>
        the shard key (user id) decides where each row lives
      </Label>
      <Label x={500} y={700} size="sm" tone="ink" wrap={920} show={s === 4}>
        replication copies all rows; sharding divides them
      </Label>
      <Label x={500} y={700} size="sm" tone="ink" wrap={920} show={s === 6}>
        sharding = partitions of one table placed on different servers
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split one table across servers',
  steps: [
    {
      caption: 'One database server holds the whole `users` table (12 rows here, millions in real life). Its disk is nearly full and it cannot accept writes any faster. A bigger machine only delays the problem.',
      duration: 10000,
    },
    {
      caption: '**Sharding** splits the rows across several servers, each called a **shard**. A column called the **shard key**, here the user id, decides where each row lives: users 1–4 on shard A, 5–8 on B, 9–12 on C.',
      duration: 12000,
    },
    {
      caption: 'A **router** (a small layer in front, or a library in the app) knows the rule. A request for user 7 goes straight to shard B. Shards A and C do no work at all.',
      duration: 10000,
    },
    {
      caption: 'An update for user 11 goes to shard C, because 11 is in the range 9–12. Each shard stores and writes only about a third of the rows, so adding shards adds disk and write capacity.',
      checkpoint: {
        prompt: 'Users 1–4 live on shard A, 5–8 on B, 9–12 on C. Which shard handles "update user 11"?',
        options: ['Shard A', 'Shard B', 'Shard C', 'All three'],
        answer: 2,
        explanation: 'The router looks up the shard key: 11 falls in the range 9–12, so only shard C is involved.',
      },
      duration: 11000,
    },
    {
      caption: 'Compare **replication**: every copy holds **all** rows, which spreads reads but not storage or writes. Sharding **divides** the rows. Real systems combine them: each shard has its own replicas for safety.',
      duration: 11500,
    },
    {
      caption: 'The cost: a query that does not use the shard key, like "all users named Sam", could match rows anywhere. The router must ask **every** shard and merge the answers, which is slower. Joins across shards are hard for the same reason.',
      duration: 12500,
    },
    {
      caption: 'Interview answer: sharding splits one table\'s rows across servers by a shard key, so storage and writes scale out. Partitioning is the general word for splitting data; sharding means the partitions live on different servers. Replication copies; sharding divides.',
      duration: 13000,
    },
  ],
  Scene,
});

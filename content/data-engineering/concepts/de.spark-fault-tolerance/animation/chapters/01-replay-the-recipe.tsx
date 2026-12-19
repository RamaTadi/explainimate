'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   storage (safe source copies) muted · executors info · partitions in memory accent
 *   lineage chain warning · the failure danger · the rebuilt partition success
 */

const LANE_Y = [200, 365, 530];
const LANE_H = 150;
const MID = (i: number) => LANE_Y[i]! + 95;
const SPLIT_X = 150;
const F_X = 560;
const M_X = 820;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dead = s >= 2;
  const rebuilt = s >= 3;
  const rows = (i: number) => (rebuilt && i === 2 ? LANE_Y[2]! + 68 : MID(i));
  const lineageOn = (i: number) => s === 1 || (s === 3 && i === 1);

  return (
    <>
      <SceneTitle sub="lost data is rebuilt from its recipe, not restored from a copy">Lineage and fault tolerance</SceneTitle>

      {/* storage */}
      <Swimlane x={40} y={LANE_Y[0]!} w={220} h={LANE_Y[2]! + LANE_H - LANE_Y[0]!} title="storage" tone="muted" />
      {[0, 1, 2].map((i) => (
        <Box key={`sp${i}`} x={SPLIT_X} y={MID(i)} w={170} h={54} label={`split ${i + 1}`} tone={lineageOn(i) ? 'warning' : 'muted'} fill="surface" glow={s === 3 && i === 1} glowTone="warning" />
      ))}

      {/* executors */}
      {[0, 1, 2].map((i) => (
        <Swimlane key={`ex${i}`} x={290} y={LANE_Y[i]!} w={670} h={LANE_H} title={i === 1 && dead ? 'executor 2: crashed' : `executor ${i + 1}`} tone={i === 1 && dead ? 'danger' : 'info'} active={(i === 1 && s === 2) || (i === 2 && s === 3)} dim={i === 1 && s >= 3} />
      ))}
      <Label x={F_X} y={LANE_Y[0]! - 22} size="sm" tone="muted">
        after filter
      </Label>
      <Label x={M_X} y={LANE_Y[0]! - 22} size="sm" tone="muted">
        after map
      </Label>

      {/* partitions in memory */}
      {[0, 1, 2].map((i) => {
        const gone = i === 1 && dead;
        return (
          <g key={`p${i}`}>
            <Arrow from={[SPLIT_X + 85, MID(i)]} to={[F_X - 100, rows(i)]} tone={lineageOn(i) ? 'warning' : 'faint'} trim={4} show={!gone} />
            <Box x={F_X} y={rows(i)} w={200} h={44} label={`p${i + 1} filtered`} labelSize="sm" tone="accent" fill="soft" show={!gone} />
            <Arrow from={[F_X + 100, rows(i)]} to={[M_X - 100, rows(i)]} tone={lineageOn(i) ? 'warning' : 'faint'} trim={4} show={!gone} />
            <Box x={M_X} y={rows(i)} w={200} h={44} label={`p${i + 1} mapped`} labelSize="sm" tone="accent" fill="soft" show={!gone} />
          </g>
        );
      })}
      <Label x={(F_X + M_X) / 2} y={MID(1)} size="md" tone="danger" show={s === 2} delay={0.4}>
        partition 2 lost from memory
      </Label>

      {/* replay partition 2 on executor 3 */}
      {s === 3 && <Travel path={[[SPLIT_X + 85, MID(1)], [400, MID(1)], [400, LANE_Y[2]! + 122], [F_X - 100, LANE_Y[2]! + 122]]} label="re-read split 2" tone="warning" duration={1.6} delay={0.4} absorb glow />}
      <Arrow from={[SPLIT_X + 85, MID(1)]} to={[F_X - 100, LANE_Y[2]! + 122]} tone={s === 3 ? 'warning' : 'faint'} trim={4} show={rebuilt} delay={s === 3 ? 2 : 0} />
      <Arrow from={[F_X + 100, LANE_Y[2]! + 122]} to={[M_X - 100, LANE_Y[2]! + 122]} tone={s === 3 ? 'warning' : 'faint'} trim={4} show={rebuilt} delay={s === 3 ? 2.3 : 0} />
      <Box x={F_X} y={LANE_Y[2]! + 122} w={200} h={44} label="p2 filtered" labelSize="sm" tone="success" fill="soft" show={rebuilt} delay={s === 3 ? 2 : 0} glow={s === 3} glowTone="success" />
      <Box x={M_X} y={LANE_Y[2]! + 122} w={200} h={44} label="p2 mapped" labelSize="sm" tone="success" fill="soft" show={rebuilt} delay={s === 3 ? 2.4 : 0} glow={s === 3} glowTone="success" />

      {/* limits */}
      <Label x={500} y={718} size="sm" tone="ink" wrap={900} show={s === 4} delay={0.3}>
        lost shuffle files → first rerun the earlier tasks that wrote them
      </Label>
      <Label x={500} y={718} size="sm" tone="ink" wrap={900} show={s === 5} delay={0.3}>
        long recipe → checkpoint to storage; recovery starts there
      </Label>
      <Label x={500} y={718} size="sm" tone="danger" wrap={900} show={s === 6} delay={0.3}>
        the driver holds every recipe: if it dies, the application dies
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Replay the recipe',
  steps: [
    { caption: 'A job reads a file in 3 **splits** (chunks of the input), filters, then maps each row. Each executor builds one partition in its **memory**. There are no backup copies of that memory anywhere.', duration: 10000 },
    { caption: 'What Spark keeps instead is the **lineage** of each partition: the recipe that built it. For partition 1: read split 1, filter, map. The driver recorded these steps when you wrote the code.', duration: 10500 },
    { caption: 'Executor 2 **crashes**. Partition 2 disappears from memory. Partitions 1 and 3 are fine.', duration: 7500 },
    {
      caption: 'The driver looks up partition 2\'s lineage and **reruns only those tasks** on a healthy executor: read split 2 from storage again, filter, map. The job continues, a little slower.',
      duration: 12000,
      checkpoint: {
        prompt: 'Executor 2 has crashed, losing partition 2. What does Spark recompute?',
        options: ['The whole job, from the start', 'Only partition 2, by replaying its recipe from split 2', 'Nothing: it restores partition 2 from a backup copy in memory'],
        answer: 1,
        explanation: 'Each partition has its own lineage, so only the lost partition is rebuilt, from its source, on another executor. Spark keeps no in-memory copies.',
      },
    },
    { caption: 'After a shuffle, a task\'s input is shuffle files written by the previous stage. If those files were on the dead executor, the driver first reruns the earlier tasks that wrote them.', duration: 10000 },
    { caption: 'A job that loops hundreds of times builds a very long recipe, and replaying it is slow. A **checkpoint** writes the data to reliable storage and cuts the chain, so recovery starts from there. Cached data is no backup: it dies with its executor too.', duration: 12500 },
    { caption: 'Lineage protects against lost **executors**. The recipes live in the **driver**, so if the driver dies, the whole application fails and must be restarted.', duration: 9000 },
    { caption: 'Interview answer: each partition carries its lineage, the source and transformations that built it. When an executor dies, the driver reruns only the lost partitions\' tasks elsewhere from that recipe. Long lineages are cut with a checkpoint; a driver failure is not covered.', duration: 12500 },
  ],
  Scene,
});

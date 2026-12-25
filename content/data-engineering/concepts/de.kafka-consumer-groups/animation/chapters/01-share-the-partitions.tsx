'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   partitions ink · group billing info · group analytics accent
 *   ownership arrows in the owner's group tone · an idle member muted · a crashed member danger
 *   events in flight warning · a moved partition success
 * Offsets in step 5 are illustrative.
 */

const PART_X = 170;
const PART_Y = [250, 360, 470, 580];
const CON_X = 640;
const SLOT_Y = [235, 330, 425, 520, 615];
const CONS = ['C1', 'C2', 'C3', 'C4', 'C5'];
type Assign = Record<number, string>;
const ASSIGN: Record<number, Assign> = {
  0: { 0: 'C1', 1: 'C1', 2: 'C1', 3: 'C1' },
  1: { 0: 'C1', 1: 'C1', 2: 'C2', 3: 'C2' },
  2: { 0: 'C1', 1: 'C2', 2: 'C3', 3: 'C4' },
  4: { 0: 'C1', 1: 'C5', 2: 'C3', 3: 'C4' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const one = s <= 4;
  const assign = c.pick(ASSIGN);
  const members = c.pick<number>({ 0: 1, 1: 2, 2: 4, 3: 5 });
  const conTone = (id: string): Tone => (s === 4 && id === 'C2' ? 'danger' : s >= 3 && id === 'C5' && s === 3 ? 'muted' : 'info');
  const owns = (id: string) => Object.values(assign).filter((x) => x === id).length;

  return (
    <>
      <SceneTitle sub="each partition to exactly one member">Consumer groups</SceneTitle>

      {/* the topic and its partitions */}
      <Box x={PART_X} y={415} w={200} h={470} tone="ink" fill="none" dashed tag="topic: 4 partitions" show={s <= 5} />
      {PART_Y.map((y, p) => (
        <Box key={`p${p}`} x={PART_X} y={y} w={140} h={62} label={`P${p}`} mono tone={s === 4 && p === 1 ? 'success' : 'ink'} fill="surface" glow={s === 4 && p === 1} glowTone="success" show={s <= 5} />
      ))}

      {/* steps 0-4: one group shares the partitions */}
      <Swimlane x={470} y={150} w={380} h={530} title="group: billing" tone="info" active show={one} />
      {CONS.map((id, i) => (
        <Box
          key={id}
          x={CON_X}
          y={SLOT_Y[i]!}
          w={150}
          h={58}
          label={id}
          mono
          tone={conTone(id)}
          fill={conTone(id) === 'muted' ? 'surface' : 'soft'}
          dashed={conTone(id) !== 'info'}
          show={one && i < members}
          delay={s === 1 && i === 1 ? 0.2 : s === 2 && i >= 2 ? 0.2 + (i - 2) * 0.3 : s === 3 && i === 4 ? 0.3 : 0}
        />
      ))}
      {CONS.map((id, i) => (
        <Label key={`n-${id}`} x={CON_X + 100} y={SLOT_Y[i]!} size="xs" anchor="start" tone={conTone(id) === 'danger' ? 'danger' : conTone(id) === 'muted' ? 'muted' : 'faint'} show={one && i < members && (owns(id) > 0 || s >= 3)} delay={s === 3 ? 1.2 : 0.6}>
          {s === 4 && id === 'C2' ? 'crashed' : owns(id) === 0 ? 'idle' : `${owns(id)} part.`}
        </Label>
      ))}
      {PART_Y.map((y, p) => {
        const to = CONS.indexOf(assign[p]!);
        return <Arrow key={`own-${p}`} from={[PART_X + 72, y]} to={[CON_X - 78, SLOT_Y[to]!]} tone={s === 4 && p === 1 ? 'success' : 'info'} show={one} delay={s === 4 && p === 1 ? 0.8 : 0} />;
      })}
      <Label x={CON_X} y={705} size="xs" tone="success" show={s === 4} delay={1.4}>
        C5 resumes P1 from billing's committed offset
      </Label>

      {/* step 5: a second group gets everything too */}
      <Swimlane x={470} y={150} w={490} h={250} title="group: billing" sub="offset in P0: 120" tone="info" show={s === 5} />
      <Swimlane x={470} y={430} w={490} h={250} title="group: analytics" sub="offset in P0: 75" tone="accent" show={s === 5} delay={0.2} />
      {['C1', 'C5', 'C3', 'C4'].map((id, i) => (
        <Box key={`g1-${id}`} x={540 + i * 110} y={330} w={90} h={52} label={id} mono labelSize="sm" tone="info" fill="soft" show={s === 5} delay={0.3} />
      ))}
      {['A1', 'A2'].map((id, i) => (
        <Box key={`g2-${id}`} x={560 + i * 150} y={610} w={110} h={52} label={id} mono labelSize="sm" tone="accent" fill="soft" show={s === 5} delay={0.5} />
      ))}
      <Arrow from={[PART_X + 100, 330]} to={[466, 275]} tone="info" show={s === 5} delay={0.3} />
      <Arrow from={[PART_X + 100, 500]} to={[466, 555]} tone="accent" show={s === 5} delay={0.5} />
      {s === 5 && <Travel key="e-b" path={[[PART_X + 72, PART_Y[0]!], [440, PART_Y[0]!], [440, 330], [495, 330]]} label="e9" size="xs" tone="warning" absorb delay={1} duration={1.3} />}
      {s === 5 && <Travel key="e-a" path={[[PART_X + 72, PART_Y[0]!], [420, PART_Y[0]!], [420, 610], [505, 610]]} label="e9" size="xs" tone="warning" absorb delay={1} duration={1.6} />}
      <Label x={860} y={190} size="xs" tone="muted" show={s === 5} delay={1.8}>
        split inside
      </Label>
      <Label x={860} y={470} size="xs" tone="muted" show={s === 5} delay={2}>
        every event too
      </Label>

      <Table
        x={60}
        y={180}
        columns={['rule', 'so']}
        colW={[440, 440]}
        rowH={62}
        rows={[
          ['one partition, one member', 'order per partition kept'],
          ['members ≤ partitions', 'extras sit idle'],
          ['member leaves or joins', 'partitions reassigned'],
          ['offsets per group', 'every group gets all'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={360} size="md" wrap={840} show={s === 7} delay={0.2}>
        A group shares a topic: each partition goes to exactly one member, extras beyond the partition count idle, and each group keeps its own offsets.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Share the partitions',
  steps: [
    { caption: 'A topic with 4 partitions, and a **consumer group** called `billing`: consumers started with the same group name, the **group id**. With one member, C1 reads all four partitions.', duration: 10500 },
    { caption: 'C2 joins the group. Kafka reassigns the partitions so the two share the work: C1 keeps P0 and P1, C2 takes P2 and P3. Moving partitions between members is a **rebalance**.', duration: 11000 },
    { caption: 'With four members, each reads exactly one partition. The rule never changes: **each partition goes to exactly one member** of the group, so its events stay in order.', duration: 10500 },
    {
      caption: 'A fifth member, C5, joins. There is no partition left for it, so it sits **idle** as a standby. The partition count caps how many members can work at once.',
      duration: 10500,
      checkpoint: {
        prompt: 'The topic has 4 partitions and 4 busy members. A fifth consumer joins the same group. What does it do?',
        options: ['Shares P0 with C1', 'Nothing: it sits idle', 'Reads every partition again'],
        answer: 1,
        explanation: 'A partition is read by only one member of a group, so with 4 partitions at most 4 members work. The fifth waits as a standby.',
      },
    },
    { caption: 'C2 crashes. Kafka rebalances and hands P1 to the idle C5, which resumes from the group\'s last **committed offset** for P1. Nothing is skipped, though some events may be processed again.', duration: 11500 },
    { caption: 'A second group, `analytics`, reads the same topic. Offsets are stored **per group**, so it gets every event too, at its own pace. Inside a group events are split; across groups each gets everything.', duration: 12000 },
    { caption: 'The rules: one partition per member, members beyond the partition count are idle, membership changes reassign partitions, and each group has its own offsets.', duration: 9500 },
    { caption: 'The interview answer: a consumer group shares a topic. Each partition is read by exactly one member, so extra members beyond the partition count sit idle. Offsets are kept per group, so each group gets every event independently.', duration: 11500 },
  ],
  Scene,
});

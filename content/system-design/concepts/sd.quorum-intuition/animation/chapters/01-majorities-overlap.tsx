'use client';
import { Box, Brace, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · the write and its majority info · the read and its majority success
 *   the shared node accent · a losing minority danger · data in flight warning
 */

const IDS = ['A', 'B', 'C', 'D', 'E'];
const NX = [180, 340, 500, 660, 820];
const NY = 390;
const CLIENT: [number, number] = [500, 190];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nodes = s <= 4;
  const hasNew = (i: number) => s >= 1 && i <= 2;
  const tone = (i: number): Tone => {
    if (s >= 4 && i === 2) return 'accent';
    if (s === 2 && i >= 3) return 'danger';
    if (s >= 3 && i >= 2) return 'success';
    if (s >= 1 && i <= 2) return 'info';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="any two majorities share a node">Quorums and majority</SceneTitle>

      {/* the five nodes and their copy of x */}
      {IDS.map((id, i) => (
        <Box key={id} x={NX[i]!} y={NY} w={120} h={90} label={id} mono tone={tone(i)} fill={tone(i) === 'ink' ? 'surface' : 'soft'} glow={s === 4 && i === 2} glowTone="accent" show={nodes} />
      ))}
      {IDS.map((id, i) => (
        <Label key={`v-${id}`} x={NX[i]!} y={NY + 80} size="sm" mono tone={hasNew(i) ? 'info' : 'muted'} show={nodes} delay={s === 1 && hasNew(i) ? 1.6 : 0}>
          {hasNew(i) ? 'x = 7' : 'x = 6'}
        </Label>
      ))}
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.4}>
        5 nodes, each holding a copy of x. A majority is more than half: 3 of 5.
      </Label>

      {/* step 1: a write reaches a majority */}
      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={80} label="" tone="info" show={s === 1} />
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`w${i}`} path={[CLIENT, [NX[i]!, NY - 50]]} label="x=7" size="xs" tone="warning" absorb delay={0.3 + i * 0.2} duration={1.1} />)}
      <Brace x1={NX[0]! - 60} x2={NX[2]! + 60} y={NY - 60} flip label="write quorum: 3 of 5" tone="info" show={s >= 1 && s <= 4} delay={s === 1 ? 1.8 : 0} />
      <Label x={500} y={600} size="sm" tone="info" wrap={820} show={s === 1} delay={2.2}>
        3 nodes stored x = 7: a majority agreed, so the write counts
      </Label>

      {/* step 2: a conflicting write cannot form a majority */}
      <Brace x1={NX[3]! - 60} x2={NX[4]! + 60} y={NY + 110} label="x = 9 ? only 2 of 5" tone="danger" show={s === 2} delay={0.3} />
      <Label x={500} y={640} size="sm" tone="danger" wrap={820} show={s === 2} delay={1}>
        to reach 3 it must win over A, B or C, which already hold x = 7
      </Label>

      {/* steps 3-4: a read majority overlaps the write majority */}
      <Brace x1={NX[2]! - 60} x2={NX[4]! + 60} y={NY + 110} label="read quorum: C, D, E" tone="success" show={s === 3 || s === 4} delay={0.3} />
      <Label x={500} y={660} size="sm" tone="accent" weight={650} wrap={820} show={s === 4} delay={0.6}>
        C is in both groups, so the read sees x = 7 and keeps the newest copy
      </Label>

      {/* step 5: the rule in numbers */}
      <Table
        x={90}
        y={170}
        columns={['copies N', 'write W', 'read R', 'R + W > N?']}
        colW={[200, 200, 200, 220]}
        rowH={62}
        rows={[
          ['5', '3', '3', 'yes: overlap'],
          ['3', '2', '2', 'yes: overlap'],
          ['3', '3', '1', 'yes: overlap'],
          ['3', '1', '1', 'no: may miss'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'success', 3: 'danger' }}
        show={s === 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.6}>
        if the read and write groups together are bigger than N, they cannot avoid each other
      </Label>

      {/* step 6: why odd sizes */}
      <Table
        x={140}
        y={170}
        columns={['nodes', 'majority', 'may fail']}
        colW={[240, 240, 240]}
        rowH={62}
        rows={[
          ['3', '2', '1'],
          ['4', '3', '1'],
          ['5', '3', '2'],
          ['6', '4', '2'],
        ]}
        highlightRows={{ 1: 'warning', 3: 'warning' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="warning" wrap={820} show={s === 6} delay={0.6}>
        a fourth node costs more but survives no extra failure, and a 2 + 2 split leaves no majority
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A majority quorum means any two decisions share at least one node, so conflicting decisions cannot both win; with replicas, R + W &gt; N makes every read meet the latest write.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Majorities overlap',
  steps: [
    { caption: 'Five nodes each keep a copy of `x`. A **quorum** is how many nodes must agree before an action counts. The usual choice is a **majority**: more than half, here 3 of 5.', duration: 10000 },
    { caption: 'A client writes `x = 7`. A, B and C store it: 3 of 5, a majority, so the write is accepted. D and E still hold the old value, and that is fine.', duration: 10500 },
    { caption: 'Could someone else make D and E agree on `x = 9` instead? That is only 2 of 5. To reach a majority it would need A, B or C, and they already accepted 7. **Two conflicting majorities cannot exist.**', duration: 12000 },
    {
      caption: 'Now a reader asks a majority too: C, D and E. Two of them have the old value.',
      duration: 8000,
      checkpoint: {
        prompt: 'The write reached A, B, C. A reader asks C, D, E. Can it find x = 7?',
        options: ['No: most of its nodes hold 6', 'Yes: C is in both groups', 'Only by luck'],
        answer: 1,
        explanation: 'Two groups of 3 out of 5 nodes need 6 places but only 5 exist, so they always share at least one node. The reader keeps the newest copy it sees.',
      },
    },
    { caption: 'C belongs to both majorities. The reader sees `x = 7` there and keeps the newest version. 3 + 3 = 6 is more than 5, so any two majorities **must overlap**.', duration: 11000 },
    { caption: 'The same rule for replicas: with N copies, write to W of them and read from R. If **R + W > N**, every read group overlaps every write group. With W = 1 and R = 1 out of 3, a read can miss the write.', duration: 12500 },
    { caption: 'Why clusters use odd sizes: 4 nodes need 3 for a majority, so they survive only 1 failure, the same as 3 nodes. An even cluster can also split 2 and 2, leaving no majority on either side.', duration: 12000 },
    { caption: 'The interview answer: a majority quorum guarantees overlap, so two conflicting decisions cannot both win, and R + W > N makes every read meet the latest write.', duration: 10000 },
  ],
  Scene,
});

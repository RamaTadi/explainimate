'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   clients ink · replicas info · writes and reads in flight warning
 *   the partition and errors danger · stale answers warning · consistent choices success
 * Latencies are illustrative.
 */

const N1: Point = [320, 380];
const N2: Point = [680, 380];
const CA: Point = [110, 380];
const CB: Point = [890, 380];

/** step → [N1's x, N2's x] */
const VAL: Record<number, [string, string]> = { 0: ['1', '1'], 2: ['2', '1'] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pair = s <= 4;
  const cut = s >= 1 && s <= 4;
  const [v1, v2] = c.pick(VAL);
  const n2Tone: Tone = s === 3 ? 'danger' : 'info';

  return (
    <>
      <SceneTitle sub="during a partition: refuse, or answer with old data">CAP theorem</SceneTitle>

      {/* the two copies */}
      <NetNode kind="client" x={CA[0]} y={CA[1]} size={70} label="client A" show={pair} />
      <NetNode kind="client" x={CB[0]} y={CB[1]} size={70} label="client B" show={pair} />
      <NetNode kind="db" x={N1[0]} y={N1[1]} size={100} tone="info" label="N1" show={pair} />
      <NetNode kind="db" x={N2[0]} y={N2[1]} size={100} tone={n2Tone} label="N2" glow={s === 3 || s === 4} show={pair} />
      <Label key={`v1-${v1}`} x={N1[0]} y={N1[1] + 112} size="md" mono tone={v1 === '2' ? 'warning' : 'ink'} show={pair} from="scale" delay={s === 2 ? 1.2 : 0}>
        {`x = ${v1}`}
      </Label>
      <Label x={N2[0]} y={N2[1] + 112} size="md" mono tone={s === 4 ? 'warning' : 'ink'} show={pair}>
        {`x = ${v2}`}
      </Label>
      <Arrow from={[N1[0] + 60, N1[1]]} to={[N2[0] - 60, N2[1]]} head="none" tone={cut ? 'danger' : 'muted'} dashed={cut} label={cut ? undefined : 'copies stay in sync'} labelSize="xs" show={pair} />
      <Arrow from={[500, 250]} to={[500, 540]} head="none" tone="danger" width="bold" show={cut} draw delay={s === 1 ? 0.3 : 0} />
      <Label x={500} y={565} size="xs" tone="danger" show={cut}>
        partition
      </Label>

      {/* step 2: a write lands on N1 only */}
      {s === 2 && <Travel key="w" path={[[CA[0] + 40, CA[1]], [N1[0] - 56, N1[1]]]} label="x = 2" size="xs" tone="warning" absorb delay={0.3} duration={0.9} />}
      {s === 2 && <Travel key="sync" path={[[N1[0] + 60, N1[1]], [N2[0] - 60, N2[1]]]} until={0.45} label="x = 2" size="xs" tone="danger" absorb delay={1.6} duration={1.4} />}
      <Label x={500} y={640} size="sm" tone="muted" show={s === 2} delay={2.4}>
        N2 never hears about x = 2
      </Label>

      {/* steps 3-4: client B reads from N2 */}
      {(s === 3 || s === 4) && <Travel key={`r${s}`} path={[[CB[0] - 40, CB[1] - 20], [N2[0] + 56, N2[1] - 20]]} label="read x" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      {s === 3 && <Travel key="err" path={[[N2[0] + 56, N2[1] + 20], [CB[0] - 80, CB[1] + 20]]} label="error" size="xs" tone="danger" delay={1.2} duration={0.8} />}
      {s === 4 && <Travel key="old" path={[[N2[0] + 56, N2[1] + 20], [CB[0] - 80, CB[1] + 20]]} label="x = 1" size="xs" tone="warning" delay={1.2} duration={0.8} />}
      <Box x={500} y={660} w={640} h={70} label={s === 3 ? 'choose C: refuse' : 'choose A: answer anyway'} sub={s === 3 ? 'consistent, but not available' : 'available, but stale'} labelSize="sm" tone={s === 3 ? 'success' : 'warning'} fill="soft" show={s === 3 || s === 4} delay={1.8} />

      {/* step 5: P is not optional */}
      {[
        ['C', 'consistency', 'choose'],
        ['A', 'availability', 'choose'],
        ['P', 'partition tolerance', 'not optional'],
      ].map(([k, name, note], i) => (
        <Box key={k} x={200 + i * 300} y={330} w={240} h={110} label={k} sub={name} labelSize="lg" tone={k === 'P' ? 'danger' : 'accent'} fill="soft" glow={k === 'P'} glowTone="danger" tag={note} show={s === 5} delay={0.2 * i} />
      ))}
      <Label x={500} y={500} size="sm" wrap={820} show={s === 5} delay={0.8}>
        Networks do split, so you can't give up P. The real choice, only during a partition, is C or A. With a healthy network you get both.
      </Label>

      {/* step 6: PACELC's else branch */}
      <Label x={60} y={200} anchor="start" size="sm" tone="muted" show={s === 6}>
        no partition: a write to N1 must reach N2 too
      </Label>
      <Meter x={60} y={300} w={600} value={1} tone="success" label="wait for N2, then confirm (consistent)" valueLabel="slower" show={s === 6} delay={0.3} duration={2} />
      <Meter x={60} y={420} w={600} value={0.35} tone="warning" label="confirm now, copy later (low latency)" valueLabel="fast" show={s === 6} delay={0.3} duration={0.8} />
      <Label x={60} y={500} anchor="start" size="xs" tone="faint" show={s === 6} delay={1}>
        bar length = time until the write is confirmed (illustrative)
      </Label>
      <Box x={830} y={360} w={240} h={150} label="PACELC" sub="if P: A or C · else: L or C" labelSize="md" tone="accent" fill="soft" show={s === 6} delay={0.8} />

      <Table
        x={45}
        y={190}
        columns={['type', 'in a partition', 'normally', 'e.g.']}
        colW={[140, 220, 250, 300]}
        rowH={62}
        rows={[
          ['PC/EC', 'refuses', 'waits for copies', 'etcd, ZooKeeper'],
          ['PA/EL', 'answers stale', 'replies fast', 'Dynamo-style stores'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning' }}
        show={s === 7}
      />
      <Label x={500} y={450} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.6}>
        Many databases let you choose per request, so "CP or AP?" often depends on the configuration.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        During a partition, a cut-off node must refuse to stay consistent or answer stale to stay available. Partitions are unavoidable, so it's C or A. PACELC: otherwise, trade latency for consistency.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Refuse or answer',
  steps: [
    { caption: 'Two copies of a database, N1 and N2, both hold `x = 1` and keep each other in sync. Clients can talk to either one.', duration: 8000 },
    { caption: 'A **network partition** cuts N1 off from N2. Both keep running, and both can still be reached by their clients.', duration: 8000 },
    { caption: 'Client A writes `x = 2` to N1. N1 tries to pass it on, but the message can\'t cross. N2 still has `x = 1`.', duration: 8500 },
    {
      caption: 'One option: N2 refuses, because it can\'t be sure it has the latest value. Every answer stays correct, but client B gets an error. This is choosing **consistency** (CP).',
      duration: 11000,
      checkpoint: {
        prompt: 'Client B asks N2 for x. N2 cannot reach N1. What can N2 do?',
        options: ['Return x = 2', 'Either refuse, or return the old x = 1: it must pick one', 'Wait for the partition to heal, then return 2, with no downside'],
        answer: 1,
        explanation: 'N2 never heard about x = 2, so it can\'t return it. Refusing (or waiting) gives up availability; answering 1 gives up consistency.',
      },
    },
    { caption: 'The other option: N2 answers with what it has, `x = 1`. Client B gets a reply, but it is stale. This is choosing **availability** (AP). There is no third option.', duration: 10500 },
    { caption: '"Pick any two of three" is misleading. Networks do split, so you can\'t opt out of P. The real choice is C or A, and only while a partition lasts.', duration: 10000 },
    { caption: '**PACELC** covers the healthy case too. If there is a **partition**: availability or consistency. **Else**: latency or consistency, because a consistent write waits for the copies even when nothing is broken.', duration: 12000 },
    { caption: 'So systems are described as PC/EC, refusing in a partition and waiting normally, or PA/EL, answering stale and replying fast. Many let you choose per request.', duration: 10000 },
    { caption: 'The interview answer: during a partition, a cut-off node must refuse to stay consistent or answer stale data to stay available. Partitions are unavoidable, so it\'s C or A. PACELC adds that, otherwise, you trade latency for consistency.', duration: 12500 },
  ],
  Scene,
});

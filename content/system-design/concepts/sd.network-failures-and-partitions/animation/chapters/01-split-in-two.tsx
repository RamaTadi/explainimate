'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   clients ink · nodes info · writes in flight warning
 *   the cut and diverged data danger · the majority side success · the minority side muted
 */

type N = 'N1' | 'N2' | 'N3' | 'N4' | 'N5';
const POS: Record<N, Point> = { N1: [190, 275], N2: [190, 505], N3: [370, 390], N4: [640, 275], N5: [640, 505] };
const LEFT: N[] = ['N1', 'N2', 'N3'];
const EDGES: [N, N][] = [['N1', 'N2'], ['N1', 'N3'], ['N2', 'N3'], ['N4', 'N5'], ['N3', 'N4'], ['N3', 'N5']];
const CROSS = (a: N, b: N) => LEFT.includes(a) !== LEFT.includes(b);
const R = 42;
const CL: Point = [70, 390];
const CR: Point = [900, 390];

function trim(a: Point, b: Point, r = R + 8): Point[] {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d;
  const uy = (b[1] - a[1]) / d;
  return [[a[0] + ux * r, a[1] + uy * r], [b[0] - ux * r, b[1] - uy * r]];
}

/** step → value of x on the left side, on the right side. */
const VAL: Record<number, [string, string]> = { 0: ['1', '1'], 3: ['5', '9'], 4: ['5', '1'], 5: ['5', '5'] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const cut = s >= 1 && s <= 4;
  const [vl, vr] = c.pick(VAL);
  const valTone = (left: boolean): Tone => {
    if (s === 3) return 'danger';
    if (s === 4) return left ? 'success' : 'muted';
    if (s === 5) return 'success';
    return 'ink';
  };
  const nodeTone = (n: N): Tone => (s === 4 ? (LEFT.includes(n) ? 'success' : 'muted') : 'info');

  return (
    <>
      <SceneTitle sub="every node runs; the two sides can't talk">Network partitions</SceneTitle>

      {/* links */}
      {EDGES.map(([a, b]) => {
        const broken = cut && CROSS(a, b);
        const vertical = POS[a][0] === POS[b][0];
        const [p, q] = vertical ? [[POS[a][0] - 46, POS[a][1] + 30] as Point, [POS[b][0] - 46, POS[b][1] - 30] as Point] : trim(POS[a], POS[b]);
        return <Arrow key={`${a}${b}`} from={p!} to={q!} head="none" tone={broken ? 'danger' : 'muted'} dashed={broken} show={diagram} />;
      })}
      <Arrow from={[505, 190]} to={[505, 640]} head="none" tone="danger" width="bold" dashed show={cut} draw delay={s === 1 ? 0.3 : 0} />
      <Label x={505} y={665} size="xs" tone="danger" show={cut}>
        partition
      </Label>

      {/* group outlines */}
      <Box x={265} y={410} w={360} h={440} fill="none" dashed tone={s === 4 ? 'success' : 'faint'} tag={s === 4 ? 'left: 3 of 5 = majority' : 'left group'} show={cut} delay={0.6} />
      <Box x={680} y={410} w={240} h={440} fill="none" dashed tone={s === 4 ? 'muted' : 'faint'} tag={s === 4 ? 'right: 2 of 5' : 'right group'} show={cut} delay={0.6} />

      {/* nodes and their copy of x */}
      {(Object.keys(POS) as N[]).map((n) => {
        const left = LEFT.includes(n);
        const v = left ? vl : vr;
        return (
          <g key={n}>
            <NetNode kind="db" x={POS[n][0]} y={POS[n][1]} size={84} tone={nodeTone(n)} label={n} show={diagram} glow={s === 4 && left} />
            <Label key={`v-${n}-${v}`} x={POS[n][0]} y={POS[n][1] + 98} size="sm" mono tone={valTone(left)} show={diagram} delay={s === 3 ? (left ? 1.6 : 2.2) : s === 5 && !left ? 1.6 : 0} from="scale">
              {`x = ${v}`}
            </Label>
          </g>
        );
      })}

      {/* step 2: messages can't cross */}
      {s === 2 && <Travel key="lost1" path={trim(POS.N3, POS.N4)} until={0.45} label="ping" size="xs" tone="danger" absorb delay={0.3} duration={1.2} />}
      {s === 2 && <Travel key="lost2" path={trim(POS.N5, POS.N3)} until={0.45} label="ping" size="xs" tone="danger" absorb delay={1.2} duration={1.2} />}
      <Label x={265} y={720} size="xs" tone="muted" show={s === 2} delay={1.4}>
        "N4 and N5 are down?"
      </Label>
      <Label x={680} y={720} size="xs" tone="muted" show={s === 2} delay={1.6}>
        "N1–N3 are down?"
      </Label>

      {/* clients */}
      <NetNode kind="client" x={CL[0]} y={CL[1]} size={64} label="client" show={s >= 3 && s <= 4} />
      <NetNode kind="client" x={CR[0]} y={CR[1]} size={64} label="client" show={s >= 3 && s <= 4} />
      {(s === 3 || s === 4) && <Travel key={`wl${s}`} path={[[CL[0] + 36, CL[1]], [POS.N3[0] - 50, CL[1]]]} label="x = 5" size="xs" tone="warning" absorb delay={0.4} duration={1.1} />}
      {(s === 3 || s === 4) && <Travel key={`wr${s}`} path={[[CR[0] - 36, CR[1]], [POS.N4[0] + 40, CR[1]]]} label="x = 9" size="xs" tone="warning" absorb delay={1} duration={1.1} />}
      <Label x={500} y={720} size="sm" tone="danger" show={s === 3} delay={2.6}>
        two versions of x: split brain
      </Label>
      <Label x={900} y={500} size="xs" tone="danger" wrap={150} show={s === 4} delay={2.2}>
        rejected: no majority
      </Label>

      {/* step 5: heal */}
      {s === 5 && <Travel key="h1" path={trim(POS.N3, POS.N4)} label="x = 5" size="xs" tone="warning" absorb delay={0.5} duration={1} />}
      {s === 5 && <Travel key="h2" path={trim(POS.N3, POS.N5)} label="x = 5" size="xs" tone="warning" absorb delay={0.7} duration={1} />}
      <Label x={500} y={720} size="sm" tone="success" show={s === 5} delay={1.8}>
        network healed: the minority catches up
      </Label>

      <Table
        x={60}
        y={180}
        columns={['during a partition…', 'result']}
        colW={[420, 460]}
        rowH={62}
        rows={[
          ['both sides take writes', 'data diverges (split brain)'],
          ['only the majority writes', 'one truth; minority waits'],
          ['minority answers reads', 'possibly stale answers'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        Refuse some requests to stay consistent, or keep answering and fix conflicts later: that choice is the CAP theorem.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A partition splits nodes into groups that can't reach each other while all keep running. If both sides take writes the data diverges, so usually only the side with a majority keeps writing.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split in two',
  steps: [
    { caption: 'Five database nodes keep copies of the same value, `x = 1`, and talk to each other over the network.', duration: 7000 },
    { caption: 'A switch fails. The network splits the cluster into two groups that can talk inside their group but not across. This is a **network partition**: every node is still running.', duration: 11000 },
    { caption: 'Messages across the split are lost. Each side sees the other go silent, and silence looks exactly like a crash: each side thinks the other is down.', duration: 9500 },
    { caption: 'Clients reach both sides. The left side accepts `x = 5`, the right side accepts `x = 9`. Now there are two versions of the truth. With a leader on each side, this is **split brain**.', duration: 12000 },
    {
      caption: 'Replay it with a **majority rule**: a side may accept writes only if it reaches more than half of all nodes. The left has 3 of 5 and keeps writing; the right has 2 and rejects `x = 9`.',
      duration: 12500,
      checkpoint: {
        prompt: 'Five nodes split into a group of 3 and a group of 2. Under a majority rule, which side may accept writes?',
        options: ['Both sides', 'Only the side with 3 nodes', 'Only the side with 2 nodes', 'Neither side'],
        answer: 1,
        explanation: 'More than half of 5 is 3, so only the 3-node side has a majority. Two groups can never both have more than half, so there is only ever one writer.',
      },
    },
    { caption: 'The network heals. The minority side catches up from the majority, and every copy agrees again: `x = 5`.', duration: 8000 },
    { caption: 'The choice during a partition: let both sides write and diverge, let only the majority write, or let the minority answer possibly stale reads. Picking between refusing and answering is the CAP theorem.', duration: 12000 },
    { caption: 'The interview answer: a partition splits nodes into groups that can\'t reach each other while all keep running. If both sides take writes the data diverges, so usually only the side with a majority keeps writing.', duration: 11500 },
  ],
  Scene,
});

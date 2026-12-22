'use client';
import { Box, Cells, Counter, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · replicas info (no replica is special) · writes in flight warning · reads in flight ink
 *   the newest version / overlap success · stale or down danger · stand-in node muted
 */

const CL: Point = [130, 420];
const REP = { A: [500, 230] as Point, B: [500, 420] as Point, C: [500, 610] as Point };
const D: Point = [880, 610];
const CHIP_X = 700;
type Name = keyof typeof REP;
const NAMES: Name[] = ['A', 'B', 'C'];

const out = (p: Point, dy = -10): Point[] => [[CL[0] + 50, CL[1] + dy], [p[0] - 52, p[1] + dy]];
const back = (p: Point): Point[] => [[p[0] - 52, p[1] + 12], [CL[0] + 50, CL[1] + 12]];

/** The version each replica holds, by step. */
function held(n: Name, s: number): 1 | 2 | 3 {
  if (s === 0) return 1;
  if (n === 'C') return s <= 3 ? 1 : 2;
  return s >= 5 ? 3 : 2;
}
const VAL: Record<number, string> = { 1: 'x = 5', 2: 'x = 7', 3: 'x = 9' };
const down = (n: Name, s: number) => n === 'C' && (s === 1 || s === 5);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const panel = s === 3;

  return (
    <>
      <SceneTitle sub="no leader: write to many, read from many">Leaderless replication and quorums</SceneTitle>

      <NetNode kind="client" x={CL[0]} y={CL[1]} size={90} label="client" tone="ink" />
      <Label x={CL[0]} y={CL[1] + 150} size="sm" tone="muted" wrap={220} show={s === 0 || s === 6}>
        N = 3 copies of key x
      </Label>

      {NAMES.map((n) => {
        const p = REP[n];
        const v = held(n, s);
        const isDown = down(n, s);
        // when the new version lands on this replica in the current step
        const landAt = s === 1 && n !== 'C' ? 1.4 : s === 4 && n === 'C' ? 2.2 : s === 5 && n !== 'C' ? 1.4 : null;
        const prev = landAt !== null ? (s === 4 ? 1 : s === 5 ? 2 : 1) : v;
        return (
          <g key={n}>
            <NetNode key={`${n}-${isDown}`} kind="db" x={p[0]} y={p[1]} size={90} label={isDown && s === 1 ? `replica ${n}: down` : `replica ${n}`} tone={isDown ? 'danger' : 'info'} />
            {s === 5 && n === 'C' && <NetNode key="C-back" kind="db" x={p[0]} y={p[1]} size={90} label="replica C" tone="info" delay={3} />}
            <Box key={`${n}-old-${s}`} x={CHIP_X} y={p[1]} w={190} h={62} label={VAL[prev]} sub={`version ${prev}`} labelSize="md" mono tone={prev === 1 && s >= 2 ? 'danger' : 'info'} fill="surface" show={!panel && s !== 6} />
            {landAt !== null && <Box key={`${n}-new-${s}`} x={CHIP_X} y={p[1]} w={190} h={62} label={VAL[v]} sub={`version ${v}`} labelSize="md" mono tone="success" fill="surface" delay={landAt} glow from="scale" />}
          </g>
        );
      })}

      {/* step 1: write version 2 to all three; C is down; two acks are enough */}
      {s === 1 && NAMES.map((n, i) => <Travel key={`w-${n}`} path={out(REP[n])} until={n === 'C' ? 0.7 : 1} delay={0.3 + i * 0.1} duration={1.1} label="x = 7 v2" absorb={n !== 'C'} />)}
      {s === 1 && (['A', 'B'] as Name[]).map((n, i) => <Travel key={`a-${n}`} path={back(REP[n])} delay={1.6 + i * 0.3} duration={1} label="ok" tone="success" absorb />)}
      <Counter key={`acks-${s}`} x={CL[0]} y={CL[1] - 150} value={s === 1 ? 2 : 0} format={(v) => `${Math.round(v)} of W = 2`} size="md" tone="success" label="acks" show={s === 1} delay={2.6} />

      {/* step 2: read from R = 2 replicas, keep the newest version */}
      {s === 2 && (['B', 'C'] as Name[]).map((n) => <Travel key={`r-${n}`} path={out(REP[n])} delay={0.3} duration={1} label="read x" tone="ink" absorb />)}
      {s === 2 && <Travel key="rb" path={back(REP.B)} delay={1.5} duration={1} label="7 (v2)" tone="success" absorb />}
      {s === 2 && <Travel key="rc" path={back(REP.C)} delay={1.5} duration={1} label="5 (v1)" tone="danger" absorb />}
      <Box key={`res-${s}`} x={CL[0] + 20} y={CL[1] - 150} w={260} h={52} label="x = 7" sub="newest of the two" labelSize="md" mono tone="success" fill="soft" glow glowTone="success" show={s === 2} delay={2.7} from="scale" />

      {/* step 3: why it works, the two sets must overlap */}
      <Label x={800} y={190} size="md" tone="ink" weight={650} show={panel}>
        N = 3, W = 2, R = 2
      </Label>
      <Label x={690} y={255} anchor="end" size="sm" tone="warning" show={panel} delay={0.3}>
        written
      </Label>
      <Cells values={['A', 'B', 'C']} x={708} y={255} cell={56} gap={10} indices={false} highlight={{ 0: 'warning', 1: 'warning' }} show={panel} delay={0.3} />
      <Label x={690} y={325} anchor="end" size="sm" tone="info" show={panel} delay={0.7}>
        read
      </Label>
      <Cells values={['A', 'B', 'C']} x={708} y={325} cell={56} gap={10} indices={false} highlight={{ 1: 'info', 2: 'info' }} show={panel} delay={0.7} />
      <Label x={800} y={385} size="sm" tone="success" weight={650} show={panel} delay={1.4}>
        2 + 2 &gt; 3: B is in both
      </Label>
      <Label x={800} y={455} size="md" tone="ink" weight={650} show={panel} delay={2.4}>
        N = 3, W = 1, R = 1
      </Label>
      <Cells values={['A', 'B', 'C']} x={708} y={520} cell={56} gap={10} indices={false} highlight={{ 0: 'warning' }} show={panel} delay={2.7} />
      <Cells values={['A', 'B', 'C']} x={708} y={590} cell={56} gap={10} indices={false} highlight={{ 2: 'info' }} show={panel} delay={3} />
      <Label x={690} y={520} anchor="end" size="sm" tone="warning" show={panel} delay={2.7}>
        written
      </Label>
      <Label x={690} y={590} anchor="end" size="sm" tone="info" show={panel} delay={3}>
        read
      </Label>
      <Label x={800} y={650} size="sm" tone="danger" weight={650} show={panel} delay={3.6}>
        1 + 1 ≤ 3: the read can miss
      </Label>

      {/* step 4: read repair */}
      {s === 4 && <Travel key="rep" path={out(REP.C, 10)} delay={0.6} duration={1.4} label="here is v2" tone="success" absorb />}
      <Label x={CL[0]} y={CL[1] - 150} size="sm" tone="success" weight={650} wrap={230} show={s === 4} delay={0.2}>
        read repair: fix the stale copy
      </Label>

      {/* step 5: hinted handoff via a stand-in node */}
      <NetNode kind="db" x={D[0]} y={D[1]} size={84} label="node D" sub="not a home of x" tone="muted" show={s === 5} />
      {s === 5 && (['A', 'B'] as Name[]).map((n) => <Travel key={`w5-${n}`} path={out(REP[n])} delay={0.3} duration={1.1} label="x = 9 v3" absorb />)}
      {s === 5 && <Travel key="w5-d" path={[[CL[0] + 40, CL[1] + 45], [CL[0] + 40, 700], [D[0], 700], [D[0], D[1] + 44]]} delay={0.3} duration={1.6} label="x = 9 for C" absorb />}
      <Box x={D[0]} y={D[1] - 100} w={180} h={44} label="hint: for C" labelSize="sm" mono tone="muted" fill="surface" show={s === 5} delay={1.9} from="scale" />
      {s === 5 && <Travel key="hand" path={[[D[0] - 44, D[1]], [REP.C[0] + 48, REP.C[1]]]} delay={3.2} duration={1.2} label="handed over" tone="success" absorb />}
      {s === 5 && <Box key="c-v3" x={CHIP_X} y={REP.C[1]} w={190} h={62} label="x = 9" sub="version 3" labelSize="md" mono tone="success" fill="surface" delay={4.3} glow from="scale" />}

      {/* step 6: the knobs */}
      {[
        { y: 250, t: 'W = N', d: 'safest writes; stuck if one is down', tone: 'warning' as Tone },
        { y: 400, t: 'R = 1', d: 'fastest reads; may be stale', tone: 'info' as Tone },
        { y: 550, t: 'N = 3, W = 2, R = 2', d: 'common: overlap, one may fail', tone: 'success' as Tone },
      ].map((o, i) => (
        <Box key={o.t} x={780} y={o.y} w={380} h={76} label={o.t} sub={o.d} labelSize="sm" tone={o.tone} fill="soft" show={s === 6} delay={0.3 + i * 0.5} />
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Overlapping quorums',
  steps: [
    {
      caption: '**Leaderless replication** has no leader. Every key is stored on **N** replicas (here N = 3), and the client, or a node acting for it, sends each write to all of them. Every write carries a **version** number so newer can be told from older.',
      duration: 11500,
    },
    {
      caption: 'The client writes `x = 7` (version 2). Replica C is down and misses it. A and B confirm, and the write counts as successful once **W** replicas confirm. With W = 2, two acks are enough.',
      duration: 11500,
    },
    {
      caption: 'C comes back still holding version 1. A read asks **R** = 2 replicas and happens to get B and C. They disagree, so the client keeps the **highest version**: `x = 7`.',
      checkpoint: {
        prompt: 'A read asks replicas B and C. B returns x = 7 (version 2), C returns x = 5 (version 1). What does the client use?',
        options: ['x = 5, the first answer', 'x = 7, the highest version', 'An error: the replicas disagree'],
        answer: 1,
        explanation: 'Each value carries a version. The client keeps the newest one it received, so a stale replica in the read set does no harm as long as one fresh replica is there too.',
      },
      duration: 12000,
    },
    {
      caption: 'Why is a fresh replica always in the read set? If **R + W > N**, the R replicas read and the W replicas written must share at least one. 2 + 2 > 3, so they always overlap. With W = 1 and R = 1 they can miss each other and the read returns old data.',
      duration: 14000,
    },
    {
      caption: '**Read repair**: the reader noticed that C returned an old version, so it sends C the newer one. Stale copies get fixed as a side effect of normal reads.',
      duration: 9500,
    },
    {
      caption: '**Hinted handoff**: C is down again during the next write. Node D, which does not normally store `x`, keeps the write with a **hint** saying it belongs to C. When C returns, D hands it over, so C catches up without waiting for a read.',
      duration: 13500,
    },
    {
      caption: 'Interview answer: in leaderless replication a write succeeds after W of N replicas confirm, and a read asks R and keeps the newest version. R + W > N makes the sets overlap so reads see the latest successful write. Raise W for safer writes, lower R for faster reads; N = 3, W = 2, R = 2 is common.',
      duration: 15000,
    },
  ],
  Scene,
});

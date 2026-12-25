'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   replica A accent · replica B info · likes in flight warning
 *   wrong merge danger · correct merge success
 * Numbers are illustrative (a like counter that starts at 10).
 */

const LANE_Y = 140;
const LANE_H = 330;
const AX = 250;
const BX = 750;
const VY = 300;
const CELL = 72;
const cellsX = (cx: number) => cx - CELL - 3; // two cells, gap 6, centred on cx

/** Each replica's counter, by step: one number (naive) or one slot per replica (CRDT). */
const SLOTS: Record<'A' | 'B', Record<number, [number, number]>> = {
  A: { 3: [6, 4], 4: [8, 4], 5: [8, 7], 6: [8, 7] },
  B: { 3: [6, 4], 4: [6, 7], 5: [8, 7], 6: [8, 7] },
};

function Slots({ vals, cx, k, delay = 0, glow }: { vals: readonly [number, number]; cx: number; k: string; delay?: number; glow?: boolean }) {
  return (
    <>
      {vals.map((v, i) => (
        <Box key={`${k}-${i}`} x={cellsX(cx) + CELL / 2 + i * (CELL + 6)} y={VY} w={CELL} h={CELL} label={String(v)} mono tone={i === 0 ? 'accent' : 'info'} fill="surface" strokeWidth="bold" delay={delay} glow={glow} glowTone={i === 0 ? 'accent' : 'info'} from="scale" />
      ))}
    </>
  );
}

function Replica({ cx, name, tone, s }: { cx: number; name: 'A' | 'B'; tone: Tone; s: number }) {
  const naive = s <= 2;
  const plain = s === 0 ? 10 : name === 'A' ? 12 : 13;
  const crdt = s >= 3 ? (s === 3 ? SLOTS[name][3]! : s === 4 ? SLOTS[name][4]! : SLOTS[name][5]!) : null;
  const before = s === 4 ? SLOTS[name][3]! : s === 5 ? SLOTS[name][4]! : crdt;
  const changedAt = s === 1 ? 1.8 : s === 4 ? 1.8 : s === 5 ? 2.2 : 0;
  return (
    <>
      <Swimlane x={cx - 220} y={LANE_Y} w={440} h={LANE_H} title={`replica ${name}`} tone={tone} active={s === 1 || s === 4 || s === 5} />
      {naive && <Box key={`n-${name}-${s === 0 ? 0 : 1}`} x={cx} y={VY} w={220} h={64} label={`likes = ${plain}`} labelSize="md" mono tone={tone} fill="surface" delay={s === 1 ? changedAt : 0} glow={s === 1} glowTone={tone} from="scale" />}
      {crdt && before && (
        <>
          {s !== 3 && s !== 6 && <Slots vals={before} cx={cx} k={`o-${name}-${s}`} />}
          <Slots vals={crdt} cx={cx} k={`n-${name}-${s}`} delay={s === 3 || s === 6 ? 0 : changedAt} glow={s === 4 || s === 5} />
          <Label x={cellsX(cx) + CELL / 2} y={VY + 58} size="xs" tone="accent">
            A&apos;s slot
          </Label>
          <Label x={cellsX(cx) + CELL * 1.5 + 6} y={VY + 58} size="xs" tone="info">
            B&apos;s slot
          </Label>
          <Label key={`t-${name}-${s}`} x={cx} y={VY + 110} size="md" tone={s >= 5 ? 'success' : 'ink'} weight={650} delay={s === 3 || s === 6 ? 0 : changedAt + 0.3}>
            {`total = ${crdt[0] + crdt[1]}`}
          </Label>
        </>
      )}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const offline = s <= 1 || s === 3 || s === 4;
  const likes = (cx: number, n: number): Point[][] => Array.from({ length: n }, () => [[cx, LANE_Y + LANE_H + 60], [cx, VY + 34]] as Point[]);

  return (
    <>
      <SceneTitle sub="two replicas edit offline, then must agree">Conflict resolution and CRDTs</SceneTitle>

      <Replica cx={AX} name="A" tone="accent" s={s} />
      <Replica cx={BX} name="B" tone="info" s={s} />

      {/* the link between replicas: cut while offline, open when they merge */}
      <Arrow from={[AX + 225, VY]} to={[BX - 225, VY]} head="none" tone="danger" dashed show={offline} label="offline" labelSize="xs" labelOffset={-22} />
      <Arrow from={[AX + 225, VY]} to={[BX - 225, VY]} head="both" tone="success" show={!offline} label="merge" labelSize="xs" labelOffset={-22} delay={0.2} />

      {/* offline edits: likes arrive at each replica */}
      {(s === 1 || s === 4) && likes(AX, 2).map((p, i) => <Travel key={`la${s}${i}`} path={p} delay={0.3 + i * 0.5} duration={1} label="+1 like" absorb />)}
      {(s === 1 || s === 4) && likes(BX, 3).map((p, i) => <Travel key={`lb${s}${i}`} path={p} delay={0.3 + i * 0.4} duration={1} label="+1 like" absorb />)}

      {/* step 2: two naive merges, both wrong */}
      {[
        { x: 200, t: 'keep newest: 13', d: "A's 2 likes lost", tone: 'danger' as Tone },
        { x: 500, t: 'add them: 25', d: 'the first 10 counted twice', tone: 'danger' as Tone },
        { x: 800, t: 'correct: 15', d: '10 + 2 + 3', tone: 'success' as Tone },
      ].map((o, i) => (
        <Box key={o.t} x={o.x} y={600} w={280} h={76} label={o.t} sub={o.d} labelSize="sm" tone={o.tone} fill="soft" show={s === 2} delay={0.4 + i * 0.7} />
      ))}

      {/* step 3: the CRDT idea */}
      <Label x={500} y={560} size="sm" tone="ink" wrap={880} show={s === 3} delay={0.4}>
        one slot per replica; each replica increases only its own
      </Label>
      <Label x={500} y={600} size="xs" tone="faint" show={s === 3} delay={0.8}>
        illustrative split: the first 10 likes were 6 on A and 4 on B
      </Label>

      {/* step 4-5: the merge rule */}
      <Box x={500} y={600} w={520} h={70} label="merge = max of each slot" sub="max(8, 6) = 8 · max(4, 7) = 7" labelSize="md" tone="success" fill="soft" show={s === 5} delay={0.6} glow glowTone="success" />

      {/* step 6: properties and the menu of strategies */}
      {[
        { x: 200, t: 'last write wins', d: 'simple; loses an edit' },
        { x: 500, t: 'app merges', d: 'custom code per type' },
        { x: 800, t: 'CRDT', d: 'automatic, any order' },
      ].map((o, i) => (
        <Box key={o.t} x={o.x} y={560} w={280} h={70} label={o.t} sub={o.d} labelSize="sm" tone={i === 2 ? 'success' : 'ink'} fill="soft" show={s === 6} delay={0.3 + i * 0.4} />
      ))}
      <Label x={500} y={650} size="sm" tone="muted" wrap={900} show={s === 6} delay={1.6}>
        CRDTs exist for counters, sets, lists and text; they cannot enforce rules like stock ≥ 0
      </Label>

      <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 0}>
        both start at 10 likes; the network between them is cut
      </Label>
      <Label x={500} y={700} size="sm" tone="ink" wrap={900} show={s === 4}>
        same likes as before: A +2, B +3, each in its own slot
      </Label>
      <Label x={500} y={700} size="sm" tone="success" wrap={900} show={s === 5} delay={2.6}>
        both replicas: 15, whichever merges first, however often
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Merge without conflict',
  steps: [
    {
      caption: 'Two replicas of a like counter, A and B, both at 10. The network between them is cut, so each keeps accepting likes **offline**, without hearing from the other.',
      duration: 9000,
    },
    {
      caption: 'Replica A records 2 new likes and now says 12. Replica B records 3 and says 13. Both are right about what they saw.',
      duration: 8500,
    },
    {
      caption: 'They reconnect and must **merge**. **Last write wins** keeps 13 and silently drops A\'s 2 likes. Adding the two numbers gives 25, counting the first 10 twice. The right answer is 15, and a single number cannot tell us how to get there.',
      checkpoint: {
        prompt: 'Both started at 10. A counted 2 new likes, B counted 3. What is the right total, and does "keep the newest value" produce it?',
        options: ['13, and yes it does', '15, but keep-newest gives 13', '25, by adding both'],
        answer: 1,
        explanation: '10 + 2 + 3 = 15. Keep-newest picks one replica\'s number (13) and loses the other\'s 2 likes.',
      },
      duration: 13500,
    },
    {
      caption: 'A **CRDT** (conflict-free replicated data type) changes what is stored. This counter keeps **one slot per replica**, and each replica only ever increases its own slot. The total is the sum of the slots.',
      duration: 11500,
    },
    {
      caption: 'Offline again, the same likes: A adds 2 to its own slot (8, 4 = 12) and B adds 3 to its slot (6, 7 = 13). Neither touches the other\'s slot.',
      duration: 10000,
    },
    {
      caption: 'The merge rule: take the **maximum of each slot**. Both replicas get (8, 7), total 15, exactly right. Max does not care about order, and merging the same state twice changes nothing, so replicas can swap states in any order, as often as they like, and still **agree**.',
      duration: 14500,
    },
    {
      caption: 'Interview answer: conflicting writes can be resolved by last write wins (loses data), by custom merge code, or by CRDTs, data types whose merge is automatic and order-independent: counters, sets, collaborative text. They cannot enforce cross-replica rules such as "stock never below zero".',
      duration: 14000,
    },
  ],
  Scene,
});

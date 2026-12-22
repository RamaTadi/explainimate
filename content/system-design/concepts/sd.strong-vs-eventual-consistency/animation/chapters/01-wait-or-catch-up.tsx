'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   writer and reader ink · primary accent · replicas info
 *   the new value in flight warning · a stale read danger · a fresh read / converged success
 * Like counts and timings are illustrative.
 */

const LANES = { strong: 170, eventual: 450 } as const;
type L = keyof typeof LANES;
const LH = 250;
const X = { w: 140, p: 380, r1: 610, r2: 840 };
const ny = (l: L) => LANES[l] + 115;
const ry = (l: L) => LANES[l] + 205;

/** [value before this step's motion, value after, when it flips (s)] for one copy. */
type V = { v: string; to?: string; at?: number };
function vals(l: L, s: number): Record<'p' | 'r1' | 'r2', V> {
  const old = { v: '10' };
  const neu = { v: '11' };
  if (l === 'strong') {
    if (s === 0) return { p: old, r1: old, r2: old };
    if (s === 1) return { p: { v: '10', to: '11', at: 1 }, r1: { v: '10', to: '11', at: 1.9 }, r2: { v: '10', to: '11', at: 2.1 } };
    return { p: neu, r1: neu, r2: neu };
  }
  if (s <= 1) return { p: old, r1: old, r2: old };
  if (s === 2) return { p: { v: '10', to: '11', at: 1 }, r1: { v: '10', to: '11', at: 3.2 }, r2: old };
  if (s === 3) return { p: neu, r1: neu, r2: old };
  if (s === 4) return { p: neu, r1: neu, r2: { v: '10', to: '11', at: 1 } };
  return { p: neu, r1: neu, r2: neu };
}

function Copy({ l, k, s }: { l: L; k: 'p' | 'r1' | 'r2'; s: number }) {
  const v = vals(l, s)[k];
  const role: Tone = k === 'p' ? 'accent' : 'info';
  const name = k === 'p' ? 'primary' : k === 'r1' ? 'replica 1' : 'replica 2';
  const stale = l === 'eventual' && s === 3 && k === 'r2';
  const out = [
    <Box key={`${l}${k}-${v.v}`} x={X[k]} y={ny(l)} w={190} h={74} label={name} sub={`likes = ${v.v}`} labelSize="sm" tone={stale ? 'danger' : role} fill="surface" glow={stale} glowTone="danger" opacity={v.to ? 0 : 1} delay={v.to ? v.at : 0} />,
  ];
  if (v.to) out.push(
    <Box key={`${l}${k}-${v.to}`} x={X[k]} y={ny(l)} w={190} h={74} label={name} sub={`likes = ${v.to}`} labelSize="sm" tone={role} fill="surface" glow glowTone="warning" from="scale" delay={v.at} />,
  );
  return <>{out}</>;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const go = (l: L, a: keyof typeof X, b: keyof typeof X): Point[] => [[X[a] + 100, ny(l)], [X[b] - 100, ny(l)]];
  const back = (l: L, a: keyof typeof X, b: keyof typeof X): Point[] => [[X[a] - 100, ny(l) + 22], [X[b] + 75, ny(l) + 22]];

  return (
    <>
      <SceneTitle sub="what a read returns while copies catch up">Strong vs eventual</SceneTitle>

      {(['strong', 'eventual'] as const).map((l) => (
        <g key={l}>
          <Swimlane x={30} y={LANES[l]} w={940} h={LH} title={l === 'strong' ? 'strong: confirm after the copies have it' : 'eventual: confirm now, copies catch up'} tone={l === 'strong' ? 'success' : 'warning'} active={(l === 'strong' && s === 1) || (l === 'eventual' && s >= 2)} dim={(l === 'strong' && s >= 2) || (l === 'eventual' && s === 1)} show={lanes} />
          <Box x={X.w} y={ny(l)} w={130} h={60} label="writer" labelSize="sm" tone="ink" fill="surface" show={lanes} />
          {(['p', 'r1', 'r2'] as const).map((k) => (lanes ? <Copy key={k} l={l} k={k} s={s} /> : null))}
        </g>
      ))}

      {/* strong: write, copy, then confirm */}
      {s === 1 && <Travel key="sw" path={go('strong', 'w', 'p')} label="+1" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      {s === 1 && <Travel key="s1" path={go('strong', 'p', 'r1')} label="11" size="xs" tone="warning" absorb delay={1.1} duration={0.8} />}
      {s === 1 && <Travel key="s2" path={[[X.p + 60, ny('strong') + 37], [X.p + 60, ny('strong') + 60], [X.r2, ny('strong') + 60], [X.r2, ny('strong') + 40]]} label="11" size="xs" tone="warning" absorb delay={1.1} duration={1} />}
      {s === 1 && <Travel key="sok" path={back('strong', 'p', 'w')} label="ok" size="xs" tone="success" absorb delay={2.6} duration={0.8} />}
      <Label x={X.w} y={ry('strong')} size="xs" tone="success" show={s === 1} delay={3.3}>
        confirmed last
      </Label>

      {/* eventual: confirm first, copy later */}
      {s === 2 && <Travel key="ew" path={go('eventual', 'w', 'p')} label="+1" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      {s === 2 && <Travel key="eok" path={back('eventual', 'p', 'w')} label="ok" size="xs" tone="success" absorb delay={1.2} duration={0.8} />}
      {s === 2 && <Travel key="e1" path={go('eventual', 'p', 'r1')} label="11" size="xs" tone="warning" absorb delay={2.3} duration={0.9} />}
      <Label x={X.w} y={ry('eventual')} size="xs" tone="warning" show={s === 2} delay={1.9}>
        confirmed first
      </Label>

      {/* step 3: a reader hits the lagging copy */}
      <Box x={X.r2 - 220} y={ry('eventual')} w={120} h={44} label="reader" labelSize="sm" tone="ink" fill="surface" show={s === 3} />
      {s === 3 && <Travel key="rd" path={[[X.r2 - 158, ry('eventual')], [X.r2 - 20, ry('eventual')], [X.r2 - 20, ny('eventual') + 40]]} label="read" size="xs" tone="ink" absorb delay={0.3} duration={0.9} />}
      <Label x={X.r2 + 30} y={ry('eventual')} size="sm" tone="danger" show={s === 3} delay={1.3}>
        sees 10: stale
      </Label>
      {s === 4 && <Travel key="e2" path={[[X.p + 60, ny('eventual') + 37], [X.p + 60, ny('eventual') + 60], [X.r2, ny('eventual') + 60], [X.r2, ny('eventual') + 40]]} label="11" size="xs" tone="warning" absorb delay={0.1} duration={0.9} />}
      <Label x={X.r1} y={ry('eventual')} size="sm" tone="success" show={s === 4} delay={1.4}>
        all copies agree: converged
      </Label>

      <Table
        x={60}
        y={170}
        columns={['', 'strong', 'eventual']}
        colW={[300, 290, 290]}
        rowH={60}
        rows={[
          ['write speed', 'waits for copies', 'fast'],
          ['read right after', 'always new', 'maybe old'],
          ['copy unreachable', 'may refuse', 'keeps working'],
        ]}
        show={s === 5}
      />
      <Table
        x={60}
        y={470}
        columns={['eventual is fine for', 'needs strong']}
        colW={[440, 440]}
        rowH={52}
        rows={[
          ['likes, view counts', 'bank balance'],
          ['feeds, reviews', 'last seat or item in stock'],
        ]}
        highlightCols={{ 0: 'success', 1: 'danger' }}
        show={s === 5}
        delay={0.6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Strong: every read sees the latest confirmed write, because writes wait for the copies. Eventual: confirm now, copies catch up, reads can be briefly stale. Fine for likes, not for balances.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Wait, or catch up later',
  steps: [
    { caption: 'A post has 10 likes, stored on a **primary** database and two **replicas**, copies that answer reads. Someone likes it. Two ways to handle the write, one per lane.', duration: 10000 },
    { caption: '**Strong consistency.** The primary sends 11 to both replicas and confirms the write only after they have it. From then on, a read from any copy returns 11. The price: the writer waited.', duration: 11500 },
    { caption: '**Eventual consistency.** The primary confirms at once, then sends the new value to the replicas in the background. Replica 1 has it; replica 2 doesn\'t yet.', duration: 10000 },
    {
      caption: 'A reader asks replica 2 right after the write was confirmed. It still holds 10, so the reader sees an **old value**: a stale read.',
      duration: 9500,
      checkpoint: {
        prompt: 'With eventual consistency, the write of 11 is already confirmed, but replica 2 hasn\'t received it. A reader asks replica 2. What does it see?',
        options: ['11', '10, the old value', 'An error'],
        answer: 1,
        explanation: 'The write was confirmed before the copies had it, so a lagging replica answers with what it has: 10.',
      },
    },
    { caption: 'Moments later replica 2 catches up. Once writes stop, every copy ends up with the same value: that is the "eventual" promise.', duration: 9000 },
    { caption: 'The trade-off: strong costs write speed and may refuse writes when a copy is unreachable; eventual is fast and available but reads can be stale. Stale likes are harmless; a stale balance is not.', duration: 12000 },
    { caption: 'The interview answer: strong consistency means every read sees the latest confirmed write, because writes wait for the copies. Eventual confirms immediately and copies catch up, so reads can be briefly stale: fine for likes and feeds, not for balances or stock.', duration: 13000 },
  ],
  Scene,
});

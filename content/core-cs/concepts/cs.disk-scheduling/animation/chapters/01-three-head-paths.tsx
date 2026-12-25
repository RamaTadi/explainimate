'use client';
import { Arrow, BarChart, Box, Counter, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tracks and requests ink · the head accent
 *   FCFS path danger (wasteful) · SSTF path warning (may starve) · SCAN path success (fair)
 * Textbook queue; totals computed with a script: FCFS 640, SSTF 236, SCAN toward 0 = 236.
 */

const START = 53;
const QUEUE = [98, 183, 37, 122, 14, 124, 65, 67];
const ORDERS: Record<string, { seq: number[]; tone: Tone; total: number; name: string }> = {
  fcfs: { seq: QUEUE, tone: 'danger', total: 640, name: 'FCFS: arrival order' },
  sstf: { seq: [65, 67, 37, 14, 98, 122, 124, 183], tone: 'warning', total: 236, name: 'SSTF: nearest track next' },
  scan: { seq: [37, 14, 0, 65, 67, 98, 122, 124, 183], tone: 'success', total: 236, name: 'SCAN: sweep to the end, then back' },
};

const X0 = 90;
const X1 = 910;
const tx = (track: number) => X0 + ((X1 - X0) * track) / 199;
const AXIS_Y = 200;
const ROW0 = 250;
const DY = 42;

function Path({ k, show }: { k: string; show: boolean }) {
  const o = ORDERS[k]!;
  const pts = [START, ...o.seq];
  return (
    <>
      {pts.slice(1).map((t, i) => (
        <Arrow key={`${k}-${i}`} from={[tx(pts[i]!), ROW0 + i * DY]} to={[tx(t), ROW0 + (i + 1) * DY]} tone={o.tone} show={show} delay={0.3 + i * 0.45} trim={[4, 4]} />
      ))}
      {pts.slice(1).map((t, i) => (
        <Label key={`${k}-l${i}`} x={tx(t) + (t > pts[i]! ? 26 : -26)} y={ROW0 + (i + 1) * DY} size="xs" mono tone={o.tone} show={show} delay={0.6 + i * 0.45}>
          {String(t)}
        </Label>
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const algo = c.pick<string | null>({ 0: null, 1: 'fcfs', 2: null, 3: 'sstf', 5: 'scan', 6: null });
  const plot = s <= 5;
  const o = algo ? ORDERS[algo] : null;

  return (
    <>
      <SceneTitle sub="same requests, three orders">Disk scheduling</SceneTitle>

      {/* the track axis */}
      <Arrow from={[X0, AXIS_Y]} to={[X1, AXIS_Y]} tone="muted" head="none" show={plot} />
      <Label x={X0} y={AXIS_Y - 28} size="xs" tone="faint" show={plot}>0</Label>
      <Label x={X1} y={AXIS_Y - 28} size="xs" tone="faint" show={plot}>199</Label>
      <Label x={500} y={AXIS_Y - 50} size="xs" tone="faint" show={plot}>track number →</Label>
      {QUEUE.map((t) => (
        <Box key={`q${t}`} x={tx(t)} y={AXIS_Y} w={12} h={12} radius={6} tone="ink" fill="solid" show={plot} />
      ))}
      <Box x={tx(START)} y={ROW0} w={64} h={34} label="53" mono labelSize="sm" tone="accent" fill="soft" show={plot} glow={s === 0} />
      <Label x={tx(START) - 70} y={ROW0} size="xs" tone="accent" show={plot}>head</Label>

      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.6}>
        Queue in arrival order: 98, 183, 37, 122, 14, 124, 65, 67. Moving the head is the slow part.
      </Label>

      {/* one path per algorithm */}
      {(['fcfs', 'sstf', 'scan'] as const).map((k) => (
        <Path key={k} k={k} show={algo === k} />
      ))}
      <Label x={500} y={560} size="sm" tone="warning" wrap={820} show={s === 2} delay={0.4}>
        From 53: 65 is 12 away, 37 is 16 away. Who goes first?
      </Label>
      <Label x={470} y={630} size="sm" tone="warning" wrap={700} show={s === 4} delay={0.3}>
        183 waited until last. If requests keep arriving near the head, it waits forever: starvation.
      </Label>

      {/* running total */}
      {o && (
        <>
          <Label x={X0} y={690} size="sm" anchor="start" tone={o.tone} show={plot}>
            {o.name}
          </Label>
          <Counter x={880} y={690} value={o.total} size="lg" tone={o.tone} label="tracks moved" />
        </>
      )}

      {/* comparison */}
      <BarChart
        x={200}
        y={200}
        w={600}
        h={360}
        max={700}
        bars={[
          { label: 'FCFS', value: 640, tone: 'danger' },
          { label: 'SSTF', value: 236, tone: 'warning' },
          { label: 'SCAN', value: 236, tone: 'success' },
        ]}
        yLabel="total head movement (tracks)"
        show={s === 6}
      />
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 6} delay={1}>
        SSTF and SCAN tie here, but only SCAN guarantees no request starves.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        FCFS is fair but zigzags. SSTF picks the nearest track but can starve far requests. SCAN sweeps like an elevator, so every request is served within one pass.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three paths for one head',
  steps: [
    { caption: 'A hard disk reads data from circular **tracks**, here numbered 0 to 199, with one **head** on a moving arm. Moving the head, a **seek**, is the slow part. The head is at **53**, and eight requests are waiting.', duration: 12500 },
    { caption: '**FCFS** (first come, first served) takes requests in arrival order. Time runs downward: the head zigzags 53 → 98 → 183 → 37 → … for **640** tracks of movement. Fair, but wasteful.', duration: 12000 },
    { caption: '**SSTF** (shortest seek time first) always moves to the **nearest** pending track. From 53, where does it go first?', duration: 7500 },
    {
      caption: 'SSTF goes to 65 (12 away), then 67, then down to 37 and 14, then all the way up through 98, 122, 124 and 183. Only **236** tracks of movement.',
      duration: 11000,
      checkpoint: {
        prompt: 'The head is at 53. Pending: 98, 183, 37, 122, 14, 124, 65, 67. Which track does SSTF serve first?',
        options: ['98 (it arrived first)', '65', '37', '14'],
        answer: 1,
        explanation: '65 is 12 tracks away and 37 is 16 away, so 65 is nearest.',
      },
    },
    { caption: 'The catch: track 183 was served last. If new requests keep arriving near the head, a far request can be skipped again and again: **starvation**.', duration: 10000 },
    { caption: '**SCAN**, the **elevator algorithm**, sweeps one way serving everything it passes until the end of the disk, then reverses. Toward 0: 37, 14, the end at 0, then up to 183. Also **236** tracks here.', duration: 13000 },
    { caption: 'Side by side: FCFS 640, SSTF 236, SCAN 236. SCAN costs about the same here, but every request is served within one sweep there and back, so **nothing starves**.', duration: 11000 },
    { caption: 'The interview answer: disk scheduling orders requests to cut head movement. FCFS is fair but zigzags, SSTF is short but can starve, SCAN sweeps like an elevator. SSDs have no moving head, so this matters for hard disks.', duration: 12500 },
  ],
  Scene,
});

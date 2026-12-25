'use client';
import { Arrow, Box, CodeBlock, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   events (clicks) warning · open window info · closed window with its emitted count success
 *   watermark accent · latest event time seen muted · dropped event danger
 */

/** Event-time axis: 12:00 → x 100, 40 units per minute. */
const X = (min: number) => 100 + min * 40;
const hhmm = (min: number) => `12:${String(min).padStart(2, '0')}`;
const DELAY = 5;

const WIN = [0, 5, 10, 15];
const BAND = { y: 320, h: 180 };

/** Events in arrival order, with the step they arrive at and their slot (row) inside the window. */
const EVENTS = [
  { t: 1, at: 1, row: 0 },
  { t: 4, at: 1, row: 1 },
  { t: 7, at: 1, row: 0 },
  { t: 12, at: 1, row: 0 },
  { t: 8, at: 3, row: 1 },
  { t: 16, at: 4, row: 0 },
];
const ROW_Y = [295, 338];

/** Latest event time seen, per step. */
const MAX_SEEN: Record<number, number> = { 0: 0, 1: 12, 4: 16 };
/** Windows closed (by start minute), per step. */
const CLOSED: Record<number, number[]> = { 0: [], 2: [0], 4: [0, 5] };
const COUNT: Record<number, number> = { 0: 2, 5: 2 };

const CODE = `(clicks.withWatermark("event_time", "5 minutes")
       .groupBy(window("event_time", "5 minutes"))
       .count())`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const maxSeen = c.pick(MAX_SEEN);
  const wm = maxSeen - DELAY;
  const closed = c.pick(CLOSED);
  const axis = s <= 5;
  const lines = s >= 1 && s <= 5;

  return (
    <>
      <SceneTitle sub="when is a window finished if events can arrive late?">Watermarks</SceneTitle>

      {/* event-time windows */}
      {WIN.map((w) => {
        const done = closed.includes(w);
        return (
          <Box key={w} x={X(w + 2.5)} y={BAND.y} w={192} h={BAND.h} tone={done ? 'success' : 'info'} fill="soft" dashed={!done} glow={done && ((s === 2 && w === 0) || (s === 4 && w === 5))} glowTone="success" show={axis}>
            <Label y={-68} size="xs" tone="muted" mono>{`${hhmm(w)}–${hhmm(w + 5)}`}</Label>
            <Label y={66} size="sm" tone="success" show={done} delay={0.6}>{`emit count ${COUNT[w] ?? ''}`}</Label>
          </Box>
        );
      })}
      {[0, 5, 10, 15, 20].map((m) => (
        <Label key={m} x={X(m)} y={432} size="xs" tone="faint" mono anchor="middle" show={axis}>{hhmm(m)}</Label>
      ))}
      <Label x={500} y={462} size="xs" tone="faint" anchor="middle" show={axis}>event time: when the click happened</Label>

      {/* latest event time seen, and the watermark trailing it */}
      <Arrow from={[X(maxSeen), 220]} to={[X(maxSeen), 415]} head="none" tone="muted" dashed draw={false} show={lines} delay={s === 1 ? 2.4 : 0} />
      <Label x={X(maxSeen)} y={200} size="xs" tone="muted" anchor="middle" show={lines} delay={s === 1 ? 2.4 : 0}>{`latest seen ${hhmm(maxSeen)}`}</Label>
      <Arrow from={[X(wm), 220]} to={[X(wm), 415]} head="none" tone="accent" width="bold" draw={false} show={lines} delay={s === 1 ? 3 : 0} />
      <Label x={X(wm)} y={s === 5 ? 200 : 178} size="xs" tone="accent" anchor="middle" show={lines} delay={s === 1 ? 3 : 0}>{`watermark ${hhmm(wm)}`}</Label>

      {/* clicks: placed at their event time */}
      {EVENTS.map((e) => (
        <Box key={e.t} x={X(e.t)} y={ROW_Y[e.row]!} w={64} h={32} mono labelSize="xs" label={hhmm(e.t)} tone="warning" fill="surface" glow={s === 3 && e.t === 8} glowTone="success" show={s >= e.at && axis} delay={s === e.at ? (e.at === 1 ? 0.4 + EVENTS.indexOf(e) * 0.5 : 1) : 0} />
      ))}
      {s === 3 && <Travel key="late8" path={[[X(8), 160], [X(8), ROW_Y[1]!]]} label="12:08" size="xs" tone="warning" absorb duration={1} />}
      {s === 4 && <Travel key="e16" path={[[X(16), 160], [X(16), ROW_Y[0]!]]} label="12:16" size="xs" tone="warning" absorb duration={1} />}

      {/* the late 12:03 click: its window has closed */}
      {s === 5 && <Travel key="late3" path={[[X(3), 140], [X(3), 190]]} label="12:03" size="xs" tone="danger" absorb duration={1} />}
      <Box x={X(3)} y={190} w={150} h={36} mono labelSize="xs" label="12:03 dropped" tone="danger" fill="soft" dashed show={s === 5} delay={1.1} />

      <Box x={500} y={540} w={720} h={60} tone="accent" fill="soft" show={s >= 1 && s <= 2} delay={s === 1 ? 3.4 : 0}>
        <Label size="sm" mono>watermark = latest event time - 5 min</Label>
      </Box>
      <Label x={500} y={540} size="sm" tone="success" wrap={820} anchor="middle" show={s === 3} delay={1.2}>
        12:08 is newer than the watermark 12:07: its window is still open, so it counts
      </Label>
      <Label x={500} y={540} size="sm" tone="success" wrap={820} anchor="middle" show={s === 4} delay={1.2}>
        12:16 moves the watermark to 12:11, past 12:10: that window is final
      </Label>
      <Label x={500} y={540} size="sm" tone="danger" wrap={820} anchor="middle" show={s === 5} delay={1.4}>
        12:03 is older than the watermark: its window already emitted and was freed
      </Label>

      {/* the delay is a dial */}
      <Label x={110} y={200} size="sm" tone="muted" anchor="start" show={s === 6}>delay 1 minute</Label>
      <Meter x={110} y={260} w={360} value={0.9} tone="success" label="speed of results" valueLabel="fast" show={s === 6} delay={0.2} />
      <Meter x={110} y={340} w={360} value={0.15} tone="success" label="memory held" valueLabel="little" show={s === 6} delay={0.4} />
      <Meter x={110} y={420} w={360} value={0.7} tone="danger" label="late events dropped" valueLabel="many" show={s === 6} delay={0.6} />
      <Label x={540} y={200} size="sm" tone="muted" anchor="start" show={s === 6} delay={0.8}>delay 1 hour</Label>
      <Meter x={540} y={260} w={360} value={0.15} tone="danger" label="speed of results" valueLabel="slow" show={s === 6} delay={1} />
      <Meter x={540} y={340} w={360} value={0.85} tone="danger" label="memory held" valueLabel="a lot" show={s === 6} delay={1.2} />
      <Meter x={540} y={420} w={360} value={0.05} tone="success" label="late events dropped" valueLabel="few" show={s === 6} delay={1.4} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} anchor="middle" show={s === 6} delay={1.8}>
        measure how late real events arrive; cover almost all of them
      </Label>

      <CodeBlock x={40} y={170} w={920} lineH={40} code={CODE} highlight={[1]} show={s === 7} />
      <Box x={500} y={400} w={880} h={110} tone="accent" fill="soft" show={s === 7} delay={0.5}>
        <Label y={-18} size="sm">a window is final once the watermark passes its end</Label>
        <Label y={20} size="sm" tone="muted">late but newer than the watermark: counted. Older: dropped</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The watermark line',
  steps: [
    { caption: 'A job counts clicks in 5-minute windows by **event time**, the time each click happened. Clicks can reach the job late and out of order, so when is a window finished?', duration: 8500 },
    {
      caption: 'Four clicks arrive. The job tracks the **latest event time** it has seen, 12:12, and draws the **watermark** a chosen delay behind it, here 5 minutes: 12:07. The watermark says "nothing older than this is still coming".',
      duration: 12000,
    },
    { caption: 'The 12:00–12:05 window ends before the watermark, so it is declared finished: its count of 2 is emitted and its memory freed. The other windows stay open.', duration: 9000 },
    {
      caption: 'Now a late click from 12:08 arrives, after the 12:12 one. It is newer than the watermark, so its 12:05–12:10 window is still open and the click is counted.',
      duration: 10000,
      checkpoint: {
        prompt: 'The watermark is 12:07. A click from 12:08 arrives late, after a 12:12 click. Is it counted?',
        options: ['Yes: its window has not closed yet', 'No: it arrived out of order, so it is dropped'],
        answer: 0,
        explanation: 'Arriving late is fine as long as the event is newer than the watermark. Its window 12:05–12:10 ends after 12:07, so it is still open.',
      },
    },
    { caption: 'A click from 12:16 arrives. The latest time seen jumps to 12:16 and the watermark follows to 12:11, past the end of 12:05–12:10. That window is final: count 2 is emitted.', duration: 10000 },
    { caption: 'Then a very late click from 12:03 shows up. It is older than the watermark: its window already emitted its result and was freed. The click is **dropped**, or sent to a separate late-data output if the engine has one.', duration: 11000 },
    { caption: 'The delay is a dial. A short delay gives fast results and little memory but drops many late events. A long delay drops almost nothing, but every result waits and many open windows sit in memory.', duration: 11000 },
    { caption: 'In Spark it is one line. The interview answer: the watermark is the latest event time minus an allowed delay. A window is final when the watermark passes its end; later events still newer than it are counted, older ones are dropped.', duration: 11000 },
  ],
  Scene,
});

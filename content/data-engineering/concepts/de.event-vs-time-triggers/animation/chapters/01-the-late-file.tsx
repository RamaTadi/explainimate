'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the clock / time axis muted · the input file info (late: warning)
 *   a run that works success · a run that breaks danger
 *   sensor waiting warning · event notification accent
 */

const X0 = 100;
const HR = 160;
/** x position of a clock time given in hours (2.5 = 02:30); the axis runs 01:00 to 06:00. */
const tx = (h: number) => X0 + (h - 1) * HR;
const RUN_W = 170;
/** centre of a run box whose left edge sits at clock time h */
const startAt = (h: number, w = RUN_W) => tx(h) + w / 2;
const AXIS_Y = 600;
const FILE_Y = 250;
const RUN_Y = 410;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const axis = s <= 5;
  const late = s >= 2 && s <= 4;
  const never = s === 5;
  const fileX = late ? tx(2 + 40 / 60) : tx(1.5);
  const pokes = [5, 15, 25, 35];

  return (
    <>
      <SceneTitle sub="start on the clock, or when the input lands">What starts the run?</SceneTitle>

      {/* time axis 00:00 to 06:00 */}
      <Arrow from={[X0 - 20, AXIS_Y]} to={[tx(6) + 40, AXIS_Y]} tone="muted" draw={false} show={axis} />
      {[1, 2, 3, 4, 5, 6].map((h) => (
        <Label key={h} x={tx(h)} y={AXIS_Y + 30} size="xs" tone="muted" mono show={axis}>
          {`0${h}:00`}
        </Label>
      ))}
      {[1, 2, 3, 4, 5, 6].map((h) => (
        <Arrow key={`t${h}`} from={[tx(h), AXIS_Y - 8]} to={[tx(h), AXIS_Y + 8]} head="none" tone="muted" draw={false} show={axis} />
      ))}

      {/* the input file */}
      <Box x={fileX} y={FILE_Y} w={190} h={60} label="sales_18.csv" sub={late ? 'late tonight' : 'usually ~01:30'} labelSize="sm" mono tone={late ? 'warning' : 'info'} fill="soft" dashed={never} opacity={never ? 0.35 : 1} show={axis} />
      <Label x={fileX} y={AXIS_Y} size="sm" tone={late ? 'warning' : 'info'} show={axis && !never}>●</Label>
      <Label x={fileX} y={AXIS_Y - 26} size="xs" tone={late ? 'warning' : 'info'} show={axis && !never}>file lands</Label>
      <Label x={fileX} y={FILE_Y - 56} size="xs" tone="muted" show={s === 0} delay={0.6}>a partner drops one file per day</Label>
      <Label x={tx(1.5)} y={FILE_Y - 56} size="xs" tone="danger" show={never}>tonight it never arrives</Label>

      {/* step 1-2: time-based run at 02:00 */}
      <Box x={startAt(2)} y={RUN_Y} w={RUN_W} h={60} label="run @ 02:00" sub={s === 2 ? 'no file!' : 'loads the file'} labelSize="sm" tone={s === 2 ? 'danger' : 'success'} fill="soft" glow={s === 2} glowTone="danger" show={s === 1 || s === 2} delay={s === 1 ? 0.4 : 0} />
      <Label x={startAt(2)} y={RUN_Y - 60} size="xs" tone="muted" mono show={s === 1 || s === 2}>{'schedule="0 2 * * *"'}</Label>
      {s === 1 && <Travel key="ok" path={[[tx(1.5), FILE_Y + 34], [tx(1.5), RUN_Y], [tx(2), RUN_Y]]} label="file" size="xs" tone="info" absorb delay={1.2} duration={1} />}
      <Label x={tx(2)} y={AXIS_Y} size="sm" tone={s === 2 ? 'danger' : 'success'} show={s === 1 || s === 2}>●</Label>
      <Label x={500} y={690} size="sm" tone="danger" wrap={900} show={s === 2} delay={0.8}>
        it fails, or loads an empty day and reports success
      </Label>

      {/* step 3: sensor waits, checking every 10 min */}
      <Box x={(tx(2) + tx(2 + 40 / 60)) / 2} y={RUN_Y} w={tx(2 + 40 / 60) - tx(2)} h={60} tone="warning" fill="soft" dashed show={s === 3} />
      <Label x={tx(2)} y={RUN_Y - 60} size="xs" tone="warning" anchor="start" show={s === 3}>sensor: is it there yet?</Label>
      {pokes.map((m, i) => (
        <Label key={`p${m}`} x={tx(2 + m / 60)} y={RUN_Y} size="xs" tone="warning" weight={700} show={s === 3} delay={0.4 + i * 0.5}>
          ?
        </Label>
      ))}
      <Box x={tx(2 + 40 / 60) + 80} y={RUN_Y} w={130} h={60} label="✓ load" labelSize="sm" tone="success" fill="soft" glow={s === 3} glowTone="success" show={s === 3} delay={3} />
      <Box x={tx(6) - 40} y={RUN_Y} w={130} h={60} label="timeout" sub="fail + alert" labelSize="xs" tone="muted" dashed show={s === 3} delay={3.6} />

      {/* step 4: event-based */}
      {s === 4 && <Travel key="evt" path={[[fileX, FILE_Y + 34], [fileX, RUN_Y - 34], [fileX + 20, RUN_Y - 34]]} label="file landed" size="xs" tone="accent" absorb delay={0.5} duration={1.2} />}
      <Box x={startAt(2 + 40 / 60, 200)} y={RUN_Y} w={200} h={60} label="run @ 02:40" sub="started by the event" labelSize="sm" tone="success" fill="soft" glow={s === 4} glowTone="success" show={s === 4} delay={1.7} />
      <Label x={500} y={690} size="sm" tone="accent" wrap={900} show={s === 4} delay={2.3}>
        no clock, no polling: the run starts the moment the file lands
      </Label>

      {/* step 5: the blind spot */}
      <Box x={startAt(2, 190)} y={RUN_Y} w={190} h={60} label="no event" sub="no run, no failure" labelSize="sm" tone="faint" dashed show={never} delay={0.4} />
      <Box x={tx(6) - 80} y={RUN_Y} w={220} h={60} label="06:00 deadline" sub="no fresh data → alert" labelSize="xs" tone="danger" fill="soft" glow={never} glowTone="danger" show={never} delay={1.6} />
      <Label x={500} y={690} size="sm" tone="muted" wrap={900} show={never} delay={2.2}>
        silence is not success: add a deadline check
      </Label>

      <Box x={500} y={410} w={880} h={230} tone="accent" fill="soft" show={s === 6}>
        <Label y={-72} size="sm">time trigger: runs at a fixed time</Label>
        <Label y={-38} size="sm" tone="muted">simple, but can run before the input exists</Label>
        <Label y={4} size="sm">event trigger: runs when the input lands</Label>
        <Label y={38} size="sm" tone="muted">never early, but missing input means no run</Label>
        <Label y={80} size="sm" tone="accent">sensor in between · deadline alert for events</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The late file',
  steps: [
    { caption: 'A partner drops one file per day, `sales_18.csv`, into storage. It usually lands around 01:30. Something has to tell the pipeline when to start: that is the **trigger**.', duration: 9000 },
    { caption: 'A **time-based** trigger starts the run at a fixed clock time. The **cron** text `0 2 * * *` means minute 0 of hour 2, every day. On a normal night the file is already there and the load works.', duration: 11000 },
    {
      caption: 'Tonight the file lands at 02:40. The 02:00 run starts anyway, finds nothing, and either fails or, worse, loads an empty day and reports success.',
      duration: 11000,
      checkpoint: {
        prompt: 'Tonight the file lands at 02:40. What does the run scheduled for 02:00 do?',
        options: ['It waits until the file appears', 'It starts at 02:00 without the file, so it fails or loads nothing', 'It moves itself to 02:40'],
        answer: 1,
        explanation: 'A clock trigger only knows the time, not whether the input is ready. It starts at 02:00 regardless.',
      },
    },
    { caption: 'A middle ground: keep the clock, but make the first task a **sensor**, a task that checks every 10 minutes whether the file exists. At 02:40 the check succeeds and the load starts. A timeout fails the run and alerts if the file never comes.', duration: 13000 },
    { caption: 'An **event-based** trigger flips it around. The storage service sends a **notification**, a small message saying "this file was just written", and that message starts the run at 02:40. No guessing, no waiting.', duration: 11500 },
    { caption: 'The blind spot: if the file never arrives, no event fires. No run starts, so nothing fails and nobody is told. Event-driven pipelines need a **deadline check**: no fresh data by 06:00 means an alert.', duration: 12000 },
    { caption: 'The interview answer: a time trigger is simple but can run before its input exists; an event trigger runs when the input lands but stays silent if it never does. Use a sensor in between, and a deadline alert with events.', duration: 11000 },
  ],
  Scene,
});

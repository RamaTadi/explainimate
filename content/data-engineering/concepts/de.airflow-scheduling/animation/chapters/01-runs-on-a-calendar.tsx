'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   calendar days ink · the data interval a run covers info · a DAG run accent
 *   "now" (when the DAG is switched on) warning · skipped runs faint · upstream dataset success
 */

const DAYS = [15, 16, 17, 18, 19, 20];
const COLW = 140;
const LEFT = 80;
const cx = (i: number) => LEFT + i * COLW + COLW / 2;
const edge = (i: number) => LEFT + i * COLW;
const DAY_Y = 420;
const RUN_Y = 530;
/** 19 Dec 09:00 */
const NOW_X = edge(4) + (9 / 24) * COLW;

const CODE = `with DAG("daily_sales", schedule="@daily",
         start_date=datetime(2026, 12, 15),
         catchup=True):
    BashOperator(task_id="load",
                 bash_command="load.py {{ ds }}")`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cal = s <= 4;
  const catchupOn = s === 3;
  const catchupOff = s === 4;

  return (
    <>
      <SceneTitle sub="which data a run is for, and when it runs">Scheduling in Airflow</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={34} code={catchupOff ? CODE.replace('catchup=True', 'catchup=False') : CODE} highlight={c.pick({ 0: [1, 2], 2: [5], 3: [3], 5: [] })} show={cal} />

      {/* the calendar */}
      {DAYS.map((d, i) => (
        <Box key={d} x={cx(i)} y={DAY_Y} w={COLW - 8} h={56} label={`${d} Dec`} labelSize="sm" tone={s >= 1 && s <= 2 && d === 18 ? 'info' : 'ink'} fill={s >= 1 && s <= 2 && d === 18 ? 'soft' : 'surface'} show={cal} delay={s === 0 ? 0.3 + i * 0.1 : 0} />
      ))}
      <Label x={LEFT} y={DAY_Y - 48} size="xs" tone="faint" anchor="start" show={cal}>each box is one day, 00:00 to 24:00</Label>

      {/* step 1-2: one run, its interval and its real start */}
      <Box x={cx(3)} y={RUN_Y} w={COLW - 8} h={50} label="run 18 Dec" labelSize="xs" tone="accent" fill="soft" glow={s === 1} show={s >= 1 && s <= 2} delay={s === 1 ? 0.6 : 0} />
      <Arrow from={[edge(4), DAY_Y - 36]} to={[edge(4), RUN_Y + 34]} head="none" tone="accent" dashed width="bold" draw={false} show={s >= 1 && s <= 2} delay={s === 1 ? 1.2 : 0} />
      <Label x={cx(3)} y={DAY_Y - 48} size="xs" tone="info" show={s >= 1 && s <= 2} delay={s === 1 ? 0.3 : 0}>data interval</Label>
      <Label x={edge(4) + 20} y={RUN_Y + 10} size="sm" tone="accent" anchor="start" show={s >= 1 && s <= 2} delay={s === 1 ? 1.6 : 0}>starts 19 Dec 00:00</Label>
      <Label x={500} y={640} size="sm" tone="info" wrap={920} show={s === 1} delay={2}>
        logical date 18 Dec: the data it covers, not when it ran
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" mono show={s === 2} delay={0.4}>{'{{ ds }}  →  load.py 2026-12-18'}</Label>
      <Label x={500} y={690} size="sm" tone="success" wrap={880} show={s === 2} delay={1}>
        rerun it in January: it still loads 18 Dec
      </Label>

      {/* step 3-4: switched on at 19 Dec 09:00 */}
      <Arrow from={[NOW_X, DAY_Y - 40]} to={[NOW_X, RUN_Y + 40]} head="none" tone="warning" width="bold" draw={false} show={catchupOn || catchupOff} />
      <Label x={NOW_X + 10} y={RUN_Y + 60} size="xs" tone="warning" anchor="start" show={catchupOn || catchupOff}>switched on 19 Dec 09:00</Label>
      {[0, 1, 2, 3].map((i) => {
        const skipped = catchupOff && i < 3;
        return (
          <Box key={`c${i}`} x={cx(i)} y={RUN_Y} w={COLW - 8} h={50} label={skipped ? 'skipped' : `run ${DAYS[i]} Dec`} labelSize="xs" tone={skipped ? 'faint' : 'accent'} fill={skipped ? 'none' : 'soft'} dashed={skipped} show={catchupOn || catchupOff} delay={catchupOn ? 0.6 + i * 0.5 : 0} />
        );
      })}
      <Label x={500} y={650} size="sm" tone="accent" wrap={920} show={catchupOn} delay={2.8}>
        catchup=True: a run per missed day, oldest first (a backfill)
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={880} show={catchupOff} delay={0.6}>
        catchup=False: only the latest finished day runs
      </Label>

      {/* step 5: event (dataset) trigger */}
      <Box x={180} y={330} w={260} h={90} label="DAG ingest_orders" sub="finishes at any time" labelSize="sm" tone="ink" fill="soft" show={s === 5} />
      <Box x={500} y={330} w={240} h={90} label="orders data" sub="dataset" labelSize="sm" tone="success" fill="soft" glow={s === 5} glowTone="success" show={s === 5} delay={0.3} />
      <Box x={820} y={330} w={260} h={90} label="DAG daily_sales" sub="schedule=[orders]" labelSize="sm" tone="accent" fill="soft" show={s === 5} delay={0.6} />
      {s === 5 && <Travel key="upd" path={[[310, 330], [380, 330]]} label="updates" size="xs" tone="success" absorb delay={0.9} duration={0.8} />}
      {s === 5 && <Travel key="trig" path={[[620, 330], [690, 330]]} label="triggers" size="xs" tone="accent" absorb delay={1.9} duration={0.8} />}
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 5} delay={2.6}>
        no clock to guess: it runs when its input is actually updated
      </Label>

      <Box x={500} y={420} w={880} h={200} tone="accent" fill="soft" show={s === 6}>
        <Label y={-60} size="sm">logical date: the data interval a run covers</Label>
        <Label y={-24} size="sm" tone="muted">the 18 Dec run starts once 18 Dec is over</Label>
        <Label y={18} size="sm">catchup: a run for every missed interval</Label>
        <Label y={54} size="sm" tone="muted">since start_date, so make runs idempotent</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Runs on a calendar',
  steps: [
    { caption: 'A DAG declares a **schedule**, here `@daily`, and a **start_date**, 15 December. Below is the calendar; each box is one day of data.', duration: 8500 },
    {
      caption: 'Each run is labelled with a **logical date**: the period of data it is for, its **data interval**. The run for 18 Dec covers 18 Dec and starts once that day is over, at 00:00 on 19 Dec, when all its data is in.',
      duration: 13000,
      checkpoint: {
        prompt: 'A daily DAG has a run labelled 18 December. When does it start?',
        options: ['At 00:00 on 18 Dec', 'At 00:00 on 19 Dec, once 18 Dec is over', 'Whenever 18 Dec is closest to now'],
        answer: 1,
        explanation: 'The label names the data interval. A day\'s data is only complete when the day ends, so the run starts at the end of its interval.',
      },
      notes: 'This is classic interval-based scheduling. Some setups default to a timetable where the logical date equals the trigger time; the data-interval idea holds whenever the schedule is interval-based.',
    },
    { caption: 'The template `{{ ds }}` is filled with the logical date, `2026-12-18`. Rerun that run next month and it still loads 18 December, never "today".', duration: 9500 },
    { caption: 'The DAG is switched on at 09:00 on 19 Dec, but its start_date is 15 Dec: days 15 to 18 never ran. With **catchup** on, the scheduler creates all four runs at once, oldest first. That is a **backfill**.', duration: 12000 },
    { caption: 'With `catchup=False` only the most recent finished day, 18 Dec, gets a run. Set catchup explicitly: an unexpected catchup can launch hundreds of runs.', duration: 9500 },
    { caption: 'A DAG can also be triggered by data instead of a clock. With `schedule=[orders]` it runs whenever an upstream task reports it updated that **dataset**.', duration: 10000 },
    { caption: 'The interview answer: the logical date names the data interval a run covers, not when it ran; it starts once that interval ends. Catchup creates runs for every missed interval since start_date, so runs must be idempotent.', duration: 11000 },
  ],
  Scene,
});

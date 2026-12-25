'use client';
import { Box, Label, NetNode, Pipeline, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type PipelineStage, type StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   cron lane muted · orchestrator lane accent · task running accent / done success / failed danger
 *   wrong-but-silent output warning · alert danger
 */

const NAMES = ['extract', 'transform', 'load'];
const TIMES = ['01:00', '02:00', '03:00'];
const CRON = ['0 1 * * *', '0 2 * * *', '0 3 * * *'];
const XS = [290, 520, 750];
const CR = { y: 140, h: 250, row: 290 };
const OR = { y: 410, h: 290, row: 545 };

/** Orchestrator statuses per step. */
const ORCH: Record<number, StageStatus[]> = {
  3: ['idle', 'idle', 'idle'],
  4: ['done', 'done', 'done'],
  5: ['failed', 'skipped', 'skipped'],
};
const ORCH_SUB: Record<number, (string | undefined)[]> = {
  3: ['', 'waits', 'waits'],
  4: ['ok on retry', 'ran 01:31', 'ran 02:05'],
  5: ['failed', 'not run', 'not run'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const broken = s >= 2 && s <= 5;
  const os = c.pick(ORCH);
  const osub = c.pick(ORCH_SUB);
  const stages: PipelineStage[] = NAMES.map((n, i) => ({ id: n, label: n, col: i, status: os[i], sub: osub[i] || undefined }));

  return (
    <>
      <SceneTitle sub="three nightly scripts that depend on each other">Why orchestrate?</SceneTitle>

      <Swimlane x={40} y={CR.y} w={920} h={CR.h} title="cron" sub="start each at a clock time" tone="muted" active={s >= 1 && s <= 2} dim={s >= 3} show={lanes} />
      <Swimlane x={40} y={OR.y} w={920} h={OR.h} title="orchestrator" sub="start each when its inputs are ready" tone="accent" active={s >= 3} dim={s >= 1 && s <= 2} show={lanes} delay={0.15} />

      {/* cron: three independent timers */}
      {NAMES.map((n, i) => {
        const tone = !broken ? 'ink' : i === 0 ? 'danger' : 'warning';
        const sub = !broken ? (s >= 1 ? CRON[i] : TIMES[i]) : ['failed 01:20', 'ran on old file', 'stale numbers'][i];
        return <Box key={n} x={XS[i]!} y={CR.row} w={190} h={76} label={n} sub={sub} labelSize="sm" mono={false} tone={tone} fill="soft" show={lanes} delay={s === 2 ? i * 0.9 : 0} />;
      })}
      <Label x={XS[1]! - 115} y={CR.row} size="xs" tone="faint" show={lanes && s >= 1}>?</Label>
      <Label x={XS[2]! - 115} y={CR.row} size="xs" tone="faint" show={lanes && s >= 1}>?</Label>
      <Label x={500} y={CR.y + 222} size="sm" tone="muted" wrap={900} show={lanes && s === 1} delay={0.6}>
        cron only guesses that each step finishes within an hour
      </Label>
      <Label x={500} y={CR.y + 222} size="sm" tone="danger" wrap={900} show={lanes && broken} delay={s === 2 ? 2.4 : 0}>
        no retry, no alert: the dashboard shows yesterday
      </Label>

      {/* orchestrator: declared dependencies */}
      <Pipeline stages={stages} edges={[['extract', 'transform'], ['transform', 'load']]} x={XS[0]! - 95} y={OR.row} colGap={230} w={190} h={76} show={lanes && s >= 3} />
      {s === 4 && <Travel key="retry" path={[[XS[0]! - 40, OR.row + 40], [XS[0]! - 40, OR.row + 90], [XS[0]! + 40, OR.row + 90], [XS[0]! + 40, OR.row + 40]]} label="retry" size="xs" tone="accent" absorb duration={1.4} />}
      <Label x={500} y={OR.y + 255} size="sm" tone="success" wrap={900} show={s === 4} delay={1.6}>
        source back after 5 minutes: the retry heals the night
      </Label>
      <NetNode kind="user" x={890} y={OR.row - 10} size={70} label="on-call" tone="danger" glow={s === 5} show={s === 5} delay={1.2} />
      {s === 5 && <Travel key="alert" path={[[XS[0]!, OR.row + 40], [XS[0]!, OR.row + 95], [890, OR.row + 95], [890, OR.row + 26]]} label="alert" size="xs" tone="danger" absorb delay={0.4} duration={1.2} />}
      <Label x={500} y={OR.y + 255} size="sm" tone="muted" wrap={900} show={s === 5} delay={1.8}>
        3 retries used up: downstream held back, a person told
      </Label>

      {/* summary */}
      <Table
        x={70}
        y={190}
        columns={['', 'cron', 'orchestrator']}
        colW={[300, 230, 330]}
        rowH={60}
        rows={[
          ['run order', 'clock guess', 'after inputs succeed'],
          ['failed step', 'silent', 'retry, then alert'],
          ['downstream', 'runs anyway', 'held back'],
          ['history, reruns', 'none', 'every run recorded'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={570} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        cron is still fine for one independent script
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Cron vs an orchestrator',
  steps: [
    { caption: 'A nightly pipeline has three scripts: `extract`, `transform`, `load`. Each needs the previous one to have finished.', duration: 7500 },
    { caption: 'The simple way is **cron**, the standard Unix scheduler: it starts a command at a clock time. Here: 01:00, 02:00, 03:00. Cron has no idea the three are related.', duration: 9500 },
    {
      caption: 'One night the source is down and `extract` fails at 01:20. At 02:00 cron starts `transform` anyway, on yesterday\'s file, and at 03:00 `load` publishes stale numbers. Nobody is told.',
      duration: 12000,
      checkpoint: {
        prompt: '`extract` fails at 01:20. What does cron do at 02:00?',
        options: ['Waits for extract to be fixed', 'Starts transform anyway', 'Retries extract first'],
        answer: 1,
        explanation: 'Cron only knows clock times. It has no idea transform depends on extract, so it starts it on schedule.',
      },
    },
    { caption: 'An **orchestrator** runs the same scripts as **tasks** with declared **dependencies**: transform starts only after extract succeeds, load only after transform.', duration: 9000 },
    { caption: 'Same bad night: `extract` fails, and the orchestrator **retries** it after 5 minutes. The source is back, so it succeeds, and transform and load follow straight after.', duration: 10000 },
    { caption: 'If the source stays down, the retries run out. `transform` and `load` are held back instead of running on bad data, and an **alert** goes to the person on call.', duration: 10000 },
    { caption: 'The interview answer: orchestration runs dependent tasks in order, retries failures, alerts people and records every run. Cron only fires commands at times, so failures are silent and later steps run on bad data.', duration: 10500 },
  ],
  Scene,
});

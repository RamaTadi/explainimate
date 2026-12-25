'use client';
import { Box, CodeBlock, Label, Meter, Pipeline, SceneTitle, Table, Travel, defineChapter, useLessonClock, type PipelineStage, type StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   step running accent · step finished success · step failed danger · step waiting muted
 *   checkpoint record info · wasted work danger
 */

const NAMES = ['extract', 'clean', 'join', 'aggregate', 'load'];
const PX = 40;
const PY = 210;
const COL = 190;
const W = 160;
const stageX = (i: number) => PX + i * COL + W / 2;

/** Status of each of the five steps, per animation step. */
const STATUS: Record<number, StageStatus[]> = {
  0: ['running', 'idle', 'idle', 'idle', 'idle'],
  1: ['done', 'done', 'running', 'idle', 'idle'],
  2: ['done', 'done', 'failed', 'idle', 'idle'],
  3: ['running', 'idle', 'idle', 'idle', 'idle'],
  4: ['done', 'done', 'running', 'idle', 'idle'],
  5: ['done', 'done', 'done', 'running', 'idle'],
  6: ['done', 'done', 'done', 'done', 'done'],
};

const CODE = `done = read_checkpoint()        # {"extract", "clean"}
for step in STEPS:
    if step in done:
        continue                # finished last time: skip
    run(step)                   # write this step's output
    save_checkpoint(step)       # only after the write`;
const CODE_LINES: Record<number, number[]> = { 4: [1, 3, 4], 5: [5, 6], 6: [] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = STATUS[Math.min(s, 6)]!;
  const stages: PipelineStage[] = NAMES.map((n, i) => ({
    id: n,
    label: n,
    col: i,
    status: st[i],
    sub: s === 4 && i < 2 ? 'skipped' : s === 2 && i === 2 ? 'crashed' : undefined,
  }));
  const saved = s === 3 ? [] : s >= 5 ? [['extract', 'done'], ['clean', 'done'], ['join', 'done']] : s >= 1 ? [['extract', 'done'], ['clean', 'done']] : [];

  return (
    <>
      <SceneTitle sub="resume at the failed step, not at step 1">Checkpoints</SceneTitle>

      <Pipeline stages={stages} edges={NAMES.slice(1).map((n, i) => [NAMES[i]!, n] as const)} x={PX} y={PY} colGap={COL} w={W} h={72} show={s <= 6} />

      {/* the checkpoint record */}
      <Table
        x={60}
        y={320}
        label={s === 3 ? 'no checkpoint kept' : 'checkpoint (saved state)'}
        columns={['step', 'status']}
        colW={[190, 140]}
        rowH={40}
        rows={saved}
        rowKeys={saved.map((r) => r[0]!)}
        highlightRows={Object.fromEntries(saved.map((_, i) => [i, 'info']))}
        show={s >= 1 && s <= 6}
        delay={s === 1 ? 0.8 : 0}
        stagger={0.3}
      />
      {s === 1 && [0, 1].map((i) => <Travel key={`save${i}`} path={[[stageX(i), PY + 40], [stageX(i), 300], [230, 320]]} label="saved" tone="info" absorb delay={i * 0.4} />)}
      {s === 4 && <Travel key="read" path={[[230, 340], [stageX(2), 300], [stageX(2), PY + 40]]} label="read" tone="info" absorb />}
      {s === 5 && <Travel key="save-join" path={[[stageX(2), PY + 40], [stageX(2), 300], [230, 330]]} label="saved" tone="info" absorb delay={0.8} />}

      <Label x={500} y={340} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        each step: read input from storage, write output to storage
      </Label>

      {/* step 2: half-written output */}
      <Box x={600} y={380} w={260} h={70} label="half-written output" labelSize="sm" tone="danger" fill="soft" dashed show={s === 2} delay={0.5} />

      {/* step 3: no checkpoint means redoing finished work */}
      <Meter x={460} y={380} w={460} h={22} value={0.4} tone="danger" label="work redone" valueLabel="2 of 5 steps" duration={1.6} show={s === 3} delay={0.4} />
      <Label x={690} y={450} size="sm" tone="danger" wrap={460} show={s === 3} delay={1.2}>
        a late crash costs the whole run again
      </Label>

      {/* the resume loop */}
      <CodeBlock x={40} y={500} w={920} lineH={36} code={CODE} highlight={c.pick(CODE_LINES)} focus={s <= 5} show={s >= 4 && s <= 6} />
      <Label x={690} y={400} size="sm" tone="muted" wrap={480} show={s === 5} delay={0.3}>
        the rerun of join overwrites its half-written output
      </Label>

      {/* summary */}
      <Box x={690} y={395} w={480} h={86} label="write output, then mark done" sub="every step overwrites, so reruns are safe" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={0.4} />
    </>
  );
}

export default defineChapter({
  title: 'Resume from the checkpoint',
  steps: [
    { caption: 'A nightly job runs five steps in order. Each step reads the previous step\'s output from storage and writes its own output back to storage.', duration: 8000 },
    { caption: 'Each time a step finishes, the job saves a line to a **checkpoint**: a small record, kept somewhere that survives a crash, of which steps are done.', duration: 9000 },
    { caption: 'Halfway through `join`, the machine dies. `join` may have left half-written output behind.', duration: 7000 },
    { caption: 'Without a checkpoint, the restarted job knows nothing and begins at `extract` again, redoing two steps that had already finished.', duration: 8500 },
    {
      caption: 'With a checkpoint, the restarted job reads it first. `extract` and `clean` are listed as done, so the loop skips them and starts at `join`.',
      duration: 10000,
      checkpoint: {
        prompt: 'The restarted job reads the checkpoint: extract and clean are done. Where does it start?',
        options: ['At extract, to be safe', 'At join, the step that failed', 'At load, the last step'],
        answer: 1,
        explanation: 'Finished steps are skipped. The step that crashed never got marked done, so it runs again.',
      },
    },
    { caption: 'Two rules make this correct. The checkpoint is saved **only after** a step\'s output is fully written. And each step **overwrites** its output, so rerunning `join` replaces its half-written files: the step is **idempotent**.', duration: 12000 },
    { caption: 'The interview answer: keep a durable record of finished steps; on restart, skip them and resume at the failed one. Write first, then mark done, and make every step safe to rerun.', duration: 9500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (one tone per task state):
 *   not started muted · up_for_retry warning · failed danger
 *   upstream_failed faint (dashed) · success success
 *   the trigger rule that changes the outcome accent · failure callback message info
 */

const CODE = `extract = PythonOperator(
    task_id="extract", python_callable=pull_api,
    retries=2, retry_delay=timedelta(minutes=5),
    on_failure_callback=notify_team)
cleanup = BashOperator(
    task_id="cleanup", bash_command="rm -r /tmp/sales",
    trigger_rule="all_done")
extract >> transform >> load >> cleanup`;

type State = 'none' | 'up_for_retry' | 'failed' | 'upstream_failed' | 'success';
const TONE: Record<State, Tone> = { none: 'muted', up_for_retry: 'warning', failed: 'danger', upstream_failed: 'faint', success: 'success' };
const TASKS = ['extract', 'transform', 'load', 'cleanup'] as const;
const TX = [140, 380, 620, 860];
const TY = 440;
const TW = 170;

function stateOf(task: (typeof TASKS)[number], s: number): State {
  if (task === 'extract') return s === 1 ? 'up_for_retry' : s >= 2 ? 'failed' : 'none';
  if (task === 'cleanup') return s >= 4 ? 'success' : 'none';
  return s >= 3 ? 'upstream_failed' : 'none';
}

const TRIES = [
  { x: 110, label: 'try 1 ✗', tone: 'danger' as Tone, at: 1 },
  { x: 270, label: 'wait 5 min', tone: 'warning' as Tone, at: 1 },
  { x: 430, label: 'try 2 ✗', tone: 'danger' as Tone, at: 2 },
  { x: 590, label: 'wait 5 min', tone: 'warning' as Tone, at: 2 },
  { x: 750, label: 'try 3 ✗', tone: 'danger' as Tone, at: 2 },
];

const RULES = [
  ['all_success', 'all upstream succeeded (default)'],
  ['all_done', 'all upstream finished, any state'],
  ['one_failed', 'at least one upstream failed'],
  ['none_failed', 'none failed; skipped is fine'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dag = s <= 4;

  return (
    <>
      <SceneTitle sub="how hard a task tries, and what runs after it fails">When a task fails</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={26} size="xs" code={CODE} highlight={c.pick({ 0: [8], 1: [3], 2: [3, 4], 3: [8], 4: [7], 5: [] })} show={dag} />

      {/* the DAG */}
      {TASKS.map((t, i) => {
        const st = stateOf(t, s);
        return (
          <Box key={t} x={TX[i]} y={TY} w={TW} h={80} label={t} sub={st === 'none' ? 'not started' : st} labelSize="sm" tone={TONE[st]} fill={st === 'none' || st === 'upstream_failed' ? 'surface' : 'soft'} dashed={st === 'upstream_failed'} glow={(t === 'extract' && s === 2) || (t === 'cleanup' && s === 4)} glowTone={t === 'cleanup' ? 'success' : 'danger'} show={dag} delay={s === 3 && st === 'upstream_failed' ? 0.4 + i * 0.4 : s === 4 && t === 'cleanup' ? 0.6 : 0} />
        );
      })}
      {[0, 1, 2].map((i) => (
        <Arrow key={`e${i}`} from={[TX[i]! + TW / 2, TY]} to={[TX[i + 1]! - TW / 2, TY]} trim={[4, 6]} tone={i === 2 && s === 4 ? 'accent' : 'faint'} draw={false} show={dag} />
      ))}
      <Label x={TX[3]} y={TY + 62} size="xs" tone="accent" mono show={s >= 0 && dag}>all_done</Label>
      <Label x={(TX[1]! + TX[2]!) / 2} y={TY + 62} size="xs" tone="muted" mono show={dag}>all_success (default)</Label>

      {/* retries timeline */}
      {TRIES.map((t, i) => (
        <Box key={`t${i}`} x={t.x} y={590} w={140} h={46} label={t.label} labelSize="xs" tone={t.tone} fill="soft" dashed={t.label.startsWith('wait')} show={s >= t.at && s <= 2} delay={s === t.at ? 0.4 + (i - (t.at === 1 ? 0 : 2)) * 0.6 : 0} />
      ))}
      <Label x={40} y={545} size="xs" tone="muted" anchor="start" show={s >= 1 && s <= 2}>retries=2 → up to 3 tries</Label>
      <Box x={500} y={680} w={520} h={50} label="notify_team: extract failed" labelSize="sm" tone="info" fill="soft" show={s === 2} delay={2.4} />

      <Label x={500} y={600} size="sm" tone="muted" wrap={900} show={s === 3} delay={1.4}>
        never transform data that never arrived
      </Label>
      <Label x={500} y={600} size="sm" tone="accent" wrap={900} show={s === 4} delay={1}>
        all_done: starts once every upstream task has finished
      </Label>
      <Label x={500} y={650} size="sm" tone="success" wrap={900} show={s === 4} delay={1.6}>
        the temp files are removed even on a bad night
      </Label>

      {/* step 5: the rules */}
      <Table x={70} y={190} columns={['trigger_rule', 'the task starts when…']} colW={[220, 640]} rowH={64} rows={RULES} highlightRows={{ 1: 'accent' }} show={s === 5} stagger={0.3} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s === 5} delay={1.6}>
        all_done for cleanup · one_failed for an alert task · none_failed after a branch
      </Label>

      <Box x={500} y={420} w={880} h={230} tone="accent" fill="soft" show={s === 6}>
        <Label y={-72} size="sm">retries: try again after a delay, then fail</Label>
        <Label y={-38} size="sm" tone="muted">transient errors only; tasks must be idempotent</Label>
        <Label y={4} size="sm">trigger rule: when a task may start</Label>
        <Label y={38} size="sm" tone="muted">default all_success: a failure stops what follows</Label>
        <Label y={80} size="sm" tone="accent">all_done for cleanup · one_failed for alerts</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'When a task fails',
  steps: [
    { caption: 'A four-task DAG: `extract` calls a flaky API, then `transform`, `load` and `cleanup`, which deletes temporary files. The code sets **retries** on extract and a **trigger rule** on cleanup.', duration: 10000 },
    { caption: 'The API times out. Because `retries=2`, extract is not failed yet: it goes into the state **up_for_retry** and waits `retry_delay`, 5 minutes, before trying again.', duration: 10500 },
    { caption: 'Try 2 fails, try 3 fails. Two retries means three tries in all, so now extract is marked **failed**, and `on_failure_callback` sends the team a message.', duration: 11000 },
    {
      caption: 'Every task starts by its **trigger rule**, a condition on its **upstream** tasks (the ones before it). The default, `all_success`, needs every upstream to succeed, so transform and load are marked **upstream_failed** and never run.',
      duration: 13000,
      checkpoint: {
        prompt: 'extract has failed. transform uses the default trigger rule, all_success. What happens to transform?',
        options: ['It runs anyway on whatever data exists', 'It is marked upstream_failed and does not run', 'It retries extract itself'],
        answer: 1,
        explanation: 'all_success means "start only if every upstream task succeeded". One failed, so transform never starts, and the same reason reaches load.',
      },
    },
    { caption: 'cleanup has `trigger_rule="all_done"`: start once every upstream task has **finished**, in any state. load finished as upstream_failed, so cleanup runs and the temporary files are still removed.', duration: 12000 },
    { caption: 'The rules you will meet most. `all_success` is the default; `all_done` suits cleanup; `one_failed` suits an alerting task; `none_failed` is for joining after a branch, where one path is skipped on purpose.', duration: 12000 },
    { caption: 'The interview answer: retries rerun a failed task after a delay, for transient errors only, so tasks must be idempotent. Trigger rules decide whether a task starts given its upstream states: all_success by default, all_done for cleanup, one_failed for alerts.', duration: 12000 },
  ],
  Scene,
});

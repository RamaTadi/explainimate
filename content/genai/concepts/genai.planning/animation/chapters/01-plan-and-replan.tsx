'use client';
import { Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the plan (task list) ink · the step running now accent · done success
 *   failed danger · added or changed by the re-plan info · results coming back warning
 * Table names are illustrative.
 */

type Status = 'todo' | 'now' | 'done' | 'fail' | 'new';
interface Item {
  id: string;
  text: (s: number) => string;
  status: (s: number) => Status;
  row: (s: number) => number;
  from: number;
  doneDelay?: number;
}
const ITEMS: Item[] = [
  { id: 'list', text: () => 'list the tables', status: (s) => (s >= 4 ? 'done' : 'new'), row: () => 0, from: 3, doneDelay: 0.4 },
  {
    id: 'query',
    text: (s) => (s >= 3 ? 'query last week’s sales from “orders_daily”' : 'query last week’s sales from “sales”'),
    status: (s) => (s === 2 ? 'fail' : s === 3 ? 'new' : s >= 4 ? 'done' : 'todo'),
    row: (s) => (s >= 3 ? 1 : 0),
    from: 1,
    doneDelay: 1.2,
  },
  { id: 'total', text: () => 'total them by region', status: (s) => (s >= 4 ? 'done' : 'todo'), row: (s) => (s >= 3 ? 2 : 1), from: 1, doneDelay: 2 },
  { id: 'draft', text: () => 'draft the email', status: (s) => (s >= 5 ? 'done' : 'todo'), row: (s) => (s >= 3 ? 3 : 2), from: 1, doneDelay: 0.4 },
  { id: 'send', text: () => 'send it to the manager', status: (s) => (s >= 5 ? 'done' : 'todo'), row: (s) => (s >= 3 ? 4 : 3), from: 1, doneDelay: 1.4 },
];
const TONE: Record<Status, Tone> = { todo: 'ink', now: 'accent', done: 'success', fail: 'danger', new: 'info' };
const MARK: Record<Status, string> = { todo: '○', now: '▶', done: '✓', fail: '✗', new: '+' };
const RY = (r: number) => 292 + r * 72;

const RESULTS: Record<number, { text: string; tone: Tone }[]> = {
  2: [{ text: 'error: no table named “sales”', tone: 'danger' }],
  3: [{ text: 're-plan: keep the goal, rewrite the remaining steps', tone: 'info' }],
  4: [
    { text: 'tables: orders_daily, users', tone: 'warning' },
    { text: 'last week’s rows', tone: 'warning' },
    { text: 'totals for each region', tone: 'warning' },
  ],
  5: [
    { text: 'email drafted', tone: 'warning' },
    { text: 'sent, after approval', tone: 'warning' },
  ],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const res = RESULTS[s];
  const off = s === 5 ? 3 : 0;

  return (
    <>
      <SceneTitle sub="break the goal into steps; re-plan on failure">Planning</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={180} w={900} h={60} tone="ink" fill="soft" />
        <Label x={500} y={180} size="sm">
          goal: “Email my manager last week’s sales by region.”
        </Label>

        {/* 0: no plan */}
        <Place show={s === 0}>
          <Label x={500} y={330} size="sm" tone="muted" wrap={820} delay={0.4}>
            a step-by-step agent decides only the next move each time
          </Label>
          <Box x={500} y={470} w={760} h={110} tone="danger" fill="surface" delay={1} />
          <Label x={500} y={470} size="sm" wrap={700} delay={1}>
            on long tasks it can wander, repeat work, or forget a part, like never sending the email
          </Label>
        </Place>

        {/* the plan */}
        <Label x={60} y={235} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 6}>
          the plan
        </Label>
        {ITEMS.map((it) => {
          const st = it.status(s);
          const tone = TONE[st];
          const d = s === 4 || s === 5 ? (it.doneDelay ?? 0) : 0;
          return (
            <Place key={it.id} y={RY(it.row(s))} show={s >= it.from && s <= 6} delay={s === 1 ? 0.3 + it.row(s) * 0.35 : s === 3 && it.id === 'list' ? 0.8 : 0}>
              <Box x={350} y={0} w={600} h={56} tone={tone} fill={st === 'todo' ? 'surface' : 'soft'} delay={d} glow={s === 2 && st === 'fail'} glowTone="danger" />
              <Label x={75} y={0} size="sm" weight={650} tone={tone} delay={d}>
                {MARK[st]}
              </Label>
              <Label x={100} y={0} anchor="start" size="sm" delay={d}>
                {it.text(s)}
              </Label>
            </Place>
          );
        })}

        {/* results come back on the right */}
        {res && (
          <Place key={`res${s}`}>
            {res.map((r, i) => (
              <Place key={r.text} delay={s === 4 || s === 5 ? (s === 4 ? [0.4, 1.2, 2][i]! : [0.4, 1.4][i]!) : 0.6}>
                <Travel path={[[660, RY(i + off)], [700, RY(i + off)]]} tone={r.tone} w={20} h={20} duration={0.4} absorb />
                <Label x={830} y={RY(i + off)} size="sm" tone={r.tone} wrap={300}>
                  {r.text}
                </Label>
              </Place>
            ))}
          </Place>
        )}

        {/* 6: the trade-off */}
        <Place show={s === 6}>
          <Box x={830} y={360} w={300} h={170} tone="success" fill="surface" />
          <Label x={830} y={360} size="sm" wrap={260}>
            keeps long tasks on track; a person can review the plan
          </Label>
          <Box x={830} y={570} w={300} h={170} tone="danger" fill="surface" delay={0.6} />
          <Label x={830} y={570} size="sm" wrap={260} delay={0.6}>
            a plan is a guess made before any results: it goes stale
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={365} anchor="start" size="sm" weight={650}>
          Planning
        </Label>
        <Label x={90} y={420} anchor="start" size="sm" tone="ink">
          decompose the goal into small ordered steps
        </Label>
        <Label x={90} y={470} anchor="start" size="sm" tone="success">
          execute and tick off; progress stays visible
        </Label>
        <Label x={90} y={520} anchor="start" size="sm" tone="info">
          failure or surprise → re-plan the remaining steps
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Plan, execute, re-plan',
  steps: [
    { caption: 'A goal with several parts. An agent that only decides its next move each time can wander on a long task, or forget a part, like never actually sending the email.', duration: 10000 },
    { caption: 'So the agent **plans** first: it breaks the goal into an ordered list of small steps. This is **task decomposition**. Each step is small enough for one or two tool calls.', duration: 10500 },
    { caption: 'It starts step 1: query the “sales” table. The tool returns an error: **there is no table called “sales”**.', duration: 9000 },
    {
      caption: 'The agent **re-plans**. It keeps the goal, adds a step to list the tables, and changes the query to use the right one. The rest of the plan stays.',
      checkpoint: {
        prompt: 'Step 1 failed: there is no table called “sales”. What should a good agent do?',
        options: ['Continue with step 2 anyway', 'Give up and report failure', 'Re-plan the remaining steps using the error'],
        answer: 2,
        explanation: 'The error is new information. Pushing on would total nothing; giving up wastes a fixable task. Re-planning rewrites only what is left.',
      },
      duration: 11000,
    },
    { caption: 'Now the new plan runs. List the tables: `orders_daily` is the one. Query it. Total by region. Each step is **ticked off** as its result comes back.', duration: 11000 },
    { caption: 'Draft the email, then send it, after a person approves, since sending is visible to others. Every step is done, so the goal is met.', duration: 9500 },
    { caption: 'Why plan? A written plan keeps long tasks on track, shows progress, and lets a person **review it** before risky steps run. The cost: a plan is a guess made before any results, so it **goes stale**. Re-plan after every failure or surprise.', duration: 13000 },
    { caption: 'Interview answer: the agent decomposes the goal into an ordered plan, executes and ticks off each step, and when a step fails or reveals something new, it re-plans the remaining steps instead of pushing on or giving up.', duration: 11500 },
  ],
  Scene,
});

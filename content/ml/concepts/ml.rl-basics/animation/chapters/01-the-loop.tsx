'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Sweep, Table, Travel, along, defineChapter, ink, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   agent accent · environment (grid) ink · state info · action warning
 *   positive reward success · negative reward danger · learned policy accent arrows
 * Grid: 4 columns × 3 rows, wall at (1,1), pit at (3,1), goal at (3,0). Rewards: −1 per step,
 * +10 on reaching the goal, −10 on falling into the pit (illustrative game).
 */

const COLS = 4;
const ROWS = 3;
const CELL = 110;
const GX = 70;
const GY = 200;
const cx = (col: number) => GX + col * CELL + CELL / 2;
const cy = (row: number) => GY + row * CELL + CELL / 2;
const at = ([c0, r0]: readonly [number, number]): Point => [cx(c0), cy(r0)];
const WALL: [number, number] = [1, 1];
const PIT: [number, number] = [3, 1];
const GOAL: [number, number] = [3, 0];
const START: [number, number] = [0, 2];
const same = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1];

const STEP_R = -1;
const GOAL_R = 10;
const PIT_R = -10;
const EP1: [number, number][] = [START, [1, 2], [2, 2], [3, 2], PIT];
const EPN: [number, number][] = [START, [1, 2], [2, 2], [2, 1], [2, 0], GOAL];
const reward = (cell: readonly [number, number]) => (same(cell, GOAL) ? GOAL_R : same(cell, PIT) ? PIT_R : STEP_R);
const ret = (ep: [number, number][]) => ep.slice(1).reduce((s, cell) => s + reward(cell), 0);
// learned policy: an arrow in each ordinary square (shortest safe route to the goal)
const POLICY: Record<string, [number, number]> = { '0,0': [1, 0], '1,0': [1, 0], '2,0': [1, 0], '0,1': [0, -1], '2,1': [0, -1], '0,2': [1, 0], '1,2': [1, 0], '2,2': [0, -1], '3,2': [-1, 0] };

const AG: [number, number] = [740, 230];
const EN: [number, number] = [740, 560];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const table = s === 6;
  const ep = s === 3 ? EP1 : s >= 4 ? EPN : null;
  const pts = ep ? ep.map(at) : [at(START)];

  return (
    <>
      <SceneTitle sub="act, get a reward, learn from it">Reinforcement learning</SceneTitle>

      <Dim when={table || final} to={final ? 0.08 : 0.12}>
        {/* the grid (environment) */}
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const cell: [number, number] = [i % COLS, Math.floor(i / COLS)];
          const wall = same(cell, WALL);
          const pit = same(cell, PIT);
          const goal = same(cell, GOAL);
          return (
            <Box
              key={i}
              x={cx(cell[0])}
              y={cy(cell[1])}
              w={CELL - 6}
              h={CELL - 6}
              radius={6}
              fill={wall ? 'solid' : pit || goal ? 'soft' : 'surface'}
              tone={wall ? 'faint' : pit ? 'danger' : goal ? 'success' : 'ink'}
              label={pit ? 'pit' : goal ? 'goal' : undefined}
              sub={s >= 2 && (pit || goal) ? (pit ? String(PIT_R) : `+${GOAL_R}`) : undefined}
              labelSize="sm"
              strokeWidth="hair"
            />
          );
        })}
        <Label x={GX + (COLS * CELL) / 2} y={GY + ROWS * CELL + 35} size="sm" tone="muted" show>
          {s >= 2 ? 'every move: −1' : 'environment: a 4 × 3 grid'}
        </Label>

        {/* learned policy arrows */}
        {Object.entries(POLICY).map(([k, [dx, dy]]) => {
          const [c0, r0] = k.split(',').map(Number) as [number, number];
          return <Arrow key={k} from={[cx(c0) - dx * 26, cy(r0) - dy * 26]} to={[cx(c0) + dx * 30, cy(r0) + dy * 30]} tone="accent" width="bold" show={s === 5} delay={0.1 * (c0 + r0)} />;
        })}

        {/* the agent */}
        <Sweep values={ep ? ep.map((_, i) => i) : [0]} duration={ep ? (ep.length - 1) * 0.8 : 0.1} delay={0.4} ease="inOut" show={s <= 4}>
          {(v) => {
            const [x, y] = along(pts, v);
            return (
              <Place x={x} y={y} from="none">
                <circle r={26} style={{ fill: ink('accent') }} />
              </Place>
            );
          }}
        </Sweep>
        <Label x={cx(START[0])} y={cy(START[1]) + 44} size="xs" tone="accent" show={s <= 1}>
          agent
        </Label>
        <Box x={GX + (COLS * CELL) / 2} y={160} w={460} h={54} fill="soft" tone={s === 3 ? 'danger' : 'success'} label={s === 3 ? `episode 1: return ${ret(EP1)}` : `after many episodes: return ${ret(EPN)}`} labelSize="sm" mono show={c.during(3, 4)} delay={(ep ? ep.length - 1 : 0) * 0.8 + 0.5} />

        {/* the loop */}
        <Box x={AG[0]} y={AG[1]} w={220} h={90} fill="soft" tone="accent" label="agent" labelSize="md" sub="chooses an action" show={s >= 1} />
        <Box x={EN[0]} y={EN[1]} w={220} h={90} fill="soft" tone="ink" label="environment" labelSize="md" sub="the grid game" show={s >= 1} />
        <Arrow from={[AG[0] - 70, AG[1] + 45]} to={[EN[0] - 70, EN[1] - 45]} tone="warning" show={s >= 1} bend={0.2} />
        <Arrow from={[EN[0] + 70, EN[1] - 45]} to={[AG[0] + 70, AG[1] + 45]} tone="info" show={s >= 1} bend={0.2} />
        <Label x={AG[0] - 150} y={395} anchor="end" size="sm" tone="warning" show={s >= 1}>
          action
        </Label>
        <Label x={AG[0] + 150} y={395} anchor="start" size="sm" tone="info" show={s >= 1}>
          {'state,\nreward'}
        </Label>
        {(s === 1 || s === 2) && <Travel key={`a${s}`} path={[[AG[0] - 70, AG[1] + 45], [EN[0] - 70, EN[1] - 45]]} label="right" tone="warning" duration={1} delay={0.4} absorb />}
        {(s === 1 || s === 2) && <Travel key={`r${s}`} path={[[EN[0] + 70, EN[1] - 45], [AG[0] + 70, AG[1] + 45]]} label={s === 2 ? '−1' : 'new square'} tone={s === 2 ? 'danger' : 'info'} duration={1} delay={1.6} absorb glow={s === 2} />}
      </Dim>

      <Table
        columns={['', 'supervised', 'reinforcement']}
        rows={[
          ['feedback', 'correct label', 'a reward, no answer'],
          ['timing', 'immediate', 'often delayed'],
          ['data', 'fixed dataset', 'made by its actions'],
        ]}
        x={70}
        y={250}
        colW={[200, 300, 360]}
        rowH={70}
        highlightCols={{ 2: 'accent' }}
        show={table}
      />

      <Box x={500} y={420} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={370} size="md" wrap={780} show={final}>
        State → action → reward, repeated
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        The agent learns a policy that maximises total reward, with no correct-answer labels.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Act, get a reward, learn',
  steps: [
    { caption: 'A robot, the **agent**, sits in a small grid game, the **environment**: one wall, a goal square and a pit. Nobody tells it which way to go. **Reinforcement learning** is learning this by trial and error.', duration: 10000 },
    { caption: 'The loop: the agent observes the **state**, which square it is on, and picks an **action**: up, down, left or right. The environment replies with the new state.', duration: 9500 },
    { caption: 'With every reply comes a **reward**, a number saying how good that step was: −1 per move so shorter routes win, +10 at the goal, −10 in the pit.', duration: 9000 },
    { caption: 'Episode 1: the agent wanders right and steps into the pit. The total reward of an **episode**, its **return**, is −1 −1 −1 −10 = **−13**.', duration: 10000 },
    {
      caption: 'After many episodes, the agent takes a 5-move route around the pit to the goal: return −4 + 10 = **6**. It learned which earlier moves led to good and bad endings.',
      checkpoint: {
        prompt: 'In episode 1, nobody told the agent which move was the mistake. What can it learn from?',
        options: ['A label with the correct move for every square', 'The rewards and returns of many episodes', 'Nothing until a human corrects it'],
        answer: 1,
        explanation: 'RL has no correct-answer labels. Over many episodes, moves that tend to lead to higher returns become more likely, and moves that lead to the pit less likely.',
      },
      duration: 10500,
    },
    { caption: 'What it learns is a **policy**: a rule giving the action to take in each state, drawn here as an arrow in every square. Even from the square next to the pit, it now steps away first.', duration: 10000 },
    { caption: 'Compared with supervised learning: no correct label, only a reward; the reward is often **delayed** to the end; and the agent’s own actions decide which data it sees.', duration: 10000 },
    { caption: 'Interview answer: an agent observes a state, takes an action, and receives a reward and the next state. It learns a policy that maximises total reward, without labels, from delayed feedback it creates itself.', duration: 10000 },
  ],
  Scene,
});

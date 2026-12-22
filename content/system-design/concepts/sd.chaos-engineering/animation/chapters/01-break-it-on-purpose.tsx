'use client';
import { Arrow, Box, Label, LineChart, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   servers ink · the steady state / hypothesis success · the chaos tool accent
 *   the abort line and failures danger · measured success rate info
 * All numbers are illustrative.
 */

const LB: [number, number] = [220, 240];
const SERVERS = [100, 220, 340];
const SV_Y = 420;
const TOOL: [number, number] = [220, 610];

// success rate (%) over minutes
const STEADY: [number, number][] = [[0, 99.8], [1, 99.8], [2, 99.7], [3, 99.8], [4, 99.8]];
const RUN1: [number, number][] = [...STEADY, [4.6, 96], [5.2, 92], [5.7, 95], [6.4, 99.7], [7.5, 99.8]];
const RUN2: [number, number][] = [...STEADY, [4.5, 99.6], [5, 99.7], [5.6, 99.8], [7.5, 99.8]];

// chart geometry (kept in sync with LineChart props)
const CX = 480;
const CY = 190;
const CW = 440;
const CH = 330;
const yOf = (v: number) => CY + CH - ((v - 90) / 10) * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lab = s <= 4;
  const run1 = s === 3;
  const run2 = s === 4;
  const killed = run1 || run2;
  const series = run1 ? RUN1 : run2 ? RUN2 : STEADY;

  return (
    <>
      <SceneTitle sub="does failover really work? find out on purpose">Chaos engineering</SceneTitle>

      {/* the system */}
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={80} label="load balancer" show={lab} />
      {SERVERS.map((x, i) => (
        <g key={x}>
          <Arrow from={[LB[0], LB[1] + 40]} to={[x, SV_Y - 40]} tone="faint" width="hair" dashed={killed && i === 1} show={lab} />
          <NetNode kind="server" x={x} y={SV_Y} size={80} label={`server ${i + 1}`} sub={killed && i === 1 ? 'killed' : run1 && i !== 1 ? 'overloaded' : undefined} tone={killed && i === 1 ? 'danger' : run1 ? 'warning' : 'ink'} show={lab} delay={killed && i === 1 ? 0.6 : 0} />
        </g>
      ))}
      <Box x={TOOL[0]} y={TOOL[1]} w={300} h={64} label="chaos tool" sub={s >= 2 ? 'abort if < 99%' : 'not running'} labelSize="sm" tone="accent" fill="soft" show={lab && s >= 1} glow={killed} />
      {killed && <Travel key={`kill${s}`} path={[[TOOL[0], TOOL[1] - 32], [SERVERS[1]!, SV_Y + 60]]} label="kill" tone="accent" duration={0.6} absorb />}

      {/* the steady-state chart */}
      <LineChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        xDomain={[0, 8]}
        yDomain={[90, 100]}
        yLabel="checkouts that succeed (%)"
        xLabel="minutes"
        series={[{ id: `rate${s >= 4 ? 2 : s >= 3 ? 1 : 0}`, points: series, tone: 'info' }]}
        show={lab && s >= 1}
      />
      <Arrow from={[CX, yOf(99.5)]} to={[CX + CW, yOf(99.5)]} head="none" dashed tone="success" show={lab && s >= 1} />
      <Label x={CX} y={CY + CH + 62} size="sm" tone="success" anchor="start" show={lab && s >= 1}>
        - - hypothesis: stays ≥ 99.5%
      </Label>
      <Arrow from={[CX, yOf(99)]} to={[CX + CW, yOf(99)]} head="none" dashed tone="danger" show={lab && s >= 2} />
      <Label x={CX} y={CY + CH + 96} size="sm" tone="danger" anchor="start" show={lab && s >= 2}>
        - - abort line: 99%
      </Label>
      <Label x={700} y={680} size="sm" tone="danger" weight={650} wrap={460} show={run1} delay={1.2}>
        92%: retries swamp 2 full servers → abort
      </Label>
      <Label x={700} y={680} size="sm" tone="success" weight={650} wrap={460} show={run2} delay={1.2}>
        after the fix: small dip, hypothesis holds
      </Label>

      {/* the recipe */}
      <Table
        x={40}
        y={170}
        columns={['step', 'example']}
        colW={[330, 590]}
        rowH={62}
        rows={[
          ['1 steady state', '% of checkouts that succeed'],
          ['2 hypothesis', 'one server dies → stays ≥ 99.5%'],
          ['3 blast radius', 'one server, small traffic share'],
          ['4 abort switch', 'below 99%: stop and restore'],
          ['5 inject, compare', 'fails? fix it and run again'],
        ]}
        highlightRows={{ 1: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={590} size="sm" tone="ink" wrap={880} show={s >= 6}>
        game day: the team rehearses a big failure together, checking alerts, runbooks and roles
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Break it on purpose',
  steps: [
    { caption: 'A checkout service runs on three servers behind a load balancer, so losing one should not matter. But has anyone checked? **Chaos engineering** breaks things on purpose, as a controlled experiment, to find out.', duration: 11000 },
    { caption: 'First the **steady state**: a number that shows health *for users*, here the share of checkouts that succeed. Then a **hypothesis** that could turn out false: "if one server dies, it stays at or above 99.5%".', duration: 12000 },
    { caption: 'Limit the **blast radius**, how much can be hurt: one server, a small share of traffic. And set an **abort condition**: below 99%, stop at once and restore.', duration: 10000 },
    {
      caption: 'Run 1: the tool kills server 2. Clients retry, and the retries pile onto two servers that had no spare room. Success falls to 92%, past the abort line, so the experiment stops. A real weakness, found cheaply.',
      duration: 13000,
      checkpoint: {
        prompt: 'You kill one of three servers. Success drops well below your 99.5% hypothesis. What does that mean?',
        options: ['The experiment was a waste', 'You found a weakness: abort, fix it, run again', 'Keep it running to see how low it goes'],
        answer: 1,
        explanation: 'A failed hypothesis is the useful outcome: a weakness found on your terms. The abort condition limits the harm, then you fix and rerun.',
      },
    },
    { caption: 'The team adds spare capacity and caps retries, then runs the same experiment again. A small dip, back to normal within a minute: the hypothesis holds. Now there is evidence, not hope.', duration: 11000 },
    { caption: 'The recipe: steady state, hypothesis, small blast radius, abort switch, inject and compare. Fix what breaks and repeat regularly, because systems change.', duration: 9500 },
    { caption: 'A **game day** is a scheduled rehearsal of a bigger failure, such as a database failover, with the whole team: do alerts fire, is the runbook right, does everyone know their role? That is how you know failover works.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Arrow, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   old version v1 info · new version v2 success · the load balancer ink
 *   the switch / canary share accent · a server out of rotation muted
 */

const LB: [number, number] = [500, 215];
const XS = [170, 390, 610, 830];
const SV_Y = 470;

// rolling: versions per server at each step (0 = v1, 1 = v2, 2 = upgrading)
const ROLL: Record<number, number[]> = { 0: [0, 0, 0, 0], 1: [1, 2, 0, 0], 2: [1, 1, 1, 1] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rolling = s <= 2;
  const bg = s === 3 || s === 4;
  const canary = s === 5;
  const row = rolling || canary;
  const vers = canary ? [0, 0, 0, 1] : ROLL[s] ?? [0, 0, 0, 0];

  return (
    <>
      <SceneTitle sub="release v2 while users keep being served">Deployment strategies</SceneTitle>
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={80} label="load balancer" show={s <= 5} />

      {/* a row of four servers: rolling and canary */}
      {XS.map((x, i) => {
        const v = vers[i]!;
        const out = v === 2;
        return (
          <g key={x}>
            <Arrow from={[LB[0], LB[1] + 40]} to={[x, SV_Y - 50]} tone={canary && i === 3 ? 'accent' : 'faint'} width={canary && i === 3 ? 'base' : 'hair'} dashed={out} label={canary ? (i === 3 ? '5%' : undefined) : undefined} show={row} />
            <NetNode kind="server" x={x} y={SV_Y} size={90} label={`server ${i + 1}`} sub={out ? 'upgrading…' : v === 1 ? 'v2' : 'v1'} tone={out ? 'muted' : v === 1 ? 'success' : 'info'} glow={(s === 1 && i <= 1) || (canary && i === 3)} show={row} delay={s === 1 && i <= 1 ? 0.4 * i : 0} />
          </g>
        );
      })}
      <Label x={500} y={640} size="sm" tone="warning" weight={650} wrap={860} show={s === 1} delay={0.8}>
        v1 and v2 serve at the same time: they must be compatible
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 2}>
        done, no extra servers · rollback = roll through all of them again
      </Label>
      {canary && <Travel key="c" path={[[LB[0], LB[1] + 40], [XS[3]!, SV_Y - 50]]} label="5%" tone="accent" duration={0.9} absorb />}
      <Label x={500} y={640} size="sm" tone="ink" wrap={860} show={canary} delay={0.6}>
        compare errors and latency with v1
      </Label>
      <Label x={500} y={690} size="sm" tone="success" wrap={860} show={canary} delay={1.2}>
        as good → 25% → 50% → 100% · worse → back to 0%
      </Label>

      {/* blue-green */}
      <Swimlane x={60} y={330} w={420} h={280} title="blue: v1" sub={s === 4 ? 'idle, kept for rollback' : 'live'} tone="info" active={s === 3} show={bg} />
      <Swimlane x={520} y={330} w={420} h={280} title="green: v2" sub={s === 4 ? 'live' : 'idle, tested'} tone="success" active={s === 4} focusDelay={0.8} show={bg} />
      {[170, 370].map((x) => (
        <NetNode key={`b${x}`} kind="server" x={x} y={500} size={80} label="v1" tone="info" show={bg} />
      ))}
      {[630, 830].map((x) => (
        <NetNode key={`g${x}`} kind="server" x={x} y={500} size={80} label="v2" tone="success" show={bg} />
      ))}
      <Arrow key={`sw${s}`} from={[LB[0], LB[1] + 70]} to={s === 4 ? [730, 330] : [270, 330]} tone="accent" width="bold" show={bg} />
      {s === 4 && <Travel key="all" path={[[LB[0], LB[1] + 70], [730, 330]]} label="100%" tone="accent" duration={0.9} absorb />}
      <Label x={500} y={665} size="sm" tone="accent" weight={650} show={s === 4} delay={0.8}>
        bug? switch back to blue: instant rollback · cost: double servers
      </Label>

      {/* comparison */}
      <Table
        x={40}
        y={180}
        columns={['', 'rolling', 'blue-green', 'canary']}
        colW={[230, 230, 230, 230]}
        rowH={66}
        rows={[
          ['extra servers', 'none', 'double', 'a little'],
          ['rollback', 'slow', 'instant', 'move 5% back'],
          ['bug hits', 'growing share', 'all, briefly', 'about 5%'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        often combined: a canary first, then a rolling rollout, with automatic rollback on errors
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to release',
  steps: [
    { caption: 'Four servers run **v1** behind a load balancer. Stopping them all to install **v2** means downtime. Because there are several servers, some can keep serving while others change.', duration: 10000 },
    { caption: '**Rolling**: take one server out of the balancer, upgrade it, wait for its health check, put it back, then the next. Halfway through, v1 and v2 serve users side by side, so they must be **compatible**.', duration: 12000 },
    { caption: 'All four now run v2, with no extra hardware. But if v2 is bad, rolling back means rolling through every server again: slow.', duration: 8500 },
    { caption: '**Blue-green**: keep the live environment, **blue**, on v1. Build a full copy, **green**, on v2, and test it while it takes no users.', duration: 9500 },
    {
      caption: 'Flip the load balancer: all traffic moves to green at once. If v2 misbehaves, flip back to blue: **instant rollback**. The price is running double the servers during the release.',
      duration: 11000,
      checkpoint: {
        prompt: 'Blue runs v1, green runs v2, and you just switched all traffic to green. Errors spike. What is the fastest way back?',
        options: ['Redeploy v1 onto the green servers', 'Switch the load balancer back to blue', 'Restart the green servers'],
        answer: 1,
        explanation: 'Blue is still running v1 untouched, so rollback is just pointing the load balancer back at it.',
      },
    },
    { caption: '**Canary**: send a small share, say **5%**, of real traffic to v2. Compare its errors and response time with v1. As good: widen to 25%, 50%, 100%. Worse: send the 5% back. Few users ever see a bad release.', duration: 13000 },
    { caption: 'The interview answer: rolling upgrades one server at a time and needs compatible versions; blue-green switches everything to a tested copy with instant rollback; canary tests on a small share of real traffic first.', duration: 11000 },
  ],
  Scene,
});

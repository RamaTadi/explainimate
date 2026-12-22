'use client';
import { Box, Cells, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user requests warning · the load balancer and its health-check pings accent
 *   healthy servers and "200 OK" answers success · a failing server and missed checks danger
 */

type S = 'A' | 'B' | 'C';
const SRV: S[] = ['A', 'B', 'C'];
const SY: Record<S, number> = { A: 260, B: 430, C: 600 };
const SX = 600;
const LB: Point = [330, 430];
const USERS: Point = [95, 430];
const TALLY_X = 700;

// consecutive missed checks for server B at each step; 3 in a row = unhealthy
const MISSES: Record<number, number> = { 0: 0, 2: 1, 3: 3, 5: 0 };
// consecutive passed checks after recovery; 2 in a row = back in rotation
const toB = (k: S): Point[] => [[LB[0] + 50, LB[1]], [SX - 45, SY[k]]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const misses = c.pick(MISSES);
  const down = s >= 2 && s <= 4;
  const out = s === 3 || s === 4;
  const inRotation: S[] = out ? ['A', 'C'] : ['A', 'B', 'C'];
  const serverTone = (k: S): Tone => (k === 'B' && down ? 'danger' : 'success');
  const pinging = s >= 1 && s <= 5;

  const status = (k: S): string => {
    if (k !== 'B') return 'healthy';
    if (s === 2) return '1 missed: still in';
    if (out) return 'unhealthy: out';
    if (s === 5) return '2 passed: back in';
    return 'healthy';
  };

  return (
    <>
      <SceneTitle sub="is each server still answering?">Health checks and failover</SceneTitle>

      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={80} tone="warning" label="users" />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={96} tone="accent" label="load balancer" />
      {SRV.map((k) => (
        <NetNode key={k} kind="server" x={SX} y={SY[k]} size={84} tone={serverTone(k)} label={`server ${k}`} glow={k === 'B' && (s === 3 || s === 5)} />
      ))}

      {/* rotation: the servers that get user traffic */}
      {SRV.map((k) => (
        <Box key={`st-${k}`} x={860} y={SY[k]} w={240} h={52} label={status(k)} labelSize="sm" tone={k === 'B' && (s === 2 || out) ? 'danger' : 'success'} fill="soft" show={s >= 1} delay={k === 'B' && s >= 2 ? 1.8 : 0.4} />
      ))}

      {/* user requests: spread over whatever is in rotation */}
      {(s === 0 || s === 4 || s === 6) &&
        Array.from({ length: 6 }, (_, i) => {
          const pool = s === 4 ? inRotation : SRV;
          const k = pool[i % pool.length]!;
          return <Travel key={`r${s}-${i}`} path={[[USERS[0] + 45, USERS[1]], LB, [SX - 45, SY[k]]]} label="req" tone="warning" delay={0.3 + i * 0.45} duration={1.4} absorb />;
        })}

      {/* health-check pings and answers */}
      {pinging &&
        SRV.map((k, i) => {
          const failing = k === 'B' && down;
          return [
            <Travel key={`p${s}-${k}`} path={toB(k)} until={failing ? 0.5 : 1} label="GET /health" size="xs" tone="accent" delay={0.2 + i * 0.25} duration={1} absorb={!failing} />,
            !failing && <Travel key={`a${s}-${k}`} path={[...toB(k)].reverse()} label="200 OK" size="xs" tone="success" delay={1.4 + i * 0.25} duration={1} absorb />,
          ];
        })}

      {/* B's miss tally */}
      <Cells x={TALLY_X - 10} y={SY.B + 78} cell={40} gap={8} values={[0, 1, 2].map((i) => (i < misses ? '✗' : '·'))} highlight={Object.fromEntries([0, 1, 2].filter((i) => i < misses).map((i) => [i, 'danger' as Tone]))} indices={false} show={s >= 2 && s <= 3} delay={1.6} />
      <Label x={TALLY_X + 140} y={SY.B + 78} anchor="start" size="xs" tone="faint" show={s >= 2 && s <= 3} delay={1.6}>
        3 in a row = out
      </Label>

      {/* failover: the rest take B's share */}
      {(['A', 'C'] as const).map((k) => (
        <Meter key={`m${k}`} x={655} y={SY[k] - 6} w={66} h={12} value={s === 4 ? 0.75 : 0.5} tone="success" show={s === 0 || s === 4} delay={1.5} />
      ))}
      <Label x={688} y={SY.A - 30} size="xs" tone="faint" show={s === 0 || s === 4} delay={1.5}>
        load
      </Label>
      <Meter x={655} y={SY.B - 6} w={66} h={12} value={0.5} tone="success" show={s === 0} delay={1.5} />

      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 4} delay={2.6}>
        A and C each carry more: keep spare capacity for this moment
      </Label>
      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 6}>
        users never see the dead server: only the healthy ones get traffic
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Out of rotation',
  steps: [
    {
      caption: 'Three servers sit behind a load balancer. All three are **in rotation**: the set of servers the load balancer may send user requests to.',
      duration: 9000,
    },
    {
      caption: 'Every few seconds the load balancer sends each server a **health check**: a tiny request such as `GET /health`. A healthy server answers `200 OK` quickly.',
      duration: 10000,
    },
    {
      caption: 'Server B crashes. Its health check gets no answer before the **timeout**, the time the balancer is willing to wait. One miss might just be a blip, so B stays in rotation for now.',
      duration: 12000,
    },
    {
      caption: 'B misses three checks in a row. The load balancer marks it **unhealthy** and takes it out of rotation. This is **failover**: traffic moves away from the failed server.',
      duration: 12000,
      checkpoint: {
        prompt: 'Server B has now missed three health checks in a row (the threshold). What does the load balancer do?',
        options: ['Keeps sending it requests and returns the errors to users', 'Stops sending it user requests, but keeps checking it', 'Restarts server B itself'],
        answer: 1,
        explanation: 'It marks B unhealthy and removes it from rotation. It keeps sending health checks so it notices when B recovers. Restarting B is someone else\'s job.',
      },
    },
    {
      caption: 'User requests now go only to A and C, which each carry more. Failover only works if the remaining servers have **spare capacity** to absorb the failed server\'s share.',
      duration: 11000,
    },
    {
      caption: 'B restarts and answers two checks in a row. The load balancer puts it back in rotation. Requiring several passes or misses in a row stops a flaky server from flapping in and out.',
      duration: 12000,
    },
    {
      caption: 'The interview answer: the load balancer sends periodic health checks; after a few failures in a row it removes the server from rotation and spreads traffic over the healthy ones, then adds it back after a few passes.',
      duration: 12000,
    },
  ],
  Scene,
});

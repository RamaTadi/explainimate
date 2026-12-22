'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Alice and her requests info · the load balancer accent · servers ink
 *   session data (who she is + her cart) success · the cookie warning · loss / overload danger
 */

type S = 's1' | 's2' | 's3';
const SRV: S[] = ['s1', 's2', 's3'];
const SY: Record<S, number> = { s1: 260, s2: 430, s3: 600 };
const SX = 560;
const LB: Point = [320, 430];
const ALICE: Point = [100, 430];
const SESS_X = 800;
const STORE: Point = [860, 430];

const toServer = (k: S): Point[] => [[ALICE[0] + 45, ALICE[1]], LB, [SX - 45, SY[k]]];
const back = (k: S): Point[] => [...toServer(k)].reverse();

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dead = s >= 3;
  const stateless = s >= 4;

  return (
    <>
      <SceneTitle sub="a cookie pins each user to one server">Sticky sessions</SceneTitle>

      <NetNode kind="user" x={ALICE[0]} y={ALICE[1]} size={84} tone="info" label="Alice" />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={96} tone="accent" label="load balancer" />
      {SRV.map((k) => (
        <NetNode
          key={k}
          kind="server"
          x={SX}
          y={SY[k]}
          size={84}
          tone={k === 's2' && dead ? 'danger' : s === 2 && k === 's2' ? 'danger' : 'ink'}
          label={k === 's2' && dead ? 'server 2: down' : `server ${k.slice(1)}`}
          glow={(k === 's2' && (s === 3 || s === 2)) || (k === 's1' && s === 4)}
        />
      ))}

      {/* steps 0-1: Alice's session lives inside server 2 */}
      <Box x={SESS_X} y={SY.s2} w={260} h={70} label="Alice's session" sub="logged in · cart: 2 items" labelSize="sm" tone="success" fill="soft" show={s <= 1} delay={s === 0 ? 1.6 : 0} />
      <Label x={SESS_X} y={SY.s2 - 58} size="xs" tone="faint" show={s <= 1} delay={s === 0 ? 1.6 : 0}>
        kept in server 2's own memory
      </Label>
      {s === 0 && <Travel key="in0" path={toServer('s2')} label="log in" tone="info" delay={0.2} duration={1.3} absorb />}
      {s === 0 && <Travel key="ck0" path={back('s2')} label="cookie lb=s2" tone="warning" delay={2.2} duration={1.5} absorb />}
      {s === 1 && <Travel key="in1" path={toServer('s2')} label="lb=s2" tone="warning" delay={0.3} duration={1.6} absorb />}
      <Label x={LB[0]} y={LB[1] - 92} size="sm" tone="accent" show={s === 1} delay={0.9}>
        cookie says s2 → server 2
      </Label>

      {/* step 2: users stay where they first landed, so load drifts apart */}
      {SRV.map((k) => (
        <Meter key={k} x={680} y={SY[k] - 8} w={260} value={s === 2 ? { s1: 0.3, s2: 0.92, s3: 0.22 }[k] : 0} tone={k === 's2' ? 'danger' : 'success'} valueLabel={s === 2 ? { s1: '30', s2: '92', s3: '22' }[k] : undefined} show={s === 2} delay={0.4} duration={1.6} />
      ))}

      <Label x={680} y={190} anchor="start" size="sm" tone="muted" show={s === 2}>
        pinned users (illustrative)
      </Label>

      {/* step 3: server 2 dies; Alice is sent elsewhere and her session is gone */}
      {s === 3 && <Travel key="in3" path={toServer('s1')} label="lb=s2 ✗" tone="info" delay={0.6} duration={1.5} absorb />}
      <Box x={SESS_X} y={SY.s2} w={260} h={70} label="session lost" sub="it lived only on server 2" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={0.3} />
      <Box x={SESS_X} y={SY.s1} w={260} h={70} label="who are you?" sub="logged out · cart empty" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={2.2} />

      {/* step 4: the fix: a shared session store, any server can answer */}
      <NetNode kind="db" x={STORE[0]} y={STORE[1]} size={96} tone="success" label="session store" sub="shared by all servers" show={stateless} delay={0.2} glow={s === 4} />
      {s === 4 && <Travel key="in4" path={toServer('s1')} label="sid=abc" tone="info" delay={0.8} duration={1.5} absorb />}
      {s === 4 && <Travel key="q4" path={[[SX + 45, SY.s1], [STORE[0] - 50, STORE[1] - 30]]} label="sid=abc?" tone="success" delay={2.4} duration={1} absorb />}
      {s === 4 && <Travel key="a4" path={[[STORE[0] - 50, STORE[1] - 30], [SX + 45, SY.s1]]} label="cart: 2" tone="success" delay={3.5} duration={1} absorb />}
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 4} delay={4.6}>
        servers keep nothing of their own: any server can answer Alice
      </Label>

      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s >= 5}>
        stickiness may speed things up, but never hold the only copy
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pinned by a cookie',
  steps: [
    {
      caption: 'Alice logs in and adds two items to her cart. The load balancer sends her to server 2, which keeps her **session** (who she is, what is in her cart) in its own memory. The reply sets a **cookie**, a small value the browser sends back on every request: `lb=s2`.',
      duration: 14000,
    },
    {
      caption: 'Her next request carries `lb=s2`. The load balancer reads it and sends her to server 2 again. Pinning a user to one server like this is a **sticky session** (also called session affinity).',
      duration: 11000,
    },
    {
      caption: 'Problem one: **uneven load**. Users stay on the server where they first landed, so one server can collect many long sessions while others sit idle. A newly added server gets none of the existing users.',
      duration: 12000,
    },
    {
      caption: 'Problem two: server 2 crashes. The load balancer sends Alice to server 1, which has never seen her. Her session existed only on server 2, so she is logged out and her cart is empty.',
      duration: 13000,
      checkpoint: {
        prompt: 'Server 2 crashes. Alice\'s next request reaches server 1. What does she see?',
        options: ['Nothing changes: server 1 copies her session', 'She is logged out and her cart is empty', 'The load balancer waits for server 2 to come back'],
        answer: 1,
        explanation: 'The session lived only in server 2\'s memory. When server 2 died, the session died with it; server 1 has no record of her.',
      },
    },
    {
      caption: 'The fix: keep servers **stateless**. Store sessions in a shared **session store** (a database or cache all servers can reach). The cookie carries only a session id; whichever server gets the request looks the session up.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: sticky sessions pin a user to one server, usually with a cookie. Avoid relying on them: load becomes uneven and a server crash loses its sessions. Put session state in a shared store so any server can answer.',
      duration: 12000,
    },
  ],
  Scene,
});

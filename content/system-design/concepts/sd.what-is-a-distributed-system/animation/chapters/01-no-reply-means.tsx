'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user ink · nodes info · messages in flight warning
 *   a crash or a lost message danger · a slow link muted/warning · the fixes success
 */

type N = 'A' | 'B' | 'C' | 'D';
const POS: Record<N, Point> = { A: [250, 430], B: [500, 285], C: [750, 430], D: [500, 590] };
const EDGES: [N, N][] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']];
const R = 44;

/** A point on the straight line from a to b, `r` units in from each end. */
function trimmed(a: N, b: N): Point[] {
  const [x1, y1] = POS[a];
  const [x2, y2] = POS[b];
  const d = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / d;
  const uy = (y2 - y1) / d;
  return [[x1 + ux * (R + 6), y1 + uy * (R + 6)], [x2 - ux * (R + 6), y2 - uy * (R + 6)]];
}

const SCEN = ['B crashed', 'request lost', 'reply just slow'];
const LANE_Y = [175, 355, 535];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s >= 1 && s <= 5;
  const nodeTone = (n: N): Tone => (s === 3 && n === 'C' ? 'danger' : 'info');

  return (
    <>
      <SceneTitle sub="many machines that look like one service">Distributed systems</SceneTitle>

      {/* step 0: one machine */}
      <NetNode kind="user" x={180} y={420} size={90} label="user" show={s === 0} />
      <NetNode kind="server" x={650} y={420} size={120} tone="info" label="one server" sub="works, or stops" show={s === 0} delay={0.3} />
      {s === 0 && <Travel key="r0" path={[[235, 420], [580, 420]]} label="request" size="xs" tone="warning" absorb delay={0.8} duration={1.2} />}

      {/* steps 1-5: a network of nodes */}
      <Box x={500} y={440} w={760} h={470} fill="none" dashed tone="faint" tag="one service, as users see it" show={net} />
      {EDGES.map(([a, b]) => (
        <Arrow key={`${a}${b}`} from={trimmed(a, b)[0]!} to={trimmed(a, b)[1]!} head="none" tone={s === 5 && a === 'A' && b === 'C' ? 'warning' : 'muted'} dashed={s === 5 && a === 'A' && b === 'C'} show={net} delay={0.3} />
      ))}
      {(Object.keys(POS) as N[]).map((n, i) => (
        <NetNode key={n} kind="server" x={POS[n][0]} y={POS[n][1]} size={88} tone={nodeTone(n)} label={`node ${n}`} glow={s === 3 && n === 'C'} show={net} delay={s === 1 ? 0.2 * i : 0} />
      ))}
      {s === 1 && <Travel key="m1" path={trimmed('A', 'B')} label="msg" size="xs" tone="warning" absorb delay={1} duration={1} />}
      {s === 1 && <Travel key="m2" path={trimmed('B', 'C')} label="msg" size="xs" tone="warning" absorb delay={1.8} duration={1} />}
      {s === 1 && <Travel key="m3" path={trimmed('C', 'D')} label="msg" size="xs" tone="warning" absorb delay={2.6} duration={1} />}

      <Label x={500} y={720} size="sm" tone="success" show={s === 2} delay={0.2}>
        more capacity · survives a crash · close to users
      </Label>
      {s === 2 && <Travel key="m4" path={trimmed('D', 'A')} label="msg" size="xs" tone="warning" absorb delay={0.6} duration={1} />}
      {s === 2 && <Travel key="m5" path={trimmed('A', 'C')} label="msg" size="xs" tone="warning" absorb delay={1.2} duration={1.4} />}

      <Label x={POS.C[0]} y={POS.C[1] + 100} size="sm" tone="danger" show={s === 3} delay={0.6}>
        crashed
      </Label>
      <Label x={500} y={720} size="sm" tone="muted" show={s === 3} delay={1}>
        A, B and D keep running: a partial failure
      </Label>

      {s === 4 && <Travel key="lost" path={trimmed('A', 'B')} until={0.55} label="msg" size="xs" tone="danger" absorb delay={0.4} duration={1.4} />}
      <Label x={390} y={330} size="md" tone="danger" show={s === 4} delay={1.4}>
        ✕
      </Label>
      <Label x={500} y={720} size="sm" tone="muted" show={s === 4} delay={1.6}>
        the network dropped it, and nobody was told
      </Label>

      {s === 5 && <Travel key="slow" path={trimmed('A', 'C')} label="msg" size="xs" tone="warning" delay={0.3} duration={6} />}
      <Label x={500} y={720} size="sm" tone="muted" show={s === 5} delay={0.8}>
        busy link: the message arrives, much later than usual
      </Label>

      {/* step 6: from A's seat, three causes look the same */}
      {SCEN.map((name, i) => {
        const y = LANE_Y[i]!;
        const mid = y + 95;
        return (
          <g key={name}>
            <Swimlane x={60} y={y} w={880} h={160} title={name} tone="info" show={s === 6} delay={0.2 * i} />
            <Box x={200} y={mid} w={90} h={56} label="A" mono tone="info" fill="soft" show={s === 6} delay={0.2 * i} />
            <Box x={560} y={mid} w={90} h={56} label="B" mono tone={i === 0 ? 'danger' : 'info'} fill="soft" show={s === 6} delay={0.2 * i} />
            {s === 6 && <Travel key={`q${i}`} path={[[250, mid], [510, mid]]} until={i === 1 ? 0.5 : 1} label="req" size="xs" tone={i === 1 ? 'danger' : 'warning'} absorb delay={0.5} duration={1.1} />}
            {s === 6 && i === 2 && <Travel key="slowreply" path={[[510, mid], [250, mid]]} until={0.25} label="reply" size="xs" tone="warning" delay={1.8} duration={6} />}
            <Label x={800} y={mid} size="sm" tone="danger" show={s === 6} delay={2.4}>
              A sees: nothing
            </Label>
          </g>
        );
      })}

      {/* step 7: how designs cope */}
      {[
        ['timeout', 'stop waiting after a set time'],
        ['retry', 'send again; safe only if repeating does no harm'],
        ['copies', 'keep data on several machines'],
      ].map(([t, d], i) => (
        <g key={t}>
          <Box x={200} y={250 + i * 140} w={240} h={80} label={t!} labelSize="md" tone="success" fill="soft" show={s === 7} delay={0.3 * i} />
          <Label x={360} y={250 + i * 140} anchor="start" size="sm" wrap={560} show={s === 7} delay={0.3 * i + 0.2}>
            {d!}
          </Label>
        </g>
      ))}
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        A distributed system is several machines cooperating over a network to look like one service. It is hard because of partial failure: nodes crash, messages are lost or delayed, and silence can't tell you which.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What "no reply" means',
  steps: [
    { caption: 'One server answers every request. When something breaks, it is usually obvious: the server works, or it stops.', duration: 7500 },
    { caption: 'A **distributed system** is several computers, called **nodes**, that cooperate by sending messages over a network. To users, they look like one service.', duration: 9500 },
    { caption: 'We build them because many machines give more capacity than one, keep serving when one crashes, and can sit close to users in different places.', duration: 9000 },
    { caption: 'First new problem: node C crashes while A, B and D keep running. Part of the system is down and part is up. This is a **partial failure**.', duration: 9500 },
    { caption: 'Second: a message is **lost**. The network drops it halfway, and neither side is told.', duration: 7500 },
    {
      caption: 'Third: a message is **slow**. It is not lost; a busy link or a paused machine delays it far beyond normal.',
      duration: 9000,
    },
    {
      caption: 'Seen from A, the cases are identical: B crashed, the request was lost, or the reply is just slow. A only sees **silence**, and B may even have done the work.',
      duration: 12500,
      checkpoint: {
        prompt: 'A sends a request to B and hears nothing back for 2 seconds. What does A know for sure?',
        options: ['B has crashed', 'The request was lost', 'Nothing for sure: crash, loss and delay all look the same'],
        answer: 2,
        explanation: 'Silence has several causes and A cannot see which one happened. B may even have done the work and its reply got lost.',
      },
    },
    { caption: 'So designs are built around that uncertainty: a **timeout** to stop waiting, a **retry** that is safe to repeat, and **copies** of data on several machines. Later lessons cover each one.', duration: 11000 },
    { caption: 'The interview answer: a distributed system is several machines cooperating over a network to look like one service. It is hard because of partial failure: crashes, lost and delayed messages, and silence that can\'t tell you which.', duration: 12000 },
  ],
  Scene,
});

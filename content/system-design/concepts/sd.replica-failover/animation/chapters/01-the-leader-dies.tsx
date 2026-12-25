'use client';
import { Arrow, Box, Flow, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   clients ink · whoever acts as leader accent · followers info · writes in flight warning
 *   crash, lost data, conflict danger · the safe outcome success
 */

const CA: Point = [130, 270];
const CB: Point = [870, 270];
const L: Point = [500, 270];
const F1: Point = [300, 560];
const F2: Point = [700, 560];

type NodeState = { label: string; sub: string; tone: Tone; glow?: boolean };

function oldLeader(s: number): NodeState {
  if (s === 0) return { label: 'leader', sub: 'term 1 · up to #43', tone: 'accent' };
  if (s <= 3) return { label: 'crashed', sub: 'term 1 · up to #43', tone: 'danger', glow: s === 1 };
  if (s === 4) return { label: 'back: "I am leader"', sub: 'term 1', tone: 'accent', glow: true };
  return { label: 'steps down: follower', sub: 'term 2', tone: 'info' };
}
function f1(s: number): NodeState {
  if (s <= 1) return { label: 'follower 1', sub: 'up to #42', tone: 'info' };
  return { label: 'new leader', sub: 'term 2 · up to #42', tone: 'accent', glow: s === 2 || s === 4 };
}
function f2(s: number): NodeState {
  if (s <= 1) return { label: 'follower 2', sub: 'up to #40', tone: 'info' };
  return { label: 'follower 2', sub: 'term 2', tone: 'info' };
}

function Node({ at, st, k }: { at: Point; st: NodeState; k: string }) {
  return <NetNode key={`${k}-${st.label}-${st.tone}`} kind="db" x={at[0]} y={at[1]} size={100} label={st.label} sub={st.sub} tone={st.tone} glow={st.glow} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const newLeader = s >= 2;

  return (
    <>
      <SceneTitle sub="promote a follower, and make sure the old leader stays down">Failover and split brain</SceneTitle>

      <NetNode kind="client" x={CA[0]} y={CA[1]} size={84} label="client A" tone="ink" />
      <NetNode kind="client" x={CB[0]} y={CB[1]} size={84} label="client B" tone="ink" show={s >= 4} />

      <Node k="L" at={L} st={oldLeader(s)} />
      <Node k="F1" at={F1} st={f1(s)} />
      <Node k="F2" at={F2} st={f2(s)} />

      {/* step 0: normal life — writes in, heartbeats out */}
      {s === 0 && [0, 1].map((i) => <Travel key={`w${i}`} path={[[CA[0] + 50, CA[1]], [L[0] - 58, L[1]]]} delay={0.4 + i * 1.2} duration={1} label="write" absorb />)}
      <Flow from={[L[0] - 40, L[1] + 55]} to={[F1[0] + 40, F1[1] - 58]} tone="accent" show={s === 0} />
      <Flow from={[L[0] + 40, L[1] + 55]} to={[F2[0] - 40, F2[1] - 58]} tone="accent" show={s === 0} />
      <Label x={L[0]} y={L[1] + 205} size="sm" tone="accent" show={s === 0} delay={0.6}>
        heartbeats
      </Label>

      {/* step 1: silence; each follower's timer runs out */}
      {[F1, F2].map((f, i) => (
        <Meter key={`t${i}-${s}`} x={f[0] - 120} y={712} w={240} value={s === 1 ? 1 : 0} tone="danger" label="no heartbeat" valueLabel={s === 1 ? 'timeout' : ''} duration={3.5} delay={0.8} show={s === 1} />
      ))}

      {/* step 2: the most up-to-date follower is promoted; others follow it; clients are redirected */}
      <Arrow from={[F1[0] + 58, F1[1]]} to={[F2[0] - 58, F2[1]]} tone="accent" label="follow me" labelSize="sm" labelOffset={-24} show={newLeader && s !== 4} delay={s === 2 ? 1 : 0} draw />
      <Arrow from={[CA[0], CA[1] + 88]} to={[F1[0] - 40, F1[1] - 58]} tone="ink" dashed label="writes" labelSize="sm" labelOffset={-36} show={newLeader && s <= 3} delay={s === 2 ? 1.6 : 0} draw />
      <Label x={F1[0]} y={F1[1] + 140} size="sm" tone="muted" show={s === 2} delay={0.4}>
        chosen: it has the most changes
      </Label>

      {/* step 3: #43 only ever lived on the old leader */}
      <Box x={780} y={L[1] - 40} w={250} h={44} label="change #43" labelSize="sm" mono tone="danger" fill="surface" tag="never copied" show={s === 3} glow glowTone="danger" />
      <Label x={780} y={L[1] + 30} size="sm" tone="danger" weight={650} wrap={300} show={s === 3} delay={0.8}>
        lost: no follower has it
      </Label>

      {/* step 4: split brain — two leaders accept conflicting writes */}
      {s === 4 && <Travel key="a4" path={[[CA[0], CA[1] + 88], [F1[0] - 40, F1[1] - 58]]} delay={1.2} duration={1.1} label="balance = 50" absorb />}
      {s === 4 && <Travel key="b4" path={[[CB[0] - 50, CB[1]], [L[0] + 58, L[1]]]} delay={1.2} duration={1.1} label="balance = 30" absorb />}
      <Box x={F1[0]} y={F1[1] - 100} w={180} h={40} label="balance 50" labelSize="sm" mono tone="accent" fill="surface" show={s === 4} delay={2.3} from="scale" />
      <Box x={L[0]} y={L[1] - 100} w={180} h={40} label="balance 30" labelSize="sm" mono tone="accent" fill="surface" show={s === 4} delay={2.3} from="scale" />
      <Label x={700} y={420} size="md" tone="danger" weight={650} show={s === 4} delay={2.8}>
        two leaders: split brain
      </Label>

      {/* step 5: fencing with term numbers, and a majority to elect */}
      {s === 5 && <Travel key="b5" path={[[L[0] + 40, L[1] + 55], [F2[0] - 40, F2[1] - 58]]} delay={0.3} duration={1.1} label="write · term 1" absorb />}
      {s === 5 && <Travel key="n5" path={[[F2[0] - 40, F2[1] - 58], [L[0] + 40, L[1] + 55]]} delay={1.6} duration={1.1} label="rejected: term 2 exists" tone="danger" absorb />}
      <Box x={790} y={170} w={300} h={60} label="old term → rejected" sub="it learns term 2 and steps down" labelSize="sm" tone="success" fill="soft" show={s >= 5} delay={2.8} />
      <Box x={220} y={420} w={300} h={56} label="leader needs 2 of 3 votes" labelSize="sm" tone="success" fill="soft" show={s >= 5} delay={3.4} />

      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s === 6}>
        timeout · promote the most up-to-date · fence the old leader
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The leader dies',
  steps: [
    {
      caption: 'Client A writes to the **leader**, which copies changes to two followers, asynchronously. The leader also sends each follower a **heartbeat**: a small "I am alive" message every second or so. Note who has which changes: leader up to #43, follower 1 up to #42, follower 2 up to #40.',
      duration: 13000,
    },
    {
      caption: 'The leader crashes. The heartbeats stop. Each follower waits for a **timeout** before deciding the leader is dead. Too short, and one slow moment triggers a needless failover; too long, and writes are down for longer.',
      duration: 12000,
    },
    {
      caption: '**Failover**: follower 1, which has the most changes, is promoted to leader. Each new leader gets a higher **term** number (term 2) so everyone can tell old from new. Follower 2 now copies from it, and clients send writes to it.',
      duration: 12500,
    },
    {
      caption: 'The cost of asynchronous replication: change #43 was confirmed to a client but never copied. The new leader does not have it, so it is **lost**.',
      duration: 9500,
    },
    {
      caption: 'The old leader restarts and still believes it is the leader. Client B, which was never redirected, writes to it. Now **two leaders** accept conflicting writes: balance 50 on one, 30 on the other. This is **split brain**.',
      checkpoint: {
        prompt: 'The old leader comes back still thinking it is the leader, and a client writes to it. What is the danger?',
        options: ['Nothing: it simply rejoins as a follower', 'Two leaders accept different writes and the data splits', 'The new leader crashes'],
        answer: 1,
        explanation: 'Nothing tells the old leader it was replaced, so it keeps accepting writes while the new leader does too. The two copies diverge: split brain.',
      },
      duration: 13000,
    },
    {
      caption: 'The fix is **fencing**: every message carries its term. Servers reject anything from an older term, so the old leader\'s term-1 write fails, it learns term 2 exists and steps down to follower. Requiring a **majority** vote to become leader also means a cut-off minority can never elect a second one.',
      duration: 14000,
    },
    {
      caption: 'Interview answer: detect a dead leader by missed heartbeats, promote the most up-to-date follower, redirect clients, and accept that unreplicated writes may be lost. Prevent split brain with term numbers that fence out the old leader and a majority vote to elect.',
      duration: 13000,
    },
  ],
  Scene,
});

'use client';
import { Counter, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   follower ink · leader info · candidate warning · crashed or stale node danger
 *   heartbeat in flight muted · vote request in flight warning · "yes" vote success
 * Timer speeds are illustrative: each node picks a random election timeout.
 */

const IDS = ['A', 'B', 'C', 'D', 'E'];
const NX = [180, 340, 500, 660, 820];
const NY = 330;
const TOP = 225;
// how far each follower's timer has run when the first one fires (illustrative)
const FILL = [0, 0.55, 1, 0.45, 0.7];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nodes = s <= 5;
  const leader = s <= 3 ? 0 : 2;

  const tone = (i: number): Tone => {
    if (i === 0 && s >= 1 && s <= 5) return 'danger';
    if (i === leader && (s === 0 || s >= 4)) return 'info';
    if (i === 2 && (s === 2 || s === 3)) return 'warning';
    return 'ink';
  };
  const term = (i: number) => (s <= 1 || (i === 0 && s <= 5) ? 1 : 2);
  const role = (i: number) => {
    if (i === 0 && s >= 1 && s <= 4) return 'crashed';
    if (i === 0 && s === 5) return 'stale t1';
    if (i === leader && (s === 0 || s >= 4)) return `leader t${term(i)}`;
    if (i === 2 && (s === 2 || s === 3)) return 'candidate t2';
    return `follower t${term(i)}`;
  };
  const beat = (from: number, to: number): Point[] => [[NX[from]!, NY - 55], [NX[from]!, TOP], [NX[to]!, TOP], [NX[to]!, NY - 55]];

  return (
    <>
      <SceneTitle sub="one vote per node per term">Leader election</SceneTitle>

      {IDS.map((id, i) => (
        <NetNode key={id} kind="server" x={NX[i]!} y={NY} size={92} label={id} sub={role(i)} tone={tone(i)} glow={(s === 4 && i === 2) || (s === 5 && i === 0)} show={nodes} />
      ))}

      {/* election timers: reset by heartbeats, fire when they fill */}
      {IDS.map((id, i) => (
        <Meter key={`t-${id}`} x={NX[i]! - 55} y={470} w={110} h={14} value={s === 1 ? FILL[i]! : s === 2 && i === 2 ? 1 : s === 2 || s === 3 ? FILL[i]! : 0.08} tone={i === 2 && s >= 1 && s <= 3 ? 'warning' : 'muted'} duration={s === 1 ? 3 : 0.6} delay={s === 1 ? 0.8 : 0} show={nodes && i !== 0} />
      ))}
      <Label x={60} y={478} anchor="start" size="xs" tone="faint" show={nodes}>
        timer
      </Label>
      <Label x={940} y={520} anchor="end" size="xs" tone="faint" show={nodes}>
        t1, t2 = term number
      </Label>

      {/* step 0 and 4: heartbeats from the leader */}
      {s === 0 && [1, 2, 3, 4].map((j) => <Travel key={`hb0-${j}`} path={beat(0, j)} label="♥" size="xs" tone="muted" absorb delay={0.3 + j * 0.15} duration={1.4} />)}
      {s === 4 && [0, 1, 3, 4].filter((j) => j !== 0).map((j) => <Travel key={`hb4-${j}`} path={beat(2, j)} label="♥" size="xs" tone="muted" absorb delay={1.6 + j * 0.1} duration={1.2} />)}
      <Label x={500} y={580} size="sm" tone="muted" wrap={840} show={s === 0} delay={1.6}>
        each heartbeat resets the followers&apos; timers
      </Label>
      <Label x={500} y={580} size="sm" tone="danger" wrap={840} show={s === 1} delay={0.4}>
        no heartbeats: every timer runs, each at its own random length
      </Label>

      {/* step 2: C asks for votes */}
      {s === 2 && [1, 3, 4].map((j) => <Travel key={`rv-${j}`} path={beat(2, j)} label="vote? t2" size="xs" tone="warning" absorb delay={0.4 + j * 0.1} duration={1.4} />)}
      <Label x={500} y={580} size="sm" tone="warning" wrap={840} show={s === 2} delay={0.4}>
        C&apos;s timer fires first: term 2, votes for itself, asks the others
      </Label>

      {/* step 3: votes come back */}
      {s === 3 && [1, 3].map((j) => <Travel key={`yes-${j}`} path={[...beat(j, 2)]} label="yes" size="xs" tone="success" absorb delay={0.3 + j * 0.15} duration={1.4} />)}
      <Label x={500} y={580} size="sm" tone="success" wrap={840} show={s === 3} delay={1.8}>
        B and D have not voted in term 2 yet, so they say yes
      </Label>

      {/* step 4: majority reached */}
      <Counter x={500} y={600} value={3} size="lg" tone="success" format={(v) => `${Math.round(v)} of 5 votes`} show={s === 4} delay={0.3} />
      <Label x={500} y={665} size="sm" tone="info" show={s === 4} delay={1}>
        a majority: C leads term 2
      </Label>

      {/* step 5: the old leader returns */}
      {s === 5 && <Travel key="old" path={beat(0, 1)} label="♥ t1" size="xs" tone="danger" absorb delay={0.3} duration={1.2} />}
      {s === 5 && <Travel key="rej" path={beat(1, 0)} label="I'm on t2" size="xs" tone="muted" absorb delay={1.8} duration={1.2} />}
      <Label x={500} y={580} size="sm" tone="danger" wrap={840} show={s === 5} delay={3.2}>
        A sees a higher term and steps down to follower
      </Label>

      <Table
        x={60}
        y={170}
        columns={['rule', 'so']}
        colW={[460, 420]}
        rowH={66}
        rows={[
          ['one vote per node per term', 'at most one winner per term'],
          ['winner needs a majority', 'two majorities would overlap'],
          ['higher term wins', 'a stale leader steps down'],
          ['random timeouts', 'split votes are rare, then retried'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A follower that stops hearing the leader becomes a candidate for a new term and asks for votes; each node votes once per term, so only one candidate can win a majority, and any leader that sees a higher term steps down.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Win a majority',
  steps: [
    { caption: 'Five servers. A is the **leader** for **term** 1: a term is a numbered period with at most one leader. A sends regular **heartbeats**, small "I am alive" messages, and each heartbeat resets the followers\' timers.', duration: 11500 },
    { caption: 'A crashes. Heartbeats stop, so every follower\'s **election timeout** runs. Each follower picks a random length, so the timers fill at different speeds.', duration: 10500 },
    { caption: 'C\'s timer fires first. C becomes a **candidate**: it starts term 2, votes for itself and asks every other node for its vote.', duration: 10000 },
    {
      caption: 'B and D have not voted in term 2 yet, so each gives C its single vote for that term. E\'s answer has not arrived.',
      duration: 9500,
      checkpoint: {
        prompt: 'C has votes from itself, B and D. Is C the leader?',
        options: ['No: it needs all five', 'Yes: 3 of 5 is a majority', 'No: it needs four'],
        answer: 1,
        explanation: 'A majority of 5 is 3. Every node votes at most once per term, so no other candidate can also collect 3 votes in term 2.',
      },
    },
    { caption: 'Three of five is a **majority**, so C is leader for term 2 and starts sending heartbeats. Because each node votes once per term, a second candidate could gather at most 2 votes.', duration: 11500 },
    { caption: 'A restarts and still believes it leads term 1. Its heartbeat carries term 1; B answers with term 2. A sees the **higher term** and steps down. Two leaders never act in the same term.', duration: 12000 },
    { caption: 'The rules together: one vote per node per term, a winner needs a majority, a higher term always wins, and random timeouts make two candidates at once rare. If votes do split, both wait a new random time and retry with a higher term.', duration: 13000 },
    { caption: 'The interview answer: on a missed heartbeat a follower starts a new term and asks for votes. One vote per node per term plus a majority means one winner; a stale leader sees the higher term and steps down.', duration: 11000 },
  ],
  Scene,
});

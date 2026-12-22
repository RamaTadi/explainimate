'use client';
import { Box, Cells, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app ink · leader accent · followers info
 *   a write / log entry in flight warning · reads in flight success · rejected or stale danger
 * Log positions and values are illustrative.
 */

type Node = 'L' | 'F1' | 'F2';
const LANE_X: Record<Node, number> = { L: 250, F1: 510, F2: 760 };
const LW = 220;
const cx = (n: Node) => LANE_X[n] + LW / 2;
const NODE_Y = 300;
const LOG_Y = 440;
const APP: Point = [110, NODE_Y];
const TOP = 200;

/** Log entries each node has applied, by step. */
const LOGS: Record<number, Record<Node, string[]>> = {
  0: { L: ['99', '100'], F1: ['99', '100'], F2: ['99', '100'] },
  1: { L: ['99', '100', '101'], F1: ['99', '100'], F2: ['99', '100'] },
  2: { L: ['99', '100', '101'], F1: ['99', '100', '101'], F2: ['99', '100', '101'] },
  7: { L: ['100', '101', '102'], F1: ['100', '101', '102'], F2: ['99', '100', '101'] },
};
const CITY: Record<number, Record<Node, string>> = {
  0: { L: 'Delhi', F1: 'Delhi', F2: 'Delhi' },
  1: { L: 'Pune', F1: 'Delhi', F2: 'Delhi' },
  2: { L: 'Pune', F1: 'Pune', F2: 'Pune' },
  7: { L: 'Goa', F1: 'Goa', F2: 'Pune' },
};

const lead = (n: Node): Point[] => [[cx('L'), LOG_Y + 100], [cx('L'), LOG_Y + 135], [cx(n), LOG_Y + 135], [cx(n), LOG_Y + 100]];
const appTo = (n: Node): Point[] => [[APP[0], NODE_Y - 45], [APP[0], TOP - 10], [cx(n), TOP - 10], [cx(n), NODE_Y - 45]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const logs = c.pick(LOGS);
  const city = c.pick(CITY);
  const nodes: Node[] = ['L', 'F1', 'F2'];
  const tone = (n: Node): Tone => (n === 'L' ? 'accent' : s === 7 && n === 'F2' ? 'danger' : 'info');
  const title = (n: Node) => (n === 'L' ? 'leader' : n === 'F1' ? 'follower 1' : 'follower 2');
  const sub = (n: Node) => (n === 'L' ? 'takes every write' : 'read-only copy');
  const main = s <= 7;

  return (
    <>
      <SceneTitle sub="writes to the leader, reads from anyone">Leader-follower replication</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={76} label="app" tone="ink" show={main} />
      {nodes.map((n, i) => (
        <Swimlane key={n} x={LANE_X[n]} y={TOP + 20} w={LW} h={440} title={title(n)} sub={sub(n)} tone={tone(n)} active={(n === 'L' && (s === 1 || s === 3)) || (n !== 'L' && (s === 2 || s === 4)) || (s === 7 && n === 'F2')} show={main} delay={i * 0.15} />
      ))}
      {nodes.map((n) => (
        <NetNode key={`n${n}`} kind="db" x={cx(n)} y={NODE_Y + 45} size={66} tone={tone(n)} show={main} />
      ))}
      {nodes.map((n) => (
        <Box key={`v${n}-${city[n]}`} x={cx(n)} y={NODE_Y + 120} w={180} h={44} label={`city: ${city[n]}`} mono labelSize="xs" tone={tone(n)} fill="soft" show={main} delay={s === 1 && n === 'L' ? 1.2 : s === 2 && n !== 'L' ? (n === 'F1' ? 1.4 : 1.8) : s === 7 ? 1.6 : 0} />
      ))}
      {nodes.map((n) => (
        <Cells key={`log${n}`} values={logs[n]} keys={logs[n]} x={cx(n) - 96} y={LOG_Y + 70} cell={58} indices={false} highlight={(s === 1 && n === 'L') || s === 2 ? { 2: 'warning' } : {}} show={main} delay={s === 2 && n !== 'L' ? 1.2 : 0} />
      ))}
      <Label x={cx('L')} y={LOG_Y + 165} size="xs" tone="muted" show={s >= 1 && s <= 3} delay={0.6}>
        change log
      </Label>

      {/* step 1: a write goes to the leader */}
      {s === 1 && <Travel key="w" path={[[APP[0] + 42, NODE_Y + 45], [cx('L') - 40, NODE_Y + 45]]} label="city = Pune" size="xs" tone="warning" delay={0.2} duration={0.9} absorb />}
      {/* step 2: the leader streams the log entry */}
      {s === 2 && (['F1', 'F2'] as Node[]).map((n, i) => <Travel key={`st${n}`} path={lead(n)} label="101" size="xs" tone="warning" delay={0.3 + i * 0.3} duration={1} absorb />)}
      {/* step 3: order */}
      <Label x={560} y={705} size="sm" tone="ink" show={s === 3} delay={0.3} wrap={700}>
        Same entries, same order, on every node, so every copy ends in the same state.
      </Label>
      {/* step 4: reads go to followers */}
      {s === 4 && (['F1', 'F2'] as Node[]).map((n, i) => <Travel key={`rd${n}`} path={appTo(n)} label="read" size="xs" tone="success" delay={0.3 + i * 0.35} duration={1.3} absorb />)}
      <Label x={560} y={705} size="sm" tone="success" show={s === 4} delay={1.6}>
        add followers to add read capacity
      </Label>
      {/* steps 5-6: a write sent to a follower */}
      {(s === 5 || s === 6) && <Travel key="bad" path={appTo('F1')} label="write" size="xs" tone="warning" delay={0.3} duration={1.2} absorb />}
      <Box x={cx('F1')} y={705} w={260} h={50} label="rejected: go to leader" labelSize="xs" tone="danger" fill="soft" show={s === 6} delay={1.5} />
      {/* step 7: lag */}
      {s === 7 && <Travel key="lag" path={lead('F2')} until={0.6} label="102" size="xs" tone="warning" delay={0.6} duration={2} />}
      <Label x={560} y={705} size="sm" tone="danger" show={s === 7} delay={1.8}>
        follower 2 is one entry behind: a read there sees Pune
      </Label>

      <Label x={500} y={400} size="md" wrap={820} show={s === 8} delay={0.2}>
        One leader takes every write and streams its change log to followers, which apply it in the same order and serve reads. Followers can lag a little behind.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One writer, many readers',
  steps: [
    { caption: 'Three copies of a database. One is the **leader**: the only one allowed to take writes. The others are **followers**: read-only copies. Each keeps a **change log**, a numbered list of every change it has applied.', duration: 12500 },
    { caption: 'The app writes "city = Pune". The write goes to the **leader**, which applies it and appends it to its log as entry **101**.', duration: 10000 },
    { caption: 'The leader **streams** each new log entry to its followers. Each follower applies entry 101 to its own copy, and now all three say Pune.', duration: 10500 },
    { caption: 'Followers apply entries **in exactly the leader\'s order**. Two changes to the same row applied in a different order would give a different result, so one fixed order keeps every copy identical.', duration: 12000 },
    { caption: 'Reads can go to the followers. A follower used this way is called a **read replica**. Most apps read far more than they write, so adding followers adds read capacity.', duration: 11000 },
    {
      caption: 'By mistake, the app sends a write to follower 1 instead of the leader.',
      duration: 7500,
      checkpoint: {
        prompt: 'The app sends a write to follower 1. What happens?',
        options: ['Follower 1 applies it and tells the leader', 'It is rejected: writes must go to the leader', 'It is copied to every node at once'],
        answer: 1,
        explanation: 'Followers are read-only. If they accepted writes, copies could disagree with no single order of changes.',
      },
    },
    { caption: 'The follower **rejects** it: followers are read-only. Only the leader decides the order of changes; if followers accepted writes too, the copies could disagree.', duration: 10500 },
    { caption: 'Streaming takes a moment. A follower can be slightly behind the leader, called **replication lag**: here follower 2 has not yet applied entry 102, so a read there still sees the old city.', duration: 12000 },
    { caption: 'Interview answer: in leader-follower replication one leader takes every write and streams its change log to followers, which apply it in the same order and serve reads as read replicas. Followers may lag slightly behind.', duration: 12000 },
  ],
  Scene,
});

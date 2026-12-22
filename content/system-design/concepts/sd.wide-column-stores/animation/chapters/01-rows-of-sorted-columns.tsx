'use client';
import { Arrow, Box, Brace, Cells, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   row keys accent · stored columns (cells) ink · column families info
 *   storage nodes info lanes · a write in flight warning · a full scan danger · the good path success
 * Chats, messages and times are illustrative.
 */

type Row = { key: string; y: number; cells: { col: string; val: string; fam: 'm' | 'i' }[] };
const KEY_X = 150;
const COL_X = 320;
const COL_W = 118;
const colX = (i: number) => COL_X + i * (COL_W + 10);
const ROWS: Row[] = [
  { key: 'chat:42', y: 300, cells: [{ col: '10:00', val: 'hi', fam: 'm' }, { col: '10:01', val: 'hey!', fam: 'm' }, { col: '10:05', val: 'lunch?', fam: 'm' }, { col: 'title', val: 'Team', fam: 'i' }] },
  { key: 'chat:7', y: 420, cells: [{ col: '09:12', val: 'ok', fam: 'm' }] },
  { key: 'chat:99', y: 540, cells: [{ col: '11:30', val: 'yo', fam: 'm' }, { col: '11:31', val: 'sup', fam: 'm' }, { col: 'title', val: 'Gym', fam: 'i' }] },
];

// cluster view: three nodes, each holding the rows whose key hashes to it
const LANE_X = [40, 360, 680];
const LANE_W = 290;
const LANE_Y = 190;
const LANE_H = 330;
const NODE_ROWS: { key: string; node: number; y: number; cells: string[] }[] = [
  { key: 'chat:7', node: 0, y: 330, cells: ['m1'] },
  { key: 'chat:42', node: 1, y: 330, cells: ['m1', 'm2', 'm3'] },
  { key: 'chat:99', node: 2, y: 330, cells: ['m1', 'm2'] },
];
const APP: Point = [500, 650];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 2;
  const cluster = s >= 3 && s <= 7;

  return (
    <>
      <SceneTitle sub="a row key, then that row's own sorted columns">Wide-column stores</SceneTitle>

      {/* steps 0-2: the logical layout */}
      {ROWS.map((r, ri) => (
        <Box key={r.key} x={KEY_X} y={r.y} w={150} h={70} label={r.key} mono labelSize="sm" tone="accent" fill="soft" tag={ri === 0 ? 'row key' : undefined} show={table} delay={ri * 0.2} />
      ))}
      {ROWS.flatMap((r) =>
        r.cells.map((cell, i) => (
          <Box
            key={`${r.key}-${cell.col}`}
            x={colX(i) + COL_W / 2}
            y={r.y}
            w={COL_W}
            h={70}
            label={cell.col}
            sub={cell.val}
            mono
            labelSize="sm"
            tone={s === 2 ? (cell.fam === 'm' ? 'info' : 'warning') : 'ink'}
            fill={s === 2 ? 'soft' : 'surface'}
            show={table && s >= 1}
            delay={0.3 + i * 0.15}
          />
        )),
      )}
      <Label x={COL_X + 250} y={640} size="sm" tone="muted" show={s === 1} delay={1.4} wrap={560}>
        No empty slots: chat:7 stores one column, chat:42 stores four.
      </Label>
      <Brace x1={COL_X} x2={colX(2) + COL_W} y={245} flip label="family: messages" tone="info" show={s === 2} delay={0.3} />
      <Label x={COL_X + 4 * (COL_W + 10) - 60} y={197} size="sm" tone="warning" show={s === 2} delay={0.6}>
        family: info
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" show={s === 2} delay={1} wrap={760}>
        Each family is stored together on disk, so reading only messages never touches the info columns.
      </Label>

      {/* steps 3-7: the same rows spread over a cluster */}
      {LANE_X.map((x, n) => (
        <Swimlane
          key={`node-${n}`}
          x={x}
          y={LANE_Y}
          w={LANE_W}
          h={LANE_H}
          title={`node ${'ABC'[n]}`}
          sub={['hash → A', 'hash → B', 'hash → C'][n]}
          tone={s === 7 ? 'danger' : 'info'}
          active={(s === 4 || s === 5) ? n === 1 : s === 7}
          dim={(s === 4 || s === 5) && n !== 1}
          show={cluster}
          delay={n * 0.2}
        />
      ))}
      {NODE_ROWS.map((r) => (
        <Box key={`n-${r.key}`} x={LANE_X[r.node]! + 85} y={r.y} w={130} h={52} label={r.key} mono labelSize="sm" tone="accent" fill="soft" show={cluster} delay={0.6 + r.node * 0.2} />
      ))}
      {NODE_ROWS.map((r) => {
        const cells = r.key === 'chat:42' && s >= 4 ? [...r.cells, 'm4'] : r.cells;
        return (
          <Cells
            key={`c-${r.key}`}
            values={cells}
            keys={cells}
            x={LANE_X[r.node]! + 22}
            y={r.y + 90}
            cell={56}
            indices={false}
            highlight={r.key === 'chat:42' && s === 4 ? { 3: 'warning' } : r.key === 'chat:42' && s === 5 ? { 1: 'success', 2: 'success', 3: 'success' } : {}}
            show={cluster}
            delay={r.key === 'chat:42' && s === 4 ? 1.6 : 0.9}
          />
        );
      })}
      <Label x={500} y={570} size="sm" tone="muted" show={s === 3} delay={1.2} wrap={800}>
        The row key decides the node. A whole row lives together on one node.
      </Label>

      {/* step 4: an append-only write */}
      {s === 4 && <Travel key="w" path={[APP, [505, 470]]} label="chat:42 · m4" tone="warning" delay={0.3} duration={1.2} absorb />}
      <Label x={505} y={575} size="sm" tone="warning" show={s === 4} delay={1.8}>
        appended at the end: no read first
      </Label>

      {/* step 5: read by row key, one node, one sorted slice */}
      {s === 5 && <Travel key="r" path={[APP, [505, 470]]} label="chat:42, latest 3" tone="success" delay={0.3} duration={1.2} absorb />}
      <Label x={505} y={575} size="sm" tone="success" show={s === 5} delay={1.6}>
        one node, one sorted slice
      </Label>

      {/* step 6: the question; step 7: the full scan */}
      <Box x={500} y={660} w={620} h={64} label="all messages sent by alice, in any chat?" labelSize="sm" tone="danger" fill="soft" show={s === 6 || s === 7} />
      {s === 7 &&
        LANE_X.map((x, n) => <Travel key={`scan-${n}`} path={[[500, 625], [x + LANE_W / 2, LANE_Y + LANE_H - 10]]} label="scan" tone="danger" delay={0.3 + n * 0.25} duration={1.1} absorb />)}
      <Label x={500} y={555} size="sm" tone="danger" show={s === 7} delay={1.6}>
        no row key in the question: every node reads everything
      </Label>

      {/* step 8: the summary */}
      <Box x={500} y={330} w={820} h={80} label="design each table around one query" labelSize="md" tone="success" fill="soft" show={s === 8} />
      <Arrow from={[300, 420]} to={[300, 500]} tone="muted" show={s === 8} delay={0.4} />
      <Arrow from={[700, 420]} to={[700, 500]} tone="muted" show={s === 8} delay={0.4} />
      <Box x={300} y={545} w={340} h={80} label="messages_by_chat" sub="row key: chat id" mono labelSize="sm" tone="accent" fill="soft" show={s === 8} delay={0.6} />
      <Box x={700} y={545} w={340} h={80} label="messages_by_user" sub="row key: user id" mono labelSize="sm" tone="accent" fill="soft" show={s === 8} delay={0.8} />
      <Label x={500} y={650} size="sm" tone="muted" show={s === 8} delay={1.2}>
        each message is written twice, once per table
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows of sorted columns',
  steps: [
    { caption: 'A chat app stores billions of messages, and its most common question is "show the latest messages of chat 42". A **wide-column store** is built for exactly this shape. Everything starts from a **row key**, here a chat id.', duration: 11000 },
    { caption: 'Each row holds its own set of **columns**: name–value pairs, kept **sorted by column name**. Here the names are times. Rows do not share a fixed list of columns, so a row stores only the columns it has. That is why the layout is called **sparse**.', duration: 13000 },
    { caption: 'Columns are grouped into **column families**. All the message columns form one family, the chat info another. Each family is stored together on disk, so a read that needs only messages skips the rest.', duration: 11500 },
    { caption: 'The data is spread over a **cluster**: several machines, called **nodes**. The store hashes the row key (turns it into a number) to pick a node, so one whole row lives together on one node.', duration: 12000 },
    { caption: 'A new message arrives for chat 42. The node simply **appends** it: no read first, no rearranging. Writes are cheap, and adding nodes adds write capacity. This is why these stores handle huge write volumes.', duration: 12000 },
    { caption: 'Reading "the latest 3 messages of chat 42" goes to the one node that owns that row key and reads one **sorted slice** of columns. Asking by row key is the fast path.', duration: 11000 },
    {
      caption: 'Now a different question: "all messages sent by alice, in any chat". The table is keyed by chat id, not by user.',
      duration: 9000,
      checkpoint: {
        prompt: 'The table is keyed by chat id. How does the store answer "all messages sent by alice, in any chat"?',
        options: ['It jumps straight to alice\'s messages', 'It reads every row on every node', 'It refuses to store such data'],
        answer: 1,
        explanation: 'Without the row key in the question, the store cannot know which node or row to read, so it scans everything.',
      },
    },
    { caption: 'With no row key in the question, the store cannot know where alice\'s messages are, so **every node scans every row**. Wide-column stores are fast only for questions that start from the row key.', duration: 11500 },
    { caption: 'So you design **one table per query**: a second table keyed by user id, and each message is written to both. Cheap writes make the copy affordable. Interview answer: a wide-column store maps a row key to sparse, sorted columns spread over many nodes; it excels at huge write volumes read by key and range.', duration: 15000 },
  ],
  Scene,
});

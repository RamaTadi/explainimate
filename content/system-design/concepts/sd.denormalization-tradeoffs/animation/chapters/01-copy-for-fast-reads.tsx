'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tables ink · the source of truth (users) info · copied data accent
 *   a read in flight success · a write in flight warning · stale copies danger
 * Users, posts and names are illustrative.
 */

const ROW_H = 54;
const rowY = (top: number, i: number) => top + ROW_H * (i + 1) + ROW_H / 2;

// normalized layout (steps 0-1)
const U_X = 60;
const P_X = 420;
const TOP = 200;
// denormalized layout (steps 2-8)
const W_X = 50;
const S_X = 700;

const POSTS = [
  ['p1', '1', 'hello'],
  ['p2', '2', 'hi all'],
  ['p3', '1', 'lunch?'],
  ['p4', '1', 'gym at 6'],
];
const ANA_ROWS = [0, 2, 3];
const FEED: Point = [500, 690];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const norm = s <= 1;
  const wide = s >= 2 && s <= 6;
  const renamed = s >= 5;
  const nameOf = (i: number) => {
    if (POSTS[i]![1] !== '1') return 'Ben';
    if (s === 6 && i === 3) return 'Ana';
    return renamed ? 'Ana K' : 'Ana';
  };
  const wideRows = POSTS.map((p, i) => [p[0]!, nameOf(i), p[2]!]);
  const wideHi: Record<number, Tone> = s === 5 ? { 0: 'warning', 2: 'warning', 3: 'warning' } : s === 6 ? { 0: 'accent', 2: 'accent', 3: 'danger' } : {};

  return (
    <>
      <SceneTitle sub="store a copy so reads skip the join">Denormalization for reads</SceneTitle>

      {/* normalized: each fact stored once */}
      <Table x={U_X} y={TOP} columns={['id', 'name']} colW={[80, 170]} rowH={ROW_H} label="users" rows={[['1', 'Ana'], ['2', 'Ben']]} highlightRows={s === 1 ? { 0: 'info', 1: 'info' } : {}} show={norm} />
      <Table x={P_X} y={TOP} columns={['id', 'user_id', 'text']} colW={[90, 140, 250]} rowH={ROW_H} label="posts" rows={POSTS} highlightCols={{ 1: 'info' }} show={norm} delay={0.3} />
      {POSTS.map((p, i) => (
        <Arrow key={`fk-${p[0]}`} from={[P_X + 10, rowY(TOP, i)]} to={[U_X + 255, rowY(TOP, p[1] === '1' ? 0 : 1)]} tone="info" bend={0.1} show={norm} delay={0.8 + i * 0.15} />
      ))}
      <Label x={500} y={560} size="sm" tone="muted" show={s === 0} delay={1.2} wrap={760}>
        The name "Ana" is stored once. Posts point to it by user_id.
      </Label>
      {s === 1 && POSTS.map((p, i) => <Travel key={`j-${p[0]}`} path={[[P_X + 10, rowY(TOP, i)], [U_X + 255, rowY(TOP, p[1] === '1' ? 0 : 1)]]} label="join" size="xs" tone="success" delay={0.3 + i * 0.35} duration={0.9} absorb />)}
      <Box x={500} y={600} w={760} h={80} label="feed read = posts + a join to users" sub="if users live on another server: an extra trip per read" labelSize="sm" tone="info" fill="soft" show={s === 1} delay={1.8} />

      {/* denormalized: the name copied into every post row */}
      <Table x={W_X} y={TOP} columns={['id', 'author_name', 'text']} colW={[90, 220, 250]} rowH={ROW_H} label="posts (denormalized)" rows={wideRows} highlightCols={s === 2 ? { 1: 'accent' } : {}} highlightRows={wideHi} show={wide} />
      <Table x={S_X} y={TOP} columns={['id', 'name']} colW={[80, 170]} rowH={ROW_H} label="users" rows={[['1', renamed ? 'Ana K' : 'Ana'], ['2', 'Ben']]} highlightRows={s >= 4 && s <= 6 ? { 0: 'info' } : {}} show={wide} delay={0.2} />

      <Label x={S_X + 125} y={TOP + 200} size="sm" tone="info" show={wide} delay={0.6}>
        source of truth
      </Label>
      {s === 3 && <Travel key="read" path={[FEED, [FEED[0], rowY(TOP, 3) + 40]]} label="read feed" tone="success" delay={0.3} duration={1} absorb />}
      <Label x={500} y={600} size="sm" tone="success" show={s === 3} delay={1.4}>
        one table, no join: everything the feed needs is in the row
      </Label>

      <Box x={815} y={460} w={300} h={64} label="rename: Ana → Ana K" labelSize="sm" tone="warning" fill="soft" show={s === 4 || s === 5} />
      {s === 5 &&
        ANA_ROWS.map((r, k) => <Travel key={`w-${r}`} path={[[700, 460], [W_X + 330, rowY(TOP, r)]]} label="update" size="xs" tone="warning" delay={0.3 + k * 0.35} duration={1} absorb />)}
      <Label x={500} y={600} size="sm" tone="warning" show={s === 5} delay={1.8}>
        1 change in users = 3 changes in posts
      </Label>

      <Box x={500} y={640} w={760} h={84} label="feed now shows two names for the same user" sub="the update stopped before p4" labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={0.6} />

      {/* step 7: when it is worth it */}
      <Table
        x={70}
        y={190}
        columns={['denormalize when…', 'avoid when…']}
        colW={[440, 420]}
        rowH={62}
        rows={[
          ['reads far outnumber writes', 'copied field changes often'],
          ['the join is the slow part', 'copies must always agree'],
          ['copied field rarely changes', 'one value copied everywhere'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={490} size="sm" tone="info" show={s === 7} delay={0.6} wrap={820}>
        Keep one source of truth, and update the copies from it.
      </Label>

      <Label x={500} y={400} size="md" wrap={820} show={s === 8} delay={0.2}>
        Denormalization copies data next to where it is read, so reads skip joins. The price: every write must update every copy, and copies can briefly disagree.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copy for fast reads',
  steps: [
    { caption: 'A **normalized** design stores each fact once. The name "Ana" lives only in `users`; each post points to its author with a `user_id`.', duration: 9500 },
    { caption: 'To show a feed, each post needs its author\'s name, so every read **joins** posts to users. When the tables grow large, or live on different servers, that join becomes the slow part of every read.', duration: 12000 },
    { caption: '**Denormalization** copies the name into every post row: an `author_name` column. The `users` table stays as the **source of truth**, the one place the real value lives.', duration: 11000 },
    { caption: 'Now a feed read touches **one table, with no join**: everything the feed shows is already in the row. Reads get simpler and faster.', duration: 9500 },
    {
      caption: 'Then Ana renames herself to "Ana K". In `users`, that is one row.',
      duration: 8000,
      checkpoint: {
        prompt: 'In the denormalized posts table, how many rows must change when Ana renames herself?',
        options: ['One row', 'Every post Ana wrote', 'None, it updates itself'],
        answer: 1,
        explanation: 'Each of Ana\'s posts holds its own copy of her name, so every one of them must be rewritten.',
      },
    },
    { caption: 'Every post Ana wrote holds its own copy, so **all three rows must be rewritten**. A popular user with a million posts means a million writes for one rename.', duration: 11000 },
    { caption: 'And if that update stops halfway, the copies **disagree**: the feed shows "Ana K" on two posts and "Ana" on the third until someone fixes it.', duration: 10500 },
    { caption: 'So denormalize when reads far outnumber writes and the copied field rarely changes. Keep one source of truth, and update the copies from it, often in the background.', duration: 11000 },
    { caption: 'Interview answer: denormalization stores copies of data where it is read, so reads skip joins. The cost moves to writes: every copy must be updated, and copies can briefly disagree.', duration: 11000 },
  ],
  Scene,
});

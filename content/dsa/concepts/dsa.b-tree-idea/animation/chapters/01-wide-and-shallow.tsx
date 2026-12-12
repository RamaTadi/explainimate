'use client';
import { Arrow, BarChart, Box, Label, SceneTitle, Tree, defineChapter, useLessonClock, type Point, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · nodes read from disk on this search accent · the key found success
 *   the binary tree (many reads) warning · the B-tree (few reads) info
 */

// balanced binary search tree over the same 11 keys, laid out by array-style index
const BIN: Record<number, number> = { 0: 30, 1: 15, 2: 45, 3: 10, 4: 25, 5: 40, 6: 60, 7: 5, 9: 20, 11: 35, 13: 50 };
const BIDX = Object.keys(BIN).map(Number);
const BCX = 245;
const BTOP = 215;
const BTW = 440;
const BGAP = 92;
const BR = 21;
function bpos(i: number): Point {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  const span = BTW / 2 ** d;
  return [BCX - BTW / 2 + span * (k + 0.5), BTOP + d * BGAP];
}
const parent = (i: number) => Math.floor((i - 1) / 2);
const BIN_PATH = [30, 45, 40, 35];

function btree(hl: boolean): TreeNode {
  return {
    id: 'root',
    keys: [20, 40],
    children: [
      { id: 'a', keys: [5, 10, 15] },
      { id: 'b', keys: [25, 30, 35], tone: hl ? 'success' : undefined },
      { id: 'c', keys: [45, 50, 60] },
    ],
  };
}
const TX = 750;
const TY = 260;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const trees = s <= 3;
  const binOn = s === 1 || s === 3;
  const bHit = s === 3;

  return (
    <>
      <SceneTitle sub="many keys per node keeps the tree shallow, so few disk reads">B-trees: wide trees for disks</SceneTitle>

      {trees && (
        <>
          <Label x={BCX} y={160} size="sm" weight={650} tone="warning">binary search tree</Label>
          {BIDX.map((i) =>
            i === 0 ? null : <Arrow key={`e${i}`} from={bpos(parent(i))} to={bpos(i)} head="none" trim={BR} draw={false} tone={binOn && BIN_PATH.includes(BIN[i]!) && BIN_PATH.includes(BIN[parent(i)]!) ? 'accent' : 'faint'} />,
          )}
          {BIDX.map((i) => {
            const v = BIN[i]!;
            const on = binOn && BIN_PATH.includes(v);
            const tone = on ? (v === 35 ? 'success' : 'accent') : 'ink';
            return <Box key={`b${v}`} x={bpos(i)[0]} y={bpos(i)[1]} w={2 * BR} h={2 * BR} radius={BR} label={String(v)} mono labelSize="xs" tone={tone} fill={on ? 'soft' : 'surface'} delay={on ? BIN_PATH.indexOf(v) * 0.45 : 0} />;
          })}
          <Label x={BCX} y={600} size="md" weight={650} tone="warning" show={binOn} delay={1.8}>
            4 disk reads
          </Label>
          <Label x={BCX} y={645} size="xs" tone="muted" show={binOn} delay={1.8}>
            find 35: 30 → 45 → 40 → 35
          </Label>

          <Label x={TX} y={160} size="sm" weight={650} tone="info" show={s >= 2}>B-tree</Label>
          <Tree root={btree(bHit)} x={TX} y={TY} levelGap={150} nodeGap={18} keyW={44} highlight={bHit ? ['root'] : []} highlightEdges={bHit ? [['root', 'b']] : []} show={s >= 2} />
          {['< 20', '20 … 40', '> 40'].map((t, k) => (
            <Label key={t} x={TX + (k - 1) * 150} y={TY + 70} size="xs" mono tone="muted" show={s === 2} delay={0.6 + k * 0.3}>
              {t}
            </Label>
          ))}
          <Label x={TX} y={520} size="sm" tone="info" wrap={440} show={s === 2} delay={1.4}>
            2 keys → 3 children; each child holds the keys between its neighbours
          </Label>
          <Label x={TX} y={520} size="sm" tone="info" wrap={440} show={s === 3} delay={0.8}>
            root: 20 &lt; 35 &lt; 40 → middle child
          </Label>
          <Label x={TX} y={600} size="md" weight={650} tone="info" show={s === 3} delay={1.4}>
            2 disk reads
          </Label>
        </>
      )}

      {s === 4 && (
        <>
          <BarChart
            bars={[
              { label: 'binary tree', value: 20, tone: 'warning' },
              { label: 'B-tree, 100 children', value: 3, tone: 'info' },
            ]}
            x={200}
            y={200}
            w={600}
            h={340}
            max={20}
            format={(v) => `${v} reads`}
          />
          <Label x={500} y={650} size="sm" tone="muted" wrap={860} delay={0.6}>
            1,000,000 keys · illustrative: 2^20 ≈ 1 million, 100^3 = 1 million
          </Label>
        </>
      )}

      {s === 5 && (
        <>
          <Box x={500} y={250} w={300} h={64} label="25 30 35 37" mono labelSize="sm" tone="danger" fill="soft" tag="too many keys" />
          <Arrow from={[500, 286]} to={[500, 374]} tone="muted" />
          <Box x={500} y={410} w={120} h={60} label="30" mono labelSize="sm" tone="accent" fill="soft" delay={0.5} />
          <Label x={580} y={410} anchor="start" size="sm" tone="accent" delay={0.5}>middle key moves up</Label>
          <Box x={360} y={540} w={140} h={60} label="25" mono labelSize="sm" delay={0.8} />
          <Box x={640} y={540} w={140} h={60} label="35 37" mono labelSize="sm" delay={0.8} />
          <Arrow from={[470, 440]} to={[380, 510]} head="none" tone="faint" delay={0.8} />
          <Arrow from={[530, 440]} to={[620, 510]} head="none" tone="faint" delay={0.8} />
          <Label x={500} y={660} size="sm" tone="success" wrap={860} delay={1.2}>
            the tree grows only at the root, so every leaf stays at the same depth
          </Label>
        </>
      )}

      {s === 6 && (
        <>
          <Label x={500} y={260} size="sm" tone="ink" wrap={860}>one node = one disk block, read in a single trip</Label>
          <Label x={500} y={340} size="sm" tone="info" wrap={860} delay={0.4}>database indexes and file systems are B-trees</Label>
          <Label x={500} y={420} size="sm" tone="muted" wrap={860} delay={0.8}>B+ tree: all values in linked leaves, for fast range scans</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>B-tree = a wide, balanced search tree</Label>
          <Label x={500} y={320} size="sm" tone="info" wrap={860}>many sorted keys per node, one more child than keys</Label>
          <Label x={500} y={390} size="sm" tone="accent" wrap={860}>height ≈ log base (children) of n: about 3 to 4 levels</Label>
          <Label x={500} y={460} size="sm" tone="success" wrap={860}>few levels = few slow disk reads per lookup</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>splits push a key up; all leaves stay at the same depth</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Wide and shallow',
  steps: [
    { caption: 'When data lives on **disk**, not in memory, every node you visit is a separate **disk read**, far slower than reading memory. A balanced binary search tree over 11 keys is 4 levels deep.', duration: 10500 },
    { caption: 'Searching it for 35 visits 30 → 45 → 40 → 35: **4 disk reads**. Each node holds one key and offers only two ways down, so the tree is tall.', duration: 9500 },
    { caption: 'A **B-tree** makes nodes **wide**. Each node holds several **sorted keys**, and a node with k keys has k + 1 children. The keys split the range: left of 20, between 20 and 40, right of 40.', duration: 11500 },
    {
      caption: 'Search 35: read the root. 20 < 35 < 40, so go to the **middle** child, read it, and find 35. **2 disk reads** instead of 4.',
      checkpoint: {
        prompt: 'Searching for 35, the root holds [20, 40]. Which child do you read next?',
        options: ['The middle child', 'The left child', 'The right child'],
        answer: 0,
        explanation: '35 is bigger than 20 and smaller than 40, so it can only be in the child between those two keys.',
      },
      duration: 9500,
    },
    { caption: 'The gap grows with size. With a million keys, a binary tree is about 20 levels deep. A B-tree with 100 children per node needs only **3**, because 100 × 100 × 100 = 1,000,000. (Illustrative numbers.)', duration: 12000 },
    { caption: 'B-trees stay **balanced** on their own. When an insert overfills a node, it **splits** in two and pushes its middle key up into the parent. The tree only grows at the root, so every leaf stays at the same depth.', duration: 12000 },
    { caption: 'A node is sized to fill one disk block, so one trip reads many keys at once. That is why database indexes and file systems use B-trees; the common **B+ tree** variant keeps all values in the leaves, linked in order for range scans.', duration: 12500 },
    { caption: 'Interview answer: a B-tree is a balanced search tree whose nodes hold many sorted keys and children. That makes it very shallow, so a lookup needs only a few node reads. On disk each read is slow, which is why databases use B-trees instead of binary trees.', duration: 12500 },
  ],
  Scene,
});

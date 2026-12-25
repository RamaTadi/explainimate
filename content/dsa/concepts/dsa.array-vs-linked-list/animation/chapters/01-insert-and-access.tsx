'use client';
import { Arrow, Box, Brace, Cells, Label, Pointer, SceneTitle, Sweep, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   items ink · the new item 99 accent · items forced to move warning
 *   next pointers muted · the list walker cur info · cheap result success, costly result danger
 */

const AX = 60;
const AY = 245;
const CELL = 80;
const GAP = 6;
const LY = 530;
const LEFT = [60, 225, 390, 555, 720];
const VALUES = [10, 20, 30, 40, 50];
const NEW_L = 130;
const NEW_Y = 655;

function NodeBox({ left, y, value, tone = 'ink', glow }: { left: number; y: number; value: number; tone?: Tone; glow?: boolean }) {
  return (
    <>
      <Box x={left + 37} y={y} w={75} h={64} label={String(value)} mono tone={tone} glow={glow} glowTone={tone} />
      <Box x={left + 97} y={y} w={45} h={64} tone={tone} />
      <Box x={left + 97} y={y} w={10} h={10} radius={5} fill="solid" tone="muted" />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const inserted = s >= 1 && s <= 3;
  const table = s >= 7;

  const arr = inserted ? [10, 99, 20, 30, 40, 50] : VALUES;
  const keys = inserted ? ['a', 'n', 'b', 'c', 'd', 'e'] : ['a', 'b', 'c', 'd', 'e'];
  const arrHl: Record<number, Tone> = inserted ? { 1: 'accent', 2: 'warning', 3: 'warning', 4: 'warning', 5: 'warning' } : s === 5 ? { 3: 'success' } : {};
  const listInsert = s >= 2 && s <= 3;

  return (
    <>
      <SceneTitle sub="same items, opposite strengths">Array vs linked list</SceneTitle>

      {!table && (
        <>
          {/* array lane */}
          <Label x={AX} y={165} anchor="start" size="sm" tone="muted" weight={650}>array: one block, side by side</Label>
          <Cells values={arr} keys={keys} x={AX} y={AY} cell={CELL} gap={GAP} highlight={arrHl} />
          <Label x={640} y={AY - 15} anchor="start" size="sm" mono tone="danger" show={s === 1} delay={1}>4 items shifted</Label>
          <Label x={640} y={AY + 25} anchor="start" size="sm" tone="danger" show={s === 1} delay={1}>O(n)</Label>
          <Pointer x={cellX(AX, 3, CELL, GAP)} y={AY - 48} dir="down" tone="success" length={30} show={s === 5} delay={0.3} />
          <Label x={640} y={AY - 18} anchor="start" size="sm" mono tone="success" show={s === 5} delay={0.6}>start + 3 × size</Label>
          <Label x={640} y={AY + 22} anchor="start" size="sm" tone="success" show={s === 5} delay={0.6}>1 step: O(1)</Label>
          <Brace x1={AX} x2={AX + 5 * (CELL + GAP) - GAP} y={AY + 75} label="neighbours load together" tone="success" show={s === 6} />

          {/* linked list lane */}
          <Label x={AX} y={420} anchor="start" size="sm" tone="muted" weight={650}>linked list: separate nodes, joined by pointers</Label>
          {VALUES.map((v, i) => (
            <NodeBox key={v} left={LEFT[i]!} y={LY} value={v} />
          ))}
          {VALUES.slice(0, -1).map((v, i) => (
            <Arrow key={`a${v}`} from={[LEFT[i]! + 97, LY]} to={[LEFT[i + 1]!, LY]} tone="muted" trim={[8, 4]} show={!(i === 0 && listInsert)} />
          ))}
          <Arrow from={[LEFT[4]! + 97, LY]} to={[LEFT[4]! + 160, LY]} tone="faint" trim={[8, 4]} />
          <Label x={925} y={LY} size="sm" mono tone="faint">None</Label>

          {/* insert 99 after node 10 */}
          {listInsert && <NodeBox left={NEW_L} y={NEW_Y} value={99} tone="accent" />}
          <Arrow from={[NEW_L + 97, NEW_Y]} to={[LEFT[1]! + 37, LY + 32]} tone="accent" trim={[6, 6]} show={listInsert} delay={0.8} />
          <Arrow from={[LEFT[0]! + 97, LY]} to={[NEW_L + 37, NEW_Y - 32]} tone="accent" trim={[8, 6]} show={listInsert} delay={2} />
          <Label x={640} y={NEW_Y - 15} anchor="start" size="sm" tone="success" show={s === 2} delay={2.6}>2 pointer changes</Label>
          <Label x={640} y={NEW_Y + 25} anchor="start" size="sm" tone="success" show={s === 2} delay={2.6}>nothing moves: O(1)</Label>
          <Label x={560} y={NEW_Y} anchor="start" size="sm" tone="warning" wrap={420} show={s === 3}>
            but only if you already hold node 10; finding it is a walk
          </Label>

          {/* reading index 3 in the list */}
          <Sweep values={s === 5 ? [0, 1, 2, 3] : [0]} duration={2.4} delay={0.4} show={s === 5}>
            {(v) => (
              <>
                <Pointer x={LEFT[0]! + 37 + v * (LEFT[1]! - LEFT[0]!)} y={LY + 40} label="cur" tone="info" length={34} />
                <Label x={640} y={NEW_Y + 10} anchor="start" size="sm" mono tone="danger">{`${Math.round(v)} hops: O(n)`}</Label>
              </>
            )}
          </Sweep>
          <Label x={AX} y={NEW_Y + 10} anchor="start" size="sm" tone="danger" wrap={520} show={s === 6}>
            nodes are scattered, and each stores an extra pointer
          </Label>
        </>
      )}

      {/* step 7+: summary table */}
      <Table
        columns={['operation', 'array', 'linked list']}
        colW={[400, 230, 250]}
        rowH={62}
        x={60}
        y={180}
        rows={[
          ['read index i', 'O(1)', 'O(n) walk'],
          ['insert after a held node', 'O(n) shift', 'O(1)'],
          ['insert at the front', 'O(n) shift', 'O(1)'],
          ['append at the end', 'O(1) average', 'O(n) walk'],
          ['memory and cache', 'compact, fast', 'extra pointers'],
        ]}
        highlightRows={{ 0: 'info', 1: 'accent', 2: 'accent' }}
        show={table}
      />
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={table} delay={0.6}>
        default to an array; pick a list for many inserts and removals at ends or known nodes
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Insert and access',
  steps: [
    { caption: 'The same five numbers, stored two ways. An **array** keeps them side by side in one block of memory. A **linked list** keeps each in a separate node that points to the next one.', duration: 9500 },
    { caption: 'Insert 99 at position 1 of the array. To make room, 20, 30, 40 and 50 must each shift one slot right. Every later item moves: **O(n)**.', duration: 9000 },
    { caption: 'In the list, holding node 10: first point the new node at 20, then point 10 at the new node. Two pointer changes and nothing moves: **O(1)**.', duration: 10000 },
    { caption: 'The catch: that O(1) assumes you already hold node 10. To insert at position i you must first walk there, which is O(n). The list wins at the head, or at a node you already have.', duration: 10500 },
    { caption: 'Back to the original five. Now read the item at **index 3** from each structure.', duration: 5500 },
    {
      caption: 'The array computes the address, start + 3 × item size, and jumps straight there: **one step**. The list has no addresses to compute, so `cur` walks from the head: **3 hops**, O(n) in general.',
      checkpoint: {
        prompt: 'How many steps does each structure need to read index 3?',
        options: ['Array 1, list 1', 'Array 1, list 3', 'Array 3, list 3'],
        answer: 1,
        explanation: 'The array finds any index with one calculation. The list can reach node 3 only through nodes 0, 1 and 2: three hops.',
      },
      duration: 11000,
    },
    { caption: 'In practice arrays are faster still. The processor’s **cache**, a small fast memory, loads neighbouring array items together. List nodes are scattered, and each one also stores an extra pointer.', duration: 10000 },
    { caption: 'The trade-off in one table. An array wins at reading by index, appending and memory; a list wins at inserting and removing at the front or at a node you hold.', duration: 9500 },
    { caption: 'Interview answer: arrays give O(1) access but O(n) middle inserts because items shift; linked lists insert in O(1) at a held node but need O(n) to reach an index. Arrays win on memory and cache, so they are the default.', duration: 11000 },
  ],
  Scene,
});

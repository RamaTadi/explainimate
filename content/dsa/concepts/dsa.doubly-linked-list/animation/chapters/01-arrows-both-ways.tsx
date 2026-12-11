'use client';
import { Arrow, Box, CodeBlock, Label, Pointer, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · next arrows muted (top edge) · prev arrows info (bottom edge)
 *   the given node accent · the arrow being changed accent · the slow walk danger
 *   the removed node danger · cost verdicts success / warning
 */

const CODE = 'node.prev.next = node.next\nnode.next.prev = node.prev';
const Y = 300;
const SLOT = [170, 370, 570, 770];
const VAL: Record<string, number> = { n10: 10, n20: 20, n30: 30, n40: 40 };
const OFF = 14; // next arrows run above the middle, prev arrows below

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 6;
  const doubly = s >= 1;

  const order = c.pick<string[]>({ 0: ['n10', 'n20', 'n30', 'n40'], 5: ['n10', 'n20', 'n40'] });
  const x = (id: string) => SLOT[order.indexOf(id)]!;
  // next and prev targets (null = None)
  const nextOf = c.pick<Record<string, string | null>>({ 0: { n10: 'n20', n20: 'n30', n30: 'n40', n40: null }, 3: { n10: 'n20', n20: 'n40', n30: 'n40', n40: null } });
  const prevOf = c.pick<Record<string, string | null>>({ 0: { n10: null, n20: 'n10', n30: 'n20', n40: 'n30' }, 4: { n10: null, n20: 'n10', n30: 'n20', n40: 'n20' } });
  const changed = c.pick<string | null>({ 0: null, 3: 'next-n20', 4: 'prev-n40', 5: null });
  const lastX = x(order[order.length - 1]!);

  const nodeTone = (id: string): Tone => (id === 'n30' && s >= 2 && s <= 4 ? 'accent' : 'ink');

  return (
    <>
      <SceneTitle sub="each node points forward with next and back with prev">Doubly linked list</SceneTitle>

      {!card && (
        <>
          {order.map((id) => (
            <Box key={id} x={x(id)} y={Y} w={100} h={64} label={String(VAL[id])} mono tone={nodeTone(id)} glow={id === 'n30' && s === 2} />
          ))}

          {/* next arrows */}
          {order.map((id) => {
            const to = nextOf[id];
            if (!to || !order.includes(to)) return null;
            const skip = id === 'n20' && to === 'n40' && order.includes('n30');
            const hot = changed === `next-${id}`;
            return <Arrow key={`n-${id}`} from={[x(id) + 50, Y - OFF]} to={[x(to) - 50, Y - OFF]} trim={[2, 4]} bend={skip ? -0.3 : 0} tone={hot ? 'accent' : 'muted'} width={hot ? 'bold' : 'base'} />;
          })}
          {/* prev arrows */}
          {doubly &&
            order.map((id) => {
              const to = prevOf[id];
              if (!to || !order.includes(to)) return null;
              const skip = id === 'n40' && to === 'n20' && order.includes('n30');
              const hot = changed === `prev-${id}`;
              return <Arrow key={`p-${id}`} from={[x(id) - 50, Y + OFF]} to={[x(to) + 50, Y + OFF]} trim={[2, 4]} bend={skip ? -0.3 : 0} tone={hot ? 'accent' : 'info'} width={hot ? 'bold' : 'base'} />;
            })}

          <Arrow from={[lastX + 50, Y - OFF]} to={[lastX + 115, Y - OFF]} tone="faint" trim={[2, 4]} />
          <Label x={lastX + 150} y={Y - OFF} size="xs" mono tone="faint">None</Label>
          <Arrow from={[SLOT[0]! - 50, Y + OFF]} to={[SLOT[0]! - 115, Y + OFF]} tone="faint" trim={[2, 4]} show={doubly} />
          <Label x={SLOT[0]! - 140} y={Y + OFF} size="xs" mono tone="faint" show={doubly}>None</Label>

          <Label x={SLOT[0]! + 50} y={Y - 66} size="sm" tone="muted" show={s === 1}>next →</Label>
          <Label x={SLOT[0]! + 50} y={Y + 70} size="sm" tone="info" show={s === 1}>← prev</Label>

          <Pointer key="node" x={x('n30')} y={Y - 36} dir="down" label="node" tone="accent" length={36} show={order.includes('n30')} />

          {/* singly: the walk to find the node before */}
          {s === 0 && <Travel key="walk" path={[[SLOT[0]!, Y + 70], [SLOT[1]!, Y + 70]]} label="walk from head" tone="danger" duration={2} delay={0.8} />}
          <Label x={500} y={480} size="sm" tone="danger" wrap={820} show={s === 0} delay={1.6}>
            singly: arrows go forward only, so finding the node before 30 means walking from the head, O(n)
          </Label>

          <CodeBlock x={180} y={450} w={640} code={CODE} highlight={c.pick<number[]>({ 0: [], 3: [1], 4: [2], 5: [] })} focus show={s >= 3} />
          <Label x={500} y={600} size="sm" tone="success" wrap={820} show={s === 5} delay={0.4}>
            two assignments, no walk: O(1)
          </Label>
        </>
      )}

      {card && (
        <>
          <Box x={500} y={430} w={840} h={400} fill="surface" tone="ink" />
          <Label x={130} y={290} anchor="start" size="sm" tone="success" weight={650}>gains</Label>
          <Label x={130} y={340} anchor="start" size="sm" tone="ink">unlink a node you hold: O(1), no walk</Label>
          <Label x={130} y={385} anchor="start" size="sm" tone="ink">walk forwards or backwards; O(1) at both ends</Label>
          <Label x={130} y={460} anchor="start" size="sm" tone="warning" weight={650}>costs</Label>
          <Label x={130} y={510} anchor="start" size="sm" tone="ink">one extra pointer per node: more memory</Label>
          <Label x={130} y={555} anchor="start" size="sm" tone="ink">every insert or delete updates twice the pointers</Label>
          <Label x={130} y={600} anchor="start" size="sm" tone="info">used by: LRU cache, double-ended queue</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Arrows both ways',
  steps: [
    { caption: 'A singly linked list `10 → 20 → 30 → 40`, and we hold only the node 30. To unlink it we must change the node **before** it, but arrows only go forward, so we walk from the head: **O(n)**.', duration: 10500 },
    { caption: 'A **doubly linked list** gives every node a second pointer, `prev`, to the node before it. The first node\'s `prev` and the last node\'s `next` are `None`.', duration: 9000 },
    {
      caption: 'Again we hold only `node`, the 30. This time it knows both neighbours directly.',
      checkpoint: {
        prompt: 'To unlink node 30, how many arrows must change?',
        options: ['One: 20.next', 'Two: 20.next and 40.prev', 'All of them'],
        answer: 1,
        explanation: 'The neighbour before must skip forward to 40, and the neighbour after must skip back to 20. Two assignments.',
      },
      duration: 6500,
    },
    { caption: '`node.prev.next = node.next`: the node before (20) now points forward to 40, skipping 30.', duration: 7000 },
    { caption: '`node.next.prev = node.prev`: the node after (40) now points back to 20. Both directions skip 30.', duration: 7000 },
    { caption: 'Nothing points to 30 any more, so it drops out: `10 ⇄ 20 ⇄ 40`. Two assignments and no walk: **O(1)**.', duration: 7500 },
    { caption: 'The price: an extra pointer in every node, and twice the updates on every insert and delete. It pays off when you remove from the middle or work at both ends, as in an **LRU (least recently used) cache**.', duration: 11000 },
    { caption: 'Interview answer: a doubly linked list adds `prev` to every node, so a node you hold can be unlinked in O(1) by connecting its two neighbours. It costs an extra pointer per node and more updates.', duration: 9500 },
  ],
  Scene,
});

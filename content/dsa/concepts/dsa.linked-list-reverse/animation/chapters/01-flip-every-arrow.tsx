'use client';
import { Arrow, Box, CodeBlock, Label, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · next arrows muted, the arrow just flipped accent
 *   prev info · curr accent · nxt warning (all three are pointers above the row)
 *   the reversed part success at the end
 */

const CODE = 'prev, curr = None, head\nwhile curr:\n    nxt = curr.next\n    curr.next = prev\n    prev = curr\n    curr = nxt\nreturn prev';

const Y = 270;
const XS = [250, 420, 590, 760];
const NONE_L = 105;
const NONE_R = 905;

// Pointer positions by step: node index 0..3, -1 = None on the left, 4 = None on the right, null = hidden.
type Ptr = number | null;
interface State { flipped: number; prev: Ptr; curr: Ptr; nxt: Ptr; hl: number[]; just: number | null }
const STATES: Record<number, State> = {
  0: { flipped: 0, prev: null, curr: null, nxt: null, hl: [], just: null },
  1: { flipped: 0, prev: -1, curr: 0, nxt: null, hl: [1], just: null },
  2: { flipped: 0, prev: -1, curr: 0, nxt: 1, hl: [3], just: null },
  3: { flipped: 1, prev: -1, curr: 0, nxt: 1, hl: [4], just: 0 },
  4: { flipped: 1, prev: 0, curr: 1, nxt: null, hl: [5, 6], just: null },
  5: { flipped: 2, prev: 1, curr: 2, nxt: null, hl: [3, 4, 5, 6], just: 1 },
  6: { flipped: 3, prev: 2, curr: 3, nxt: null, hl: [3, 4, 5, 6], just: 2 },
  7: { flipped: 4, prev: 3, curr: 4, nxt: null, hl: [2], just: 3 },
  8: { flipped: 4, prev: null, curr: null, nxt: null, hl: [7], just: null },
  9: { flipped: 4, prev: null, curr: null, nxt: null, hl: [], just: null },
};

const px = (p: number) => (p < 0 ? NONE_L : p > 3 ? NONE_R : XS[p]! - 20);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATES);
  const done = s >= 8;

  return (
    <>
      <SceneTitle sub="three pointers walk the list once, flipping each next arrow">Reverse a linked list</SceneTitle>

      {XS.map((x, i) => {
        const tone: Tone = done ? 'success' : i < st.flipped ? 'info' : 'ink';
        return (
          <g key={i}>
            <Box x={x - 20} y={Y} w={76} h={64} label={String(i + 1)} mono tone={tone} glow={st.just === i} glowTone="accent" />
            <Box x={x + 38} y={Y} w={40} h={64} tone={tone} />
            <Box x={x + 38} y={Y} w={12} h={12} radius={6} fill="solid" tone="muted" />
          </g>
        );
      })}

      {/* next arrows: forward along the top edge, flipped ones dip below the row */}
      {XS.map((x, i) => {
        const flipped = i < st.flipped;
        const from: [number, number] = flipped ? [x + 38, Y + 32] : [x + 38, Y];
        const to: [number, number] = flipped
          ? i === 0 ? [NONE_L + 10, Y + 30] : [XS[i - 1]! - 20, Y + 32]
          : i === 3 ? [NONE_R - 40, Y] : [XS[i + 1]! - 58, Y];
        return <Arrow key={i} from={from} to={to} trim={flipped ? [4, 4] : [8, 4]} bend={flipped ? -0.3 : 0} tone={st.just === i ? 'accent' : flipped ? 'info' : 'muted'} width={st.just === i ? 'bold' : 'base'} />;
      })}
      <Label x={NONE_L} y={Y} size="sm" mono tone="faint">None</Label>
      <Label x={NONE_R} y={Y} size="sm" mono tone="faint" show={s < 8}>None</Label>

      {st.prev !== null && <Pointer key="prev" x={px(st.prev)} y={Y - 36} dir="down" label="prev" tone="info" length={36} />}
      {st.curr !== null && <Pointer key="curr" x={px(st.curr)} y={Y - 36} dir="down" label="curr" tone="accent" length={36} />}
      {st.nxt !== null && <Pointer key="nxt" x={px(st.nxt)} y={Y - 36} dir="down" label="nxt" tone="warning" length={36} />}
      {s === 0 && <Pointer key="head0" x={XS[0]! - 20} y={Y + 36} dir="up" label="head" tone="muted" length={36} />}
      {done && <Pointer key="head1" x={XS[3]! - 20} y={Y - 36} dir="down" label="new head = prev" tone="success" length={36} />}

      <CodeBlock x={60} y={430} w={440} lineH={40} code={CODE} highlight={st.hl} focus show={s < 9} />

      <Label x={745} y={520} size="sm" tone="warning" wrap={400} show={s === 2} delay={0.4}>
        bookmark the rest of the list before touching curr.next
      </Label>
      <Label x={745} y={520} size="sm" tone="accent" wrap={400} show={s === 3} delay={0.4}>
        node 1 now points back to None: it will be the new tail
      </Label>
      <Label x={745} y={520} size="sm" tone="muted" wrap={400} show={s === 4}>
        the blue part is already reversed
      </Label>
      <Label x={745} y={520} size="sm" tone="muted" wrap={400} show={s === 5 || s === 6}>
        same four lines, one arrow flipped per loop
      </Label>
      <Label x={745} y={520} size="sm" tone="muted" wrap={400} show={s === 7}>
        curr is None: the loop ends
      </Label>
      <Label x={745} y={520} size="sm" tone="success" wrap={400} show={s === 8} delay={0.4}>
        4 → 3 → 2 → 1 → None
      </Label>
      <Label x={745} y={600} size="sm" tone="success" wrap={400} show={s === 8} delay={0.8}>
        O(n) time, O(1) extra space
      </Label>
      <Label x={500} y={560} size="md" tone="success" weight={650} wrap={820} show={s >= 9} delay={0.3}>
        save nxt, flip, step forward; return prev
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Flip every arrow',
  steps: [
    { caption: 'Reverse `1 → 2 → 3 → 4` in place. We will not create new nodes. We walk the list once and **flip every `next` arrow** to point backwards.', duration: 8500 },
    { caption: 'Start with `prev = None` and `curr = head`. `prev` will be the front of the part already reversed, which is empty so far.', duration: 8000 },
    { caption: '`nxt = curr.next` bookmarks node 2. We need it, because we are about to overwrite `curr.next`.', duration: 7000 },
    {
      caption: '`curr.next = prev` flips node 1 to point at `None`. The old head becomes the new tail. Node 2 is still reachable through `nxt`.',
      checkpoint: {
        prompt: 'We are about to set curr.next = prev. If we had not saved nxt first, could we still reach node 2?',
        options: ['Yes, through head', 'No, curr.next was the only reference to it'],
        answer: 1,
        explanation: 'head is node 1, whose next is being overwritten. Without the nxt bookmark, nodes 2, 3 and 4 would be lost.',
      },
      duration: 9000,
    },
    { caption: '`prev = curr`, then `curr = nxt`: both step forward one node. The order matters: move `prev` first, or the flipped node is lost.', duration: 8500 },
    { caption: 'Next loop: bookmark 3, flip node 2 to point at 1, step forward. The reversed part grows by one node.', duration: 7500 },
    { caption: 'Again for node 3: it now points at 2.', duration: 5000 },
    { caption: 'Node 4 flips to point at 3, and `curr` steps onto `None`. `while curr` is false, so the loop stops.', duration: 7500 },
    { caption: '`prev` sits on node 4, the old last node, so **return `prev`** as the new head: `4 → 3 → 2 → 1`. One pass, three pointers: **O(n) time, O(1) extra space**.', duration: 10000 },
    { caption: 'Interview answer: walk with `prev`, `curr` and `nxt`; save `nxt`, flip `curr.next` to `prev`, then step forward. When `curr` is `None`, `prev` is the new head.', duration: 8500 },
  ],
  Scene,
});

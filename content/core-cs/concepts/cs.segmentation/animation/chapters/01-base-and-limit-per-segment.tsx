'use client';
import { Box, Label, Pointer, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   code segment info · heap segment accent · stack segment success
 *   an address in flight warning · refused / gaps danger · segment table ink
 */

interface Seg {
  id: 'code' | 'heap' | 'stack';
  base: number;
  limit: number;
  rights: string;
  tone: Tone;
}
const SEGS: Seg[] = [
  { id: 'code', base: 2000, limit: 1200, rights: 'r-x', tone: 'info' },
  { id: 'heap', base: 6000, limit: 800, rights: 'rw-', tone: 'accent' },
  { id: 'stack', base: 4000, limit: 500, rights: 'rw-', tone: 'success' },
];
const LOGICAL_Y = { code: 325, heap: 475, stack: 590 };
const RAM = { x: 880, top: 180, h: 480, w: 130 };
const ry = (a: number) => RAM.top + (a / 10000) * RAM.h;
const TABLE = { x: 290, y: 230, rowH: 54 };
const rowY = (i: number) => TABLE.y + TABLE.rowH * (i + 1) + TABLE.rowH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const placed = s >= 1;
  const translate = s === 2;
  const fault = s === 3;
  const rights = s === 4;
  const gaps = s === 5;

  if (s >= 6)
    return (
      <>
        <SceneTitle sub="variable-size pieces that follow the program">Segmentation</SceneTitle>
        <Table
          x={100}
          y={200}
          columns={['', 'paging', 'segmentation']}
          colW={[370, 190, 240]}
          rowH={62}
          rows={[
            ['piece size', 'fixed', 'variable'],
            ['follows program parts', 'no', 'yes'],
            ['external fragmentation', 'no', 'yes'],
            ['internal fragmentation', 'a little', 'no'],
          ]}
          highlightCols={{ 2: 'accent' }}
        />
        <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.2}>
          Address = (segment, offset). Check offset &lt; limit, then add the base.
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="variable-size pieces that follow the program">Segmentation</SceneTitle>

      {/* the program's own view: one segment per part */}
      <Swimlane x={20} y={160} w={240} h={520} title="program parts" tone="ink" />
      {SEGS.map((g) => (
        <Box key={`l${g.id}`} x={140} y={LOGICAL_Y[g.id]} w={190} h={g.limit * 0.13} label={g.id} sub={`${g.limit} long`} labelSize="sm" tone={g.tone} fill="soft" glow={(translate && g.id === 'stack') || (fault && g.id === 'heap') || (rights && g.id === 'code')} glowTone={fault || rights ? 'danger' : 'warning'} />
      ))}

      {/* the segment table */}
      <Table
        x={TABLE.x}
        y={TABLE.y}
        columns={['segment', 'base', 'limit', 'rights']}
        colW={[120, 90, 95, 105]}
        rowH={TABLE.rowH}
        rows={SEGS.map((g) => [g.id, g.base, g.limit, g.rights])}
        highlightRows={translate ? { 2: 'warning' } : fault ? { 1: 'danger' } : rights ? { 0: 'danger' } : {}}
        label="segment table"
        show={placed}
      />

      {/* physical RAM 0..9999 (illustrative) */}
      <Label x={RAM.x} y={RAM.top - 24} size="sm">physical RAM</Label>
      <Box x={RAM.x} y={RAM.top + RAM.h / 2} w={RAM.w} h={RAM.h} fill="none" tone="faint" />
      {SEGS.map((g, i) => (
        <Box key={`r${g.id}`} x={RAM.x} y={(ry(g.base) + ry(g.base + g.limit)) / 2} w={RAM.w} h={ry(g.base + g.limit) - ry(g.base)} label={g.id} labelSize="xs" tone={g.tone} fill="soft" show={placed} delay={s === 1 ? 0.4 + i * 0.3 : 0} />
      ))}
      {['0', '5000', '9999'].map((a) => (
        <Label key={a} x={RAM.x - RAM.w / 2 - 10} y={ry(Number(a))} size="xs" tone="faint" mono anchor="end">
          {a}
        </Label>
      ))}
      {(
        [
          [0, 2000],
          [3200, 4000],
          [4500, 6000],
          [6800, 10000],
        ] as const
      ).map(([a, b]) => (
        <Box key={`g${a}`} x={RAM.x} y={(ry(a) + ry(b)) / 2} w={RAM.w - 16} h={ry(b) - ry(a) - 8} tone="danger" fill="none" dashed show={gaps} />
      ))}

      {/* translation of (stack, 120) */}
      <Box x={500} y={510} w={300} h={56} label={fault ? '(heap, 900)' : '(stack, 120)'} mono labelSize="sm" tone="warning" fill="soft" show={translate || fault} />
      {translate && <Travel key="t" path={[[500, 480], [500, rowY(2)]]} label="look up" size="xs" tone="warning" absorb duration={0.8} delay={0.3} />}
      <Label x={500} y={590} size="sm" mono tone="success" show={translate} delay={1.2}>
        120 &lt; 500 → 4000 + 120 = 4120
      </Label>
      {translate && <Travel key="p" path={[[650, 590], [RAM.x - RAM.w / 2, ry(4120)]]} label="4120" size="xs" tone="success" absorb duration={0.9} delay={2} />}
      <Pointer x={RAM.x - RAM.w / 2 - 4} y={ry(4120)} dir="right" length={20} label="4120" tone="success" show={translate} delay={2.8} />

      {/* fault */}
      <Label x={500} y={590} size="sm" mono tone="danger" show={fault} delay={0.8}>
        900 ≥ 800 → trap
      </Label>
      <Label x={500} y={640} size="sm" tone="danger" show={fault} delay={1.4}>
        the OS ends it: segmentation fault
      </Label>

      {/* rights */}
      <Label x={500} y={530} size="sm" tone="danger" wrap={380} show={rights} delay={0.3}>
        write to code? rights are r-x (read, run): trap
      </Label>

      <Label x={500} y={530} size="sm" tone="danger" wrap={380} show={gaps} delay={0.3}>
        segments differ in size, so free RAM ends up in odd-sized gaps
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Base and limit per segment',
  steps: [
    { caption: 'A program has natural parts: its **code**, its **heap** (where objects live) and its **stack** (function calls and locals). Each part is a different size. **Segmentation** gives each part its own block of memory, a **segment**.', duration: 13000, notes: 'All addresses and sizes are small illustrative numbers.' },
    { caption: 'Each segment goes into RAM as one unbroken block, wherever it fits. A **segment table** records each one\'s **base** (where it starts in RAM), its **limit** (its length) and its **rights** (what the program may do there).', duration: 13000 },
    { caption: 'An address names a segment and an **offset**, the distance into it: `(stack, 120)`. The hardware looks up the stack row, checks 120 < 500, then adds the base: 4000 + 120 = **4120**.', duration: 13000 },
    {
      caption: 'Now `(heap, 900)`. The heap is only 800 long, so 900 fails the limit check. The hardware raises a **trap**, a forced jump into the OS, which usually ends the program: a **segmentation fault**.',
      duration: 12500,
      checkpoint: {
        prompt: 'The heap segment has base 6000 and limit 800. What happens with the address (heap, 900)?',
        options: ['It reaches physical 6900', 'It wraps around to 6100', 'The limit check fails and the OS is called'],
        answer: 2,
        explanation: 'The offset must be smaller than the limit. 900 ≥ 800, so the hardware never adds the base; it traps into the OS instead. That is where the name "segmentation fault" comes from.',
      },
    },
    { caption: 'Because segments follow program parts, rights fit naturally: code is read-and-run only, so a bug that tries to write into code also traps. Sharing a whole code segment between processes is just as easy.', duration: 12000 },
    { caption: 'The downside: segments have different sizes. As programs start and stop, free RAM breaks into odd-sized **gaps** between segments, and a big segment may not fit in any of them: **external fragmentation**.', duration: 12500 },
    { caption: 'Compared with paging: pages are fixed-size and ignore program parts, so there is no external fragmentation, only a little waste inside the last page. That is why most modern systems rely on paging.', duration: 12000 },
    { caption: 'The interview answer: segmentation splits memory into variable-size segments like code, heap and stack. A segment table gives each a base and limit; the hardware checks offset < limit, then adds the base. It suffers external fragmentation, unlike paging.', duration: 12000 },
  ],
  Scene,
});

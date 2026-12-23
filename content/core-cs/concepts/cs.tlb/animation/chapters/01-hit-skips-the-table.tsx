'use client';
import { Box, Counter, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   CPU / process A accent · TLB info · page table in RAM ink
 *   a request in flight warning · hit success · miss / flush danger
 */

const PT_ROWS: [number, number][] = [
  [0, 2],
  [1, 7],
  [2, 0],
  [3, 6],
  [4, 1],
  [5, 3],
];
const PT = { x: 705, y: 260, rowH: 50 };
const ptRow = (p: number) => PT.y + PT.rowH * (p + 1) + PT.rowH / 2;
const CPU: [number, number] = [110, 330];
const TLB = { x: 300, y: 340 };

interface S {
  page: number | null;
  tlb: [number, number][];
  kind: 'none' | 'miss' | 'hit' | 'flush';
  trips: number;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick<S>({
    0: { page: 2, tlb: [], kind: 'none', trips: 0 },
    1: { page: null, tlb: [], kind: 'none', trips: 0 },
    2: { page: 2, tlb: [[2, 0]], kind: 'miss', trips: 1 },
    3: { page: 2, tlb: [[2, 0]], kind: 'hit', trips: 1 },
    4: { page: 5, tlb: [[2, 0], [5, 3]], kind: 'miss', trips: 2 },
    5: { page: 2, tlb: [[2, 0], [5, 3]], kind: 'hit', trips: 2 },
    7: { page: null, tlb: [], kind: 'flush', trips: 2 },
  });
  const frame = st.page === null ? null : (PT_ROWS[st.page]?.[1] ?? null);
  const newest = st.tlb[st.tlb.length - 1] ?? [0, 0];
  const miss = st.kind === 'miss';
  const hit = st.kind === 'hit';
  const notFault = s === 6;
  // during a miss, the new TLB row only appears once the answer has come back
  const tlbRows = miss ? st.tlb.slice(0, -1) : st.tlb;

  if (s === 8)
    return (
      <>
        <SceneTitle sub="a cache of recent translations">TLB</SceneTitle>
        <Box x={265} y={320} w={440} h={130} label="hit" sub="frame from the TLB, no table read" tone="success" fill="soft" />
        <Box x={735} y={320} w={440} h={130} label="miss" sub="walk the page table, fill the TLB" tone="danger" fill="soft" delay={0.3} />
        <Label x={500} y={470} size="sm" tone="muted" wrap={820} delay={0.7}>
          Locality makes hits the norm. A TLB miss is not a page fault: the page is still in RAM.
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="a cache of recent translations">TLB</SceneTitle>

      <NetNode kind="cpu" x={CPU[0]} y={CPU[1]} label="CPU" sub={s === 7 ? 'now process B' : 'process A'} tone={s === 7 ? 'info' : 'accent'} />
      <Label x={CPU[0]} y={460} size="sm" mono tone="warning" show={st.page !== null}>
        {`page ${st.page}`}
      </Label>

      {/* the MMU with its TLB */}
      <Swimlane x={190} y={160} w={420} h={330} title="MMU" tone="ink" dim={s === 0} />
      <Table x={TLB.x} y={TLB.y - 40} columns={['page', 'frame']} colW={[100, 100]} rowH={50} rows={tlbRows} rowKeys={tlbRows.map((r) => r[0])} highlightRows={hit ? { [tlbRows.findIndex((r) => r[0] === st.page)]: 'success' } : {}} label="TLB" show={s >= 1 && s !== 7} />
      {miss && (
        <g key={`fill${s}`}>
          <Box x={TLB.x + 100} y={TLB.y - 40 + 50 * (tlbRows.length + 1) + 25} w={200} h={46} tone="info" fill="soft" delay={2.5} />
          <Label x={TLB.x + 14} y={TLB.y - 40 + 50 * (tlbRows.length + 1) + 25} size="sm" mono anchor="start" delay={2.5}>
            {String(newest[0])}
          </Label>
          <Label x={TLB.x + 114} y={TLB.y - 40 + 50 * (tlbRows.length + 1) + 25} size="sm" mono anchor="start" delay={2.5}>
            {String(newest[1])}
          </Label>
        </g>
      )}
      <Label x={400} y={455} size="xs" tone="faint" show={s === 1}>
        tiny, very fast, starts empty
      </Label>
      <Box x={400} y={340} w={300} h={90} label="TLB flushed" sub="A's translations are wrong for B" tone="danger" fill="soft" show={s === 7} delay={0.4} />

      {/* the page table in RAM */}
      <Swimlane x={640} y={160} w={340} h={520} title="RAM" tone="muted" />
      <Table x={PT.x} y={PT.y} columns={['page', 'frame']} colW={[110, 120]} rowH={PT.rowH} rows={PT_ROWS} highlightRows={(miss || s === 0) && st.page !== null ? { [st.page]: 'warning' } : {}} label="page table" />

      {/* traffic */}
      {s === 0 && <Travel key="w0" path={[[CPU[0] + 60, CPU[1]], [PT.x, ptRow(2)]]} label="read entry" size="xs" tone="warning" duration={1.2} delay={0.3} />}
      {s >= 2 && s <= 5 && <Travel key={`q${s}`} path={[[CPU[0] + 60, CPU[1]], [TLB.x - 20, CPU[1]]]} label={`page ${st.page}?`} size="xs" tone="warning" absorb duration={0.7} delay={0.2} />}
      {miss && st.page !== null && <Travel key={`walk${s}`} path={[[TLB.x + 200, CPU[1]], [PT.x, ptRow(st.page)]]} label="miss: walk" size="xs" tone="danger" absorb duration={0.9} delay={1} />}
      {miss && st.page !== null && <Travel key={`back${s}`} path={[[PT.x, ptRow(st.page)], [TLB.x + 200, TLB.y + 50 * tlbRows.length + 35]]} label={`frame ${frame}`} size="xs" tone="info" absorb duration={0.9} delay={1.8} />}
      <Label x={400} y={560} size="sm" tone="success" show={hit && !notFault} delay={0.9}>
        {`hit: frame ${frame}, no page-table read`}
      </Label>
      <Label x={400} y={560} size="sm" tone="danger" show={miss} delay={2.6}>
        {`miss: one extra RAM trip, now cached`}
      </Label>

      {/* page-table reads so far */}
      <Counter x={400} y={640} value={st.trips} size="lg" tone="danger" label="page-table reads" show={s >= 2 && s <= 5} />
      <Label x={400} y={660} size="sm" tone="muted" wrap={400} show={s === 0} delay={1.4}>
        two RAM trips per access: the entry, then the data
      </Label>

      {/* TLB miss vs page fault */}
      <Box x={400} y={570} w={440} h={70} label="TLB miss" sub="page is in RAM: just read the table" tone="info" fill="soft" show={notFault} />
      <Box x={400} y={655} w={440} h={70} label="page fault" sub="page not in RAM: OS loads it from disk" tone="danger" fill="soft" show={notFault} delay={0.4} />
    </>
  );
}

export default defineChapter({
  title: 'A hit skips the page table',
  steps: [
    { caption: 'The page table lives in **RAM**. So to load one byte, the MMU (memory management unit) would first read the page-table entry from RAM, then read the data: **two** RAM trips for every access.', duration: 12000, notes: 'Pages, frames and TLB size are illustrative. On some CPUs the OS, not the hardware, walks the table on a miss.' },
    { caption: 'The fix is the **TLB** (translation lookaside buffer): a tiny, very fast cache inside the MMU that remembers recent translations, page → frame. It starts empty.', duration: 10500 },
    { caption: 'The CPU needs page 2. The MMU checks the TLB first: **miss**. It walks the page table in RAM, gets frame 0, and saves 2 → 0 in the TLB.', duration: 12500 },
    {
      caption: 'The next instruction touches page 2 again. The TLB has it: **hit**. Frame 0 comes back at once and the page table is not read at all.',
      duration: 11000,
      checkpoint: {
        prompt: 'The CPU touches page 2 again. Does the MMU read the page table in RAM?',
        options: ['Yes, every access reads the page table', 'No: the TLB already holds 2 → 0', 'Only if page 2 was written'],
        answer: 1,
        explanation: 'The translation was cached on the previous miss. A TLB hit gives the frame directly, so the page-table read is skipped.',
      },
    },
    { caption: 'Page 5 is new: another miss, another page-table read, and 5 → 3 joins the TLB.', duration: 9000 },
    { caption: 'Back to page 2: hit. Programs show **locality**: they reuse the same few pages again and again (a loop\'s code, the stack), so even a small TLB answers almost every lookup.', duration: 12000 },
    { caption: 'Careful: a **TLB miss is not a page fault**. On a miss the page is still in RAM; only the shortcut was missing. A page fault means the page is not in RAM at all, and the OS must load it from disk.', duration: 13000 },
    { caption: 'The CPU switches to process B, which has its **own** page table, so A\'s cached translations are wrong for B. The TLB is flushed (or each entry is tagged with its process). B starts with misses.', duration: 12500 },
    { caption: 'The interview answer: the TLB is a small, fast cache of page → frame translations in the MMU. A hit skips the page table; a miss walks it and fills the TLB. Locality makes hits the norm.', duration: 11000 },
  ],
  Scene,
});

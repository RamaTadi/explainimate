'use client';
import { Arrow, Box, Label, NetNode, Pointer, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process A accent · process B info · MMU ink
 *   a logical address in flight warning · physical address success · refused danger
 */

const RAM = { x: 760, top: 180, h: 480, w: 170 };
const ry = (addr: number) => RAM.top + (addr / 10000) * RAM.h;
const CPU: [number, number] = [130, 330];
const MMU = { x: 440, y: 400 };

interface Run {
  who: 'A' | 'B';
  base: number;
  logical: number;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const run = c.pick<Run>({ 0: { who: 'A', base: 4000, logical: 100 }, 2: { who: 'B', base: 7000, logical: 100 }, 3: { who: 'A', base: 4000, logical: 1200 }, 4: { who: 'A', base: 4000, logical: 100 } });
  const tone = run.who === 'A' ? 'accent' : 'info';
  const refused = s === 3;
  const physical = run.base + run.logical;
  const showPhys = (s >= 1 && s <= 2) || s === 4;
  const paging = s === 5;

  if (s === 6)
    return (
      <>
        <SceneTitle sub="what the program says vs where it really is">Logical vs physical address</SceneTitle>
        <Box x={260} y={330} w={400} h={150} label="logical address" sub="used by the program, counted from 0" tone="warning" fill="soft" />
        <Box x={740} y={330} w={400} h={150} label="physical address" sub="the real location in RAM" tone="success" fill="soft" delay={0.3} />
        <Arrow from={[460, 330]} to={[540, 330]} label="MMU" tone="ink" delay={0.6} />
        <Label x={500} y={520} size="sm" tone="muted" wrap={820} delay={0.9}>
          translates every access (base + offset, or a page-table lookup) and traps anything outside the process
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="what the program says vs where it really is">Logical vs physical address</SceneTitle>

      <NetNode kind="cpu" x={CPU[0]} y={CPU[1]} label="CPU" sub={`running ${run.who}`} tone={tone} />
      <Label x={CPU[0]} y={470} size="sm" mono tone="warning" show={!paging}>
        {`load ${run.logical}`}
      </Label>
      <Label x={CPU[0]} y={510} size="xs" tone="faint" show={!paging}>
        logical address
      </Label>

      {/* the MMU with its two registers */}
      <Swimlane x={MMU.x - 150} y={250} w={300} h={330} title="MMU" sub="hardware, CPU to RAM" tone="ink" active={s <= 3 || s === 4} />
      {!paging && (
        <>
          <Box x={MMU.x} y={370} w={240} h={56} label={`base  ${run.base}`} mono labelSize="sm" tone={tone} fill="soft" glow={s === 1 || s === 2} glowTone={tone} />
          <Box x={MMU.x} y={445} w={240} h={56} label="limit 1000" mono labelSize="sm" tone={tone} fill="soft" glow={refused} glowTone="danger" />
          <Label x={MMU.x} y={530} size="sm" mono tone={refused ? 'danger' : 'success'} show={s >= 1 && s !== 4} delay={1.1}>
            {refused ? '1200 ≥ 1000: trap!' : `${run.logical} + ${run.base} = ${physical}`}
          </Label>
        </>
      )}
      {paging && (
        <>
          <Box x={MMU.x} y={375} w={250} h={50} label="logical 2345" mono labelSize="sm" tone="warning" fill="soft" />
          <Box x={MMU.x} y={445} w={250} h={50} label="page 2 | 345" mono labelSize="sm" tone="ink" fill="soft" delay={0.5} />
          <Box x={MMU.x} y={515} w={250} h={50} label="frame 6 | 345" mono labelSize="sm" tone="success" fill="soft" delay={1.1} />
          <Label x={MMU.x} y={620} size="xs" tone="faint" delay={0.5}>
            page table: page 2 is in frame 6
          </Label>
        </>
      )}

      {/* addresses in flight */}
      {s <= 3 && <Travel key={`l${s}`} path={[[CPU[0] + 60, CPU[1]], [MMU.x - 150, CPU[1] + 40]]} label={String(run.logical)} size="xs" tone="warning" absorb duration={0.9} delay={0.2} />}
      {(s === 1 || s === 2) && <Travel key={`p${s}`} path={[[MMU.x + 150, 400], [RAM.x - RAM.w / 2, ry(physical)]]} label={String(physical)} size="xs" tone="success" absorb duration={0.9} delay={1.3} />}
      {refused && <Travel key="trap" path={[[MMU.x, 580], [MMU.x, 660]]} label="trap to OS" size="xs" tone="danger" duration={0.8} delay={1.4} />}

      {/* physical RAM, addresses 0 to 9999 (illustrative) */}
      <Label x={RAM.x} y={RAM.top - 24} size="sm" tone="ink">physical RAM</Label>
      <Box x={RAM.x} y={RAM.top + RAM.h / 2} w={RAM.w} h={RAM.h} fill="none" tone="faint" />
      <Box x={RAM.x} y={(ry(0) + ry(1000)) / 2} w={RAM.w} h={ry(1000) - ry(0)} label="OS" labelSize="sm" tone="faint" fill="soft" />
      <Box x={RAM.x} y={(ry(4000) + ry(5000)) / 2} w={RAM.w} h={ry(5000) - ry(4000)} label="A: 4000–4999" labelSize="xs" tone="accent" fill="soft" glow={run.who === 'A' && !paging} glowTone="accent" />
      <Box x={RAM.x} y={(ry(7000) + ry(8000)) / 2} w={RAM.w} h={ry(8000) - ry(7000)} label="B: 7000–7999" labelSize="xs" tone="info" fill="soft" glow={run.who === 'B' && !paging} glowTone="info" />
      {['0', '5000', '9999'].map((a) => (
        <Label key={a} x={RAM.x - RAM.w / 2 - 12} y={ry(Number(a))} size="xs" tone="faint" mono anchor="end">
          {a}
        </Label>
      ))}
      <Pointer x={RAM.x + RAM.w / 2 + 4} y={ry(physical)} dir="left" length={34} label={String(physical)} tone="success" show={showPhys && !paging} delay={s === 4 ? 0 : 2.1} />
      <Pointer x={RAM.x + RAM.w / 2 + 4} y={ry(6345)} dir="left" length={34} label="6345" tone="success" show={paging} delay={1.6} />
      <Label x={320} y={640} size="sm" tone="success" show={s === 4} wrap={560}>
        relocation: move A, change only the base
      </Label>
      <Label x={320} y={690} size="sm" tone="danger" show={s === 4} delay={0.4} wrap={560}>
        protection: the limit fences A in
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The MMU translates every address',
  steps: [
    { caption: 'The CPU runs program A, which loads from address 100. That is a **logical address**: counted from the start of A\'s own memory, as if A had memory to itself starting at 0. It does not say where A really sits in RAM.', duration: 13000, notes: 'All addresses and sizes in this lesson are small illustrative numbers.' },
    { caption: 'Every address first passes through the **MMU** (memory management unit), hardware between the CPU and RAM. It holds A\'s **base**, 4000: where A starts in RAM. 100 + 4000 = 4100, the **physical address**: the real spot in RAM.', duration: 13500 },
    {
      caption: 'The OS switches to program B and loads B\'s base, 7000, into the MMU. B also loads from address 100, and lands at 7100. Same logical address, different memory.',
      duration: 12000,
      checkpoint: {
        prompt: 'Program B (base 7000) also loads from logical address 100. Which physical address does it reach?',
        options: ['100', '4100, the same as A', '7100'],
        answer: 2,
        explanation: 'The MMU adds the running process\'s own base. B\'s base is 7000, so 100 becomes 7100. A and B can both say "100" and never touch each other\'s memory.',
      },
    },
    { caption: 'Back on A, a bug asks for address 1200. The MMU first checks the **limit**: A\'s memory is only 1000 long, and 1200 ≥ 1000. It refuses and raises a **trap**, a forced jump into the OS, which usually ends A with an error.', duration: 13500 },
    { caption: 'That is what the split buys. **Relocation**: the OS can put A anywhere and only changes the base. **Protection**: a process cannot even name memory outside its own range.', duration: 11000 },
    { caption: 'With paging the MMU does the same job, just per page. Logical 2345 (pages of 1000, illustrative) is page 2, offset 345. The page table says page 2 is in frame 6, so the physical address is 6345.', duration: 13000 },
    { caption: 'The interview answer: a logical address is what the program uses, counted from 0 in its own memory; a physical address is the real RAM location. The MMU translates every access and traps anything outside the process.', duration: 11000 },
  ],
  Scene,
});

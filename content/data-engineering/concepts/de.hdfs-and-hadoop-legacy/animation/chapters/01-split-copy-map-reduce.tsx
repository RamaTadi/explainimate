'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   machines ink lanes · blocks info (main copy) / faint (extra copies) · NameNode muted
 *   map output warning (pairs in flight) · reduce results success · failure danger · today accent
 */

const M = [1, 2, 3, 4];
const LX = (m: number) => 50 + (m - 1) * 235;
const LW = 210;
const LY = 290;
const LH = 300;
const cx = (m: number) => LX(m) + LW / 2;
const slotY = (k: number) => LY + 105 + k * 54;
/** machine m holds blocks m, m-1, m-2 (wrapping), so every block has three copies */
const held = (m: number) => [0, 1, 2].map((k) => ((m - 1 - k + 4) % 4) + 1);
const PAIRS: Record<number, string> = { 1: 'Pune 10\nDelhi 5', 2: 'Pune 7\nGoa 3', 3: 'Delhi 8\nPune 2', 4: 'Goa 4\nDelhi 1' };
const REDUCE = [
  { k: 'Pune', sum: '19', parts: '10 + 7 + 2', x: 220 },
  { k: 'Delhi', sum: '14', parts: '5 + 8 + 1', x: 500 },
  { k: 'Goa', sum: '7', parts: '3 + 4', x: 780 },
];
const RY = 680;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cluster = s >= 1 && s <= 5;
  const down = s === 3;

  return (
    <>
      <SceneTitle sub="store huge files on many ordinary machines, then process them where they sit">Hadoop: HDFS + MapReduce</SceneTitle>

      {/* the file, split into blocks */}
      <Box x={500} y={200} w={340} h={64} label="sales.log" sub="too big for one machine" mono tone="ink" fill="surface" show={s === 0} />
      {M.map((b) => (
        <Box key={`blk-${b}`} x={cx(b)} y={s === 0 ? 360 : 200} w={120} h={50} label={`B${b}`} mono labelSize="sm" tone="info" fill="soft" show={s <= 1} delay={s === 0 ? 0.8 + b * 0.15 : 0} />
      ))}
      <Label x={500} y={450} size="sm" tone="muted" show={s === 0} delay={1.6}>
        HDFS splits it into large blocks
      </Label>

      {/* the machines */}
      {M.map((m) => (
        <Swimlane key={`m-${m}`} x={LX(m)} y={LY} w={LW} h={LH} title={`machine ${m}`} sub={down && m === 2 ? 'down' : undefined} tone={down && m === 2 ? 'danger' : 'ink'} active={(s === 4 || s === 5) || (down && m === 2)} dim={down && m === 2 ? false : undefined} show={cluster} delay={s === 1 ? (m - 1) * 0.1 : 0} />
      ))}
      {M.flatMap((m) =>
        held(m).map((b, k) => (
          <Box key={`c-${m}-${b}`} x={cx(m)} y={slotY(k)} w={150} h={44} label={`B${b}`} mono labelSize="sm" tone={down && m === 2 ? 'danger' : k === 0 ? 'info' : 'faint'} fill={k === 0 ? 'soft' : 'surface'} show={cluster && !(s >= 4 && k > 0)} delay={s === 1 ? 0.9 + k * 0.5 + m * 0.08 : 0} opacity={down && m === 2 ? 0.35 : 1} glow={down && m !== 2 && b === 2} glowTone="success" />
        )),
      )}
      {s === 1 && M.flatMap((b) => [0, 1, 2].map((k) => <Travel key={`t-${b}-${k}`} path={[[cx(b), 225], [cx(((b - 1 + k) % 4) + 1), slotY(k) - 22]]} label={`B${b}`} tone="info" delay={0.2 + k * 0.5} duration={0.7} absorb />))}

      {/* NameNode */}
      <Box x={500} y={185} w={820} h={110} tone="muted" fill="surface" show={s === 2 || s === 3}>
        <Label y={-26} size="sm" weight={650}>NameNode: the map of where every block lives</Label>
        <Label y={18} size="sm" mono tone="muted">B1 → m1 m2 m3 · B2 → m2 m3 m4 · ...</Label>
      </Box>
      <Label x={500} y={630} size="sm" tone="success" show={down} delay={0.8}>
        B2 still lives on machines 3 and 4: nothing lost
      </Label>

      {/* map: code goes to the data */}
      {s === 4 && M.map((m) => <Travel key={`code-${m}`} path={[[500, 170], [cx(m), 170], [cx(m), slotY(0) - 24]]} label="map code" tone="accent" delay={0.2 + m * 0.15} duration={1} absorb />)}
      <Label x={500} y={200} size="sm" tone="accent" show={s === 4} delay={0.2}>
        the code travels to the data
      </Label>
      {M.map((m) => (
        <Label key={`p-${m}`} x={cx(m)} y={slotY(1) + 25} size="sm" mono tone="warning" show={s === 4 || s === 5} delay={s === 4 ? 1.6 + m * 0.1 : 0}>
          {PAIRS[m]!}
        </Label>
      ))}

      {/* shuffle + reduce */}
      {REDUCE.map((r, i) => (
        <Box key={r.k} x={r.x} y={RY} w={240} h={84} label={`${r.k} = ${r.sum}`} sub={r.parts} mono labelSize="sm" tone="success" fill="soft" show={s === 5} delay={1.6 + i * 0.2} />
      ))}
      {s === 5 &&
        REDUCE.flatMap((r, i) =>
          M.filter((m) => PAIRS[m]!.includes(r.k)).map((m, j) => <Travel key={`sh-${r.k}-${m}`} path={[[cx(m), LY + LH - 10], [r.x, RY - 42]]} label={r.k} delay={0.2 + i * 0.25 + j * 0.1} duration={1} absorb />),
        )}
      <Label x={500} y={200} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.2}>
        shuffle: same key to the same machine, then reduce (results go to disk between steps)
      </Label>

      {/* then and now */}
      <Table
        x={60}
        y={170}
        columns={['', 'Hadoop era', 'today, usually']}
        colW={[180, 340, 380]}
        rowH={64}
        rows={[
          ['storage', 'HDFS on cluster disks', 'object storage (S3)'],
          ['processing', 'MapReduce, via disk', 'Spark, in memory'],
          ['to grow', 'add whole servers', 'grow storage or compute'],
          ...(s === 7 ? [['files', 'folders on own disks', 'flat keys, managed']] : []),
        ]}
        highlightRows={s === 7 ? { 3: 'info' } : {}}
        highlightCols={{ 2: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={590} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.5}>
        The idea survives: split the data, work on pieces in parallel, combine the results.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split, copy, map, reduce',
  steps: [
    { caption: 'A sales log is too big for one machine. **Hadoop** stores and processes it on a **cluster**: many ordinary machines working together. Its file system, **HDFS**, first splits the file into large **blocks**.', duration: 10000 },
    { caption: 'Each block is copied to **three** different machines. Machine 1 holds B1, B4 and B3; every machine holds a mix. The bright copy is the main one; the faint ones are spares.', duration: 10000 },
    { caption: 'A master server, the **NameNode**, keeps the map of which machine holds which block. Programs ask it where to find a block, then read from that machine directly.', duration: 9000 },
    {
      caption: 'Machine 2 dies. Its blocks are gone from it, but every block still has copies elsewhere: B2 lives on machines 3 and 4. HDFS then makes new copies to get back to three.',
      duration: 10000,
      checkpoint: {
        prompt: 'Machine 2 dies, taking its copies of B2, B1 and B4 with it. Is any part of the file lost?',
        options: ['Yes, B2 is gone', 'No, every block has copies on other machines'],
        answer: 1,
        explanation: 'Each block lives on three machines, so losing one machine still leaves two copies of everything.',
      },
    },
    { caption: 'Now **MapReduce** totals sales per city (with machine 2 replaced). **Map**: the small map program is sent to each machine, which reads its own block and emits pairs like `(Pune, 10)`.', duration: 10500 },
    { caption: '**Shuffle**: every pair with the same key goes to the same place. **Reduce**: each group is combined, so Pune\'s 10, 7 and 2 become 19. Between steps, MapReduce writes results to disk.', duration: 10500 },
    { caption: 'Why it is legacy: disk between every step makes long jobs slow, and storage and compute share machines, so more disk means more servers. Today files usually live in **object storage** and **Spark** does the processing.', duration: 11000 },
    { caption: 'Interview answer: Hadoop stores huge files in HDFS as copied blocks across machines and processes them with MapReduce: map where the data lives, shuffle by key, reduce. Object storage and Spark replace it today; HDFS has real folders on your own disks, S3 has flat keys and is managed for you.', duration: 12000 },
  ],
  Scene,
});

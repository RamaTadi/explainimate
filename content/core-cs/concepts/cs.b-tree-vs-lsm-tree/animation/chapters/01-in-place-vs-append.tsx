'use client';
import { Box, Cells, Label, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   memory lane info · disk lane ink · B-tree pages accent
 *   writes in flight warning · newest version success · stale versions / tombstones danger
 * Keys look like 7:a, meaning key 7 with value a; 7:b is a newer value for the same key.
 */

const CELL = 70;
const MEM_X = 330;
const LOG_X = 200;
const SST1_X = 80;
const SST2_X = 560;
const MEM_Y = 255;
const LOG_Y = 450;
const SST_Y = 590;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lsm = s >= 2 && s <= 5;

  // memtable contents per step
  const mem: (string | null)[] = s === 2 ? ['3:x', '7:a', '9:y'] : s === 3 ? ['1:p', '5:q', '7:b'] : [null, null, null];
  const memKeys = s === 2 ? ['m3', 'm7a', 'm9'] : s === 3 ? ['m1', 'm5', 'm7b'] : ['e0', 'e1', 'e2'];
  const log: string[] = s === 2 ? ['7:a', '3:x', '9:y'] : s >= 3 ? ['7:a', '3:x', '9:y', '5:q', '7:b', '1:p'] : [];

  const sst1Hl: Record<number, Tone> = s === 4 ? { 1: 'danger' } : {};
  const sst2Hl: Record<number, Tone> = s === 4 ? { 2: 'success' } : {};

  return (
    <>
      <SceneTitle sub="when a value changes: overwrite it, or write a new version?">B-tree vs LSM tree</SceneTitle>

      {/* step 0: the two ideas */}
      <Box x={260} y={330} w={420} h={130} label="B-tree engine" sub="update the page in place" labelSize="md" tone="accent" fill="soft" show={s === 0} delay={0.3} />
      <Box x={740} y={330} w={420} h={130} label="LSM tree" sub="append now, merge sorted files later" labelSize="md" tone="info" fill="soft" show={s === 0} delay={0.9} />
      <Label x={740} y={440} size="xs" tone="muted" show={s === 0} delay={1.4}>
        LSM = log-structured merge
      </Label>

      {/* step 1: B-tree in-place update */}
      <Swimlane x={30} y={150} w={940} h={170} title="memory" tone="info" show={s === 1} />
      <Swimlane x={30} y={340} w={940} h={300} title="disk: B+ tree pages" tone="ink" show={s === 1} />
      <Cells values={['1-4', '5-8', '9-12', '13-16', '17-20', '21-24']} x={150} y={480} cell={100} gap={22} indices={false} highlight={{ 1: 'accent' }} show={s === 1} />
      <Box x={500} y={240} w={220} h={70} label="page 5-8" sub="7 changed here" labelSize="sm" tone="accent" fill="soft" show={s === 1} delay={1.4} />
      {s === 1 && <Travel key="up" path={[[cellX(150, 1, 100, 22), 430], [500, 280]]} label="read page" size="xs" tone="warning" absorb duration={1.2} delay={0.3} />}
      {s === 1 && <Travel key="down" path={[[500, 280], [cellX(150, 1, 100, 22), 430]]} label="write whole page back" size="xs" tone="warning" absorb duration={1.2} delay={2.4} />}
      <Label x={500} y={590} size="sm" tone="muted" wrap={860} show={s === 1} delay={3.4}>
        one small change = rewrite a whole page at its own spot on disk (a random write)
      </Label>
      <Label x={500} y={690} size="sm" tone="success" show={s === 1} delay={4}>
        reads stay simple: one path from root to leaf
      </Label>

      {/* steps 2-5: LSM */}
      <Swimlane x={30} y={150} w={940} h={190} title="memory" tone="info" show={lsm} />
      <Swimlane x={30} y={355} w={940} h={385} title="disk" tone="ink" show={lsm} />
      <Cells values={mem} keys={memKeys} x={MEM_X} y={MEM_Y} cell={CELL} indices={false} label="memtable (kept sorted)" highlight={s === 4 ? {} : {}} show={lsm && s <= 4} stagger={0.4} delay={s === 2 || s === 3 ? 0.8 : 0} />
      <Cells values={log} x={LOG_X} y={LOG_Y} cell={58} gap={4} indices={false} label="log (append-only, for crash recovery)" show={lsm && s <= 3} stagger={0.4} delay={0.3} />
      {s === 2 && <Travel key="w" path={[[870, 200], [cellX(MEM_X, 1, CELL), MEM_Y - 30]]} label="write 7:a, 3:x, 9:y" size="xs" tone="warning" absorb duration={1} delay={0.2} />}

      <Cells values={['3:x', '7:a', '9:y']} keys={['s3', 's7a', 's9']} x={SST1_X} y={SST_Y} cell={CELL} indices={false} label="file 1 (older)" highlight={sst1Hl} dim={s === 4 ? [0, 2] : []} show={s >= 2 && s <= 4} delay={s === 2 ? 3 : 0} />
      {s === 2 && <Travel key="f1" path={[[cellX(MEM_X, 1, CELL), MEM_Y + 40], [cellX(SST1_X, 1, CELL), SST_Y - 40]]} label="flush: one sequential write" size="xs" tone="warning" absorb duration={1.2} delay={2} />}
      <Cells values={['1:p', '5:q', '7:b']} keys={['s1', 's5', 's7b']} x={SST2_X} y={SST_Y} cell={CELL} indices={false} label="file 2 (newer)" highlight={sst2Hl} dim={s === 4 ? [0, 1] : []} show={s >= 3 && s <= 4} delay={s === 3 ? 3 : 0} />
      {s === 3 && <Travel key="f2" path={[[cellX(MEM_X, 1, CELL), MEM_Y + 40], [cellX(SST2_X, 1, CELL), SST_Y - 40]]} label="flush" size="xs" tone="warning" absorb duration={1.2} delay={2} />}
      <Label x={500} y={705} size="sm" tone="muted" show={s === 2 || s === 3} delay={3.4}>
        sorted files are never changed again
      </Label>

      {/* step 4: read key 7 */}
      {s === 4 && <Travel key="r" path={[[870, 200], [cellX(MEM_X, 1, CELL), MEM_Y - 40], [cellX(SST2_X, 2, CELL), SST_Y - 40]]} label="get 7" size="xs" tone="warning" absorb duration={2.2} delay={0.3} />}
      <Label x={cellX(MEM_X, 1, CELL)} y={MEM_Y + 60} size="xs" tone="muted" show={s === 4} delay={0.9}>
        memtable: not here
      </Label>
      <Label x={cellX(SST2_X, 2, CELL)} y={SST_Y + 60} size="sm" tone="success" show={s === 4} delay={2.6}>
        newest file: 7:b, stop
      </Label>
      <Label x={cellX(SST1_X, 1, CELL)} y={SST_Y + 60} size="sm" tone="danger" show={s === 4} delay={3}>
        7:a is stale
      </Label>
      <Label x={500} y={712} size="xs" tone="faint" wrap={880} show={s === 4} delay={3.6}>
        a Bloom filter per file says &quot;definitely not here&quot;, so most files are skipped
      </Label>

      {/* step 5: compaction */}
      <Cells values={['1:p', '3:x', '5:q', '7:b', '9:y']} x={310} y={SST_Y} cell={CELL} indices={false} label="merged file" highlight={{ 3: 'success' }} show={s === 5} delay={1.6} stagger={0.3} />
      <Box x={500} y={460} w={840} h={64} label="compaction: merge files, keep newest 7, drop 7:a and tombstones" labelSize="sm" tone="info" fill="soft" show={s === 5} delay={0.3} />
      <Label x={500} y={690} size="sm" tone="danger" wrap={860} show={s === 5} delay={2.8}>
        the same data is rewritten again (write amplification) and needs spare space meanwhile
      </Label>

      {/* step 6: trade-offs */}
      <Table
        x={40}
        y={180}
        columns={['', 'B-tree', 'LSM tree']}
        colW={[230, 330, 360]}
        rowH={60}
        rows={[
          ['a write', 'random page rewrite', 'memtable, then flush'],
          ['a read', 'one root-to-leaf path', 'memtable, then files'],
          ['background', 'little', 'compaction'],
          ['good for', 'reads, mixed, ranges', 'heavy writes'],
          ['examples', 'PostgreSQL, InnoDB', 'Cassandra, RocksDB'],
        ]}
        show={s === 6}
        stagger={0.3}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        B-tree: overwrite pages in place, simple reads, a random write per change. LSM: buffer in memory, flush sorted files sequentially, merge later; fast writes, costlier reads and compaction.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Update in place, or append and merge',
  steps: [
    { caption: 'A **storage engine** puts a database\'s data on disk. Two designs: a **B-tree** overwrites data where it lives; an **LSM tree** (log-structured merge tree) writes new versions somewhere new and tidies up later.', duration: 11500 },
    { caption: '**B-tree**: to change key 7, read the **page** that holds it into memory, change it, and write the **whole page back** to its own spot on disk. Every change is a random page write, but reads stay a single root-to-leaf path.', duration: 14000 },
    { caption: '**LSM**: each write is appended to a **log** (only for crash recovery) and inserted into the **memtable**, a sorted table in memory. When the memtable fills, it is written out as one **sorted file** in a single sequential write.', duration: 14000 },
    { caption: 'New writes fill a fresh memtable, including a **new value for key 7**, and flush as file 2. Files are never changed again, so key 7 now exists **twice** on disk.', duration: 11500 },
    {
      caption: 'Read key 7: check the memtable, then files from **newest to oldest**, and stop at the first hit. File 2 says `7:b`, so that is the answer; `7:a` is stale. A **Bloom filter** per file lets most files be skipped.',
      duration: 14000,
      checkpoint: {
        prompt: 'Key 7 is in file 1 as 7:a and in the newer file 2 as 7:b. What does a read of key 7 return?',
        options: ['7:a, the first file written', '7:b, from the newest file', 'Both values'],
        answer: 1,
        explanation: 'Reads search from newest to oldest and stop at the first match, because the newest version wins.',
      },
    },
    { caption: '**Compaction** runs in the background: merge files into one, keep only the newest version of each key, drop deleted ones (marked by **tombstones**). It rewrites data again, called **write amplification**.', duration: 13000 },
    { caption: 'The trade-off. LSM turns many small random writes into few big sequential ones, so it suits **write-heavy** work. B-trees give simpler, more predictable **reads** and range scans.', duration: 12000 },
    { caption: 'The interview answer: a B-tree updates pages in place, giving simple reads but a random write per change. An LSM tree buffers writes in a memtable and flushes immutable sorted files sequentially; writes are fast, while reads check several files and compaction costs background work.', duration: 13000 },
  ],
  Scene,
});

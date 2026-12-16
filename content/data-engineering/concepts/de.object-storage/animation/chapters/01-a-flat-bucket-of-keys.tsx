'use client';
import { Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   file system muted · bucket info · program ink · requests in flight warning
 *   the key or prefix being used accent · replaced / new objects success
 */

const TREE = [
  { t: 'data/', d: 0 },
  { t: 'orders/', d: 1 },
  { t: '2026-12-16.csv', d: 2 },
  { t: '2026-12-17.csv', d: 2 },
  { t: 'clicks/', d: 1 },
  { t: 'part-0.json', d: 2 },
];
const FS = { x: 40, y: 150, w: 360, h: 380 };
const BK = { x: 430, y: 150, w: 540, h: 380 };
const PROG: Point = [700, 650];
const UP: Point[] = [[PROG[0], PROG[1] - 45], [PROG[0], BK.y + BK.h + 5]];
const DOWN: Point[] = [[PROG[0] + 30, BK.y + BK.h + 5], [PROG[0] + 30, PROG[1] - 45]];

type Row = [string, string];
const BASE: Row[] = [
  ['raw/orders/2026-12-16.csv', '1 GB'],
  ['raw/orders/2026-12-17.csv', '0.9 GB'],
  ['raw/clicks/part-0.json', '40 MB'],
];
const NEW: Row = ['raw/orders/2026-12-18.csv', '1.1 GB'];

function rows(s: number): Row[] {
  if (s <= 1) return BASE;
  if (s === 5) return [...BASE, NEW].map(([k, v]) => [k.replace('raw/', 'land/'), v]);
  return [...BASE, NEW];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const r = rows(s);
  const hl: Record<number, 'accent' | 'success'> = s === 2 ? { 3: 'success' } : s === 3 ? { 0: 'accent', 1: 'accent', 3: 'accent' } : s === 4 ? { 0: 'success' } : s === 5 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : {};

  return (
    <>
      <SceneTitle sub="whole objects in a flat bucket, found by key">Object storage</SceneTitle>

      {/* the familiar file system */}
      <Swimlane {...FS} title="file system" sub="a tree of real folders" tone="muted" active={s === 0} dim={s >= 1} show={lanes && s <= 1} />
      {TREE.map((n, i) => (
        <Label key={n.t} x={70 + n.d * 34} y={250 + i * 42} anchor="start" size="sm" mono tone={n.t.endsWith('/') ? 'muted' : 'ink'} show={lanes && s <= 1} delay={s === 0 ? i * 0.1 : 0} opacity={s >= 1 ? 0.4 : 1}>
          {n.t}
        </Label>
      ))}
      <Label x={220} y={600} size="sm" tone="muted" wrap={360} show={s === 0} delay={0.8}>
        open a file, change one line in place; rename a folder in one step
      </Label>

      {/* the bucket */}
      <Swimlane {...BK} title="bucket: lake" sub="one flat list of keys" tone="info" active={s >= 1 && s <= 5} show={lanes && s >= 1} />
      <Table x={450} y={250} columns={['key', 'size']} colW={[400, 110]} rowH={46} rows={lanes && s >= 1 ? r : []} rowKeys={r.map((_, i) => i)} highlightRows={hl} show={lanes && s >= 1} delay={s === 1 ? 0.4 : 0} />
      <Label x={700} y={505} size="xs" tone="faint" show={lanes && s >= 1} delay={0.6}>
        sizes are illustrative
      </Label>
      <Label x={220} y={600} size="sm" tone="info" wrap={360} show={s === 1} delay={1}>
        the slashes are just characters in a key: no folders exist
      </Label>

      {/* the program talking to the bucket */}
      <NetNode kind="server" x={PROG[0]} y={PROG[1]} size={72} label="program" tone="ink" show={s >= 2 && s <= 5} />
      {s === 2 && <Travel key="put" path={UP} label="PUT raw/orders/2026-12-18.csv" delay={0.3} duration={1} absorb />}
      {s === 3 && <Travel key="list" path={UP} label="LIST raw/orders/" delay={0.3} duration={1} absorb />}
      {s === 3 && <Travel key="ans" path={DOWN} label="3 keys" tone="accent" delay={1.6} duration={1} absorb />}
      <Label x={220} y={620} size="sm" tone="accent" wrap={360} show={s === 3} delay={2}>
        a &quot;folder&quot; is only a shared prefix
      </Label>
      {s === 4 && <Travel key="fix" path={UP} label="PUT whole 1 GB again" delay={0.3} duration={1.4} absorb glow />}
      <Label x={220} y={620} size="sm" tone="success" wrap={360} show={s === 4} delay={1.8}>
        fixing one row = upload a complete new object
      </Label>
      {s === 5 && [0, 1, 2, 3].map((i) => <Travel key={`cp-${i}`} path={UP} label={i % 2 ? 'DELETE old key' : 'COPY to land/'} delay={0.2 + i * 0.5} duration={0.9} absorb />)}
      <Label x={220} y={620} size="sm" tone="success" wrap={360} show={s === 5} delay={1}>
        renaming raw/ to land/ = copy + delete every object
      </Label>

      {/* step 6: why lakes use it */}
      <Table
        x={60}
        y={170}
        columns={['', 'file system', 'object storage']}
        colW={[230, 310, 360]}
        rowH={58}
        rows={[
          ['layout', 'tree of folders', 'flat keys in a bucket'],
          ['change data', 'edit in place', 'replace whole object'],
          ['rename folder', 'one quick step', 'copy + delete each'],
          ['size limit', 'the disks you own', 'practically none'],
          ['readers', 'mostly one machine', 'many, over network'],
        ]}
        highlightRows={{ 3: 'success', 4: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.5}>
        Cheap, durable (copies on several machines) and shared: the foundation of a data lake.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A flat bucket of keys',
  steps: [
    { caption: 'On a laptop, files live in a **tree of real folders**. You can open a file and change one line in place, or rename a folder in one quick step.', duration: 8500 },
    { caption: '**Object storage** works differently. A **bucket** (a named container) holds a flat list of **objects**: whole blobs of bytes, each found by a string **key**. The slashes in a key are just characters.', duration: 10500 },
    { caption: 'A program talks to the bucket over the network with simple calls. **PUT** uploads a whole object under a key; here a new day of orders arrives as `raw/orders/2026-12-18.csv`.', duration: 9500 },
    { caption: '**LIST** with the prefix `raw/orders/` returns every key that starts with it. That is all a "folder" is: a shared prefix that tools draw as a folder. **GET** then fetches one object by its key.', duration: 10500 },
    {
      caption: 'One row in the 1 GB object is wrong. There is no "edit in place": the program uploads a **complete new object** that replaces the old one under the same key.',
      duration: 10000,
      checkpoint: {
        prompt: 'One row inside the 1 GB object `raw/orders/2026-12-16.csv` is wrong. How do you fix it?',
        options: ['Edit those bytes in place', 'Write a whole new object that replaces it'],
        answer: 1,
        explanation: 'Objects are written whole. Changing any part means uploading a complete new version.',
      },
    },
    { caption: 'The same rule makes renames slow: moving `raw/` to `land/` means **copying every object** to a new key and deleting the old one. With millions of objects, that is millions of calls.', duration: 10000 },
    { caption: 'In exchange, object storage is cheap, practically unlimited, keeps copies on several machines, and lets many machines read at once. Interview answer: immutable objects in a flat bucket, addressed by key; folders are only prefixes.', duration: 11500 },
  ],
  Scene,
});

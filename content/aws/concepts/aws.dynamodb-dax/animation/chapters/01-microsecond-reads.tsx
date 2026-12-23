'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app and its reads info · DAX and cache hits success · the DynamoDB table ink
 *   a miss and table trips warning · writes accent · what DAX cannot help danger
 * Read rates and timings are illustrative.
 */

const Y = 540;
const APP: Point = [150, Y];
const DAX: Point = [500, Y];
const TBL: Point = [850, Y];
const appToDax: Point[] = [[APP[0] + 50, Y - 14], [DAX[0] - 50, Y - 14]];
const daxToApp: Point[] = [[DAX[0] - 50, Y + 14], [APP[0] + 50, Y + 14]];
const daxToTbl: Point[] = [[DAX[0] + 50, Y - 14], [TBL[0] - 50, Y - 14]];
const tblToDax: Point[] = [[TBL[0] - 50, Y + 14], [DAX[0] + 50, Y + 14]];
const appToTbl: Point[] = [[APP[0] + 50, Y], [TBL[0] - 50, Y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const hasDax = s >= 1 && diagram;
  const copy = s === 2 || s === 3 ? 'p7: price 20' : s >= 4 && s <= 5 ? 'p7: price 18' : 'empty';

  return (
    <>
      <SceneTitle sub="a DynamoDB-compatible cache in front of the table">DAX</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={Y} size={90} tone="info" label="app" sub={hasDax ? 'DAX client' : 'DynamoDB client'} show={diagram} />
      <NetNode kind="db" x={TBL[0]} y={Y} size={90} tone="ink" label="DynamoDB table" show={diagram} />
      <NetNode kind="cache" x={DAX[0]} y={Y} size={90} tone="success" label="DAX cluster" sub="in memory" glow={s === 1 || s === 3} show={hasDax} />
      <Box key={copy} x={DAX[0]} y={Y - 105} w={250} h={48} label={copy} mono labelSize="xs" tone={copy === 'empty' ? 'faint' : s === 4 ? 'accent' : 'success'} fill="soft" show={hasDax} delay={s === 2 ? 2.6 : s === 4 ? 2.6 : 0} />

      {/* step 0: every read goes to the table */}
      {s === 0 && [0, 1, 2, 3, 4, 5].map((k) => (
        <Travel key={`r0${k}`} path={appToTbl} label="get p7" size="xs" tone="warning" delay={0.3 + k * 0.4} duration={1.4} absorb />
      ))}
      <Label x={500} y={300} size="sm" tone="muted" wrap={820} show={s === 0} delay={1}>
        flash sale: the same item p7 is read thousands of times a second, each read a few ms and paid for in read units
      </Label>

      {/* step 1 */}
      <Label x={500} y={300} size="sm" tone="success" wrap={820} show={s === 1} delay={0.4}>
        same API calls: swap the client, no cache code to write
      </Label>

      {/* step 2: miss */}
      {s === 2 && [
        <Travel key="a2" path={appToDax} label="get p7" size="xs" tone="info" delay={0.3} duration={0.9} absorb />,
        <Travel key="b2" path={daxToTbl} label="miss: read" size="xs" tone="warning" delay={1.2} duration={0.9} absorb />,
        <Travel key="c2" path={tblToDax} label="item" size="xs" tone="ink" delay={2.1} duration={0.9} absorb />,
        <Travel key="d2" path={daxToApp} label="item" size="xs" tone="info" delay={3} duration={0.9} absorb />,
      ]}

      {/* step 3: hits */}
      {s === 3 && [0, 1, 2, 3, 4].map((k) => [
        <Travel key={`q3${k}`} path={appToDax} size="xs" tone="info" delay={0.3 + k * 0.45} duration={0.7} absorb />,
        <Travel key={`h3${k}`} path={daxToApp} size="xs" tone="success" delay={0.9 + k * 0.45} duration={0.7} absorb />,
      ])}
      <Label x={TBL[0]} y={Y - 105} size="sm" tone="success" show={s === 3} delay={2}>
        quiet
      </Label>
      <Meter x={120} y={290} w={330} value={0.03} tone="success" label="DAX hit" valueLabel="microseconds" show={s === 3} delay={2.4} />
      <Meter x={550} y={290} w={330} value={0.5} tone="warning" label="table read" valueLabel="milliseconds" show={s === 3} delay={2.4} />

      {/* step 4: write-through */}
      {s === 4 && [
        <Travel key="w1" path={appToDax} label="put p7 = 18" size="xs" tone="accent" delay={0.3} duration={0.9} absorb />,
        <Travel key="w2" path={daxToTbl} label="write" size="xs" tone="accent" delay={1.2} duration={0.9} absorb />,
      ]}
      <Label x={500} y={300} size="sm" tone="accent" wrap={820} show={s === 4} delay={2.2}>
        write-through: the table is written first, then DAX updates its copy
      </Label>

      {/* step 5: pass-through */}
      {s === 5 && [
        <Travel key="sc1" path={appToDax} label="strongly consistent" size="xs" tone="danger" delay={0.3} duration={0.9} absorb />,
        <Travel key="sc2" path={daxToTbl} label="passed through" size="xs" tone="danger" delay={1.2} duration={0.9} absorb />,
      ]}
      <Label x={500} y={300} size="sm" tone="danger" wrap={820} show={s === 5} delay={1.6}>
        strongly consistent reads and every write still reach the table: no speed-up there
      </Label>

      {/* step 6: when to use */}
      <Label x={270} y={210} size="md" tone="success" show={s === 6}>
        DAX helps
      </Label>
      <Label x={730} y={210} size="md" tone="danger" show={s === 6}>
        DAX does not help
      </Label>
      {['read-heavy, same items repeat', 'hot key read far more than written', 'need microseconds'].map((t, i) => (
        <Box key={`y${i}`} x={270} y={300 + i * 100} w={420} h={76} label={t} labelSize="sm" tone="success" fill="soft" show={s === 6} delay={i * 0.3} />
      ))}
      {['write-heavy traffic', 'strongly consistent reads', 'data not in DynamoDB'].map((t, i) => (
        <Box key={`n${i}`} x={730} y={300 + i * 100} w={420} h={76} label={t} labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={1 + i * 0.3} />
      ))}
      <Label x={500} y={630} size="sm" tone="muted" wrap={820} show={s === 6} delay={2}>
        any other data, or your own cache logic: ElastiCache
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        DAX: a DynamoDB-compatible, write-through memory cache. Swap the client and repeated reads drop to microseconds; writes and strongly consistent reads still hit the table.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Microsecond reads in front of the table',
  steps: [
    { caption: 'A flash sale: the same DynamoDB item, product `p7`, is read thousands of times a second. Each read takes a few milliseconds and costs read units, and all of them land on one partition.', duration: 12500 },
    { caption: 'Put **DAX** (DynamoDB Accelerator) between the app and the table: a managed in-memory cache cluster that speaks the **same API** as DynamoDB. The app just swaps its client.', duration: 11500 },
    { caption: 'The first read of `p7` is a **miss**: DAX reads the table, keeps a copy in memory, and returns the item.', duration: 10000 },
    {
      caption: 'Every repeat is a **hit**, answered from memory in **microseconds** (millionths of a second). The table, and its hot partition, stay quiet, and you pay for far fewer read units.',
      duration: 12500,
      checkpoint: {
        prompt: 'The app reads p7 again, an ordinary (eventually consistent) read. Who answers?',
        options: ['The DynamoDB table, as always', 'DAX, from memory, in microseconds', 'DAX, after checking the table for changes'],
        answer: 1,
        explanation: 'DAX already holds p7, so it answers straight from memory without touching the table.',
      },
    },
    { caption: 'A price change. DAX is **write-through**: the write goes through DAX to the table first, and then DAX updates its copy. The table stays the source of truth.', duration: 11500 },
    { caption: 'Limits: a **strongly consistent** read, one guaranteed to see the latest write, is passed straight to the table and not cached. And every write still lands on the table, so write-heavy work gains nothing.', duration: 13000 },
    { caption: 'So DAX fits read-heavy traffic that repeats the same items, including hot keys read far more than written. It does not fit write-heavy traffic, strongly consistent reads, or data outside DynamoDB, where ElastiCache is the tool.', duration: 13500 },
    { caption: 'The interview answer: DAX is a DynamoDB-compatible, write-through, in-memory cache. Swap the client and repeated eventually consistent reads drop from milliseconds to microseconds; writes and strongly consistent reads still go to the table.', duration: 12500 },
  ],
  Scene,
});

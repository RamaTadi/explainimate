'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app ink · cache accent · database info · the write / read in flight warning
 *   lane per policy: write-through success · write-back warning · write-around info · read-through accent
 *   a risk danger
 */

type Lane = { k: string; title: string; tone: Tone; step: number };
const LANES: Lane[] = [
  { k: 'wt', title: 'write-through', tone: 'success', step: 1 },
  { k: 'wb', title: 'write-back', tone: 'warning', step: 2 },
  { k: 'wa', title: 'write-around', tone: 'info', step: 3 },
  { k: 'rt', title: 'read-through', tone: 'accent', step: 4 },
];
const LY = (i: number) => 150 + i * 122;
const AX = 410;
const CX = 620;
const DX = 830;
const BW = 132;

/** A box whose value changes when the write arrives (`at` seconds into the step). */
function Store({ x, y, name, tone, val, at, show }: { x: number; y: number; name: string; tone: Tone; val?: string; at: number; show: boolean }) {
  return (
    <>
      <Box x={x} y={y} w={BW} h={50} label={name} labelSize="sm" tone={tone} show={show && (!val || at > 0)} />
      <Box key={`${name}-${val}`} x={x} y={y} w={BW} h={50} label={`${name}: ${val}`} labelSize="sm" mono tone={tone} fill="surface" glow glowTone={tone} show={show && !!val} delay={at} from="scale" />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;

  return (
    <>
      <SceneTitle sub="where does the write land, and when does the database see it?">One write, four rules</SceneTitle>

      {LANES.map((l, i) => {
        const y = LY(i);
        const yc = y + 52;
        const on = s === l.step;
        const done = s > l.step;
        const seen = s >= l.step;
        const r = (a: number, b: number): Point[] => [[a + BW / 2, yc], [b - BW / 2, yc]];
        const under: Point[] = [[AX + BW / 2, yc + 10], [AX + 100, yc + 40], [DX - 100, yc + 40], [DX - BW / 2, yc + 10]];
        // final value in cache / db for this lane, and when it lands during its own step
        const v = {
          wt: { cache: '9', db: '9', ca: 1.1, da: 2.1 },
          wb: { cache: '9', db: '9', ca: 1.1, da: 3.5 },
          wa: { cache: undefined, db: '9', ca: 0, da: 1.7 },
          rt: { cache: '9', db: '9', ca: 2.7, da: 0 },
        }[l.k]!;
        const result = { wt: 'both, right away', wb: 'cache now, db later', wa: 'db only; cache empty', rt: 'cache loads on a miss' }[l.k]!;
        const resultAt = { wt: 2.4, wb: 3.8, wa: 2, rt: 3.6 }[l.k]!;
        return (
          <g key={l.k}>
            <Swimlane x={40} y={y} w={920} h={110} title={l.title} tone={l.tone} active={on} show={lanes} />
            <Box x={AX} y={yc} w={BW} h={50} label="app" labelSize="sm" tone="ink" show={lanes} />
            <Store x={CX} y={yc} name="cache" tone="accent" val={seen ? v.cache : undefined} at={on ? v.ca : 0} show={lanes} />
            <Store x={DX} y={yc} name="db" tone="info" val={l.k === 'rt' ? '9' : seen ? v.db : undefined} at={on ? v.da : 0} show={lanes} />
            <Label x={58} y={y + 74} size="sm" anchor="start" tone={l.tone} show={lanes && seen} delay={on ? resultAt : 0}>
              {result}
            </Label>

            {on && l.k === 'wt' && <Travel key="a" path={r(AX, CX)} label="9" delay={0.3} duration={0.8} absorb />}
            {on && l.k === 'wt' && <Travel key="b" path={r(CX, DX)} label="9" delay={1.2} duration={0.8} absorb />}

            {on && l.k === 'wb' && <Travel key="a" path={r(AX, CX)} label="9" delay={0.3} duration={0.8} absorb />}
            {on && l.k === 'wb' && <Travel key="b" path={r(CX, DX)} label="later" delay={2.6} duration={0.9} absorb />}

            {on && l.k === 'wa' && <Travel key="a" path={under} label="9" delay={0.3} duration={1.3} absorb />}

            {on && l.k === 'rt' && <Travel key="a" path={r(AX, CX)} label="GET" tone="ink" delay={0.3} duration={0.7} absorb />}
            {on && l.k === 'rt' && <Travel key="b" path={r(CX, DX)} label="miss" tone="danger" delay={1.1} duration={0.7} absorb />}
            {on && l.k === 'rt' && <Travel key="c" path={[...r(CX, DX)].reverse()} label="9" tone="info" delay={1.9} duration={0.7} absorb />}
            {on && l.k === 'rt' && <Travel key="d" path={[...r(AX, CX)].reverse()} label="9" tone="accent" delay={2.8} duration={0.7} absorb />}
          </g>
        );
      })}
      <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s === 0} delay={0.4}>
        the same write, price = 9, under each rule; the last row is the matching rule for reads
      </Label>
      <Label x={500} y={660} size="sm" tone="danger" wrap={880} show={s === 2} delay={3.9}>
        until the flush, the only copy is in the cache: a crash loses it
      </Label>

      {/* compare and choose */}
      <Table
        x={40}
        y={160}
        columns={['policy', 'cache fresh?', 'writes', 'risk']}
        colW={[210, 235, 160, 315]}
        rowH={66}
        rows={[
          ['write-through', 'yes', 'slower', 'none extra'],
          ['write-back', 'yes', 'fastest', 'crash loses writes'],
          ['write-around', 'no: next miss', 'normal', 'cold first read'],
        ]}
        highlightRows={{ 1: 'danger' }}
        show={s === 5}
      />
      <Table
        x={40}
        y={160}
        columns={['the data', 'can lose a write?', 'pick']}
        colW={[290, 270, 360]}
        rowH={70}
        rows={[
          ['balance, order', 'no; read soon', 'write-through'],
          ['view counter', 'a few is fine', 'write-back'],
          ['audit log', 'no; read rarely', 'write-around'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning', 2: 'info' }}
        show={s >= 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={880} show={s >= 6} delay={0.4}>
        two questions: can a write be lost? will it be read again soon?
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One write, four rules',
  steps: [
    { caption: 'One write, `price = 9`, and a cache in front of a database. A **write policy** decides where the write lands and when the database sees it. Four rows, one rule each.', duration: 9000 },
    { caption: '**Write-through**: the write goes to the cache, then on to the database, and is confirmed after both. Cache and database agree at once, but each write waits for two.', duration: 10000 },
    { caption: '**Write-back**: the write lands in the cache and is confirmed straight away. The database gets it **later**, in a batch. Fastest, but until then the only copy is in the cache.', duration: 11000 },
    {
      caption: '**Write-around**: the write goes **around** the cache, straight to the database. The cache stays empty for this key, so the next read is a miss.',
      duration: 10000,
      checkpoint: {
        prompt: 'Under write-around, right after `price = 9` is written, is 9 in the cache?',
        options: ['Yes, in both cache and database', 'No: only the database has it, so the next read misses', 'No: only the cache has it'],
        answer: 1,
        explanation: 'Write-around writes only the database (and deletes any old cached copy). The first read after the write is a miss that fills the cache.',
      },
    },
    { caption: '**Read-through** is the matching rule for reads: on a miss, the **cache itself** fetches 9 from the database, keeps it and returns it.', duration: 10000 },
    { caption: 'Side by side: write-through is fresh but slower; write-back is fastest but a crash loses unsaved writes; write-around keeps the cache clean but the first read is cold.', duration: 10000 },
    { caption: 'Choosing comes down to two questions: can a write be lost, and will it be read soon? A balance: write-through. A view counter: write-back. An audit log: write-around.', duration: 10500 },
    { caption: 'The interview answer: write-through updates both, fresh but slower; write-back saves to the database later, fastest but can lose data; write-around skips the cache, at the cost of a miss. I choose by loss tolerance and how soon data is read.', duration: 11500 },
  ],
  Scene,
});

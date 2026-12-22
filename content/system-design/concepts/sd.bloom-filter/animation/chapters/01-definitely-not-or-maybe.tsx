'use client';
import { Arrow, Box, Cells, Label, NetNode, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   bits ink · bits being set now accent · "definitely not" danger
 *   a true "maybe" success · a false positive warning · the filter in a system info
 * Hash positions are illustrative (12 bits, 2 hash functions):
 *   alice -> 2, 7 · bob -> 5, 10 · carol -> 3, 7 · dave -> 2, 10.
 * About 10 bits per key gives about 1% false positives: m/n = -ln(0.01)/ln(2)^2 = 9.6 (python3).
 */

const BX = 72;
const BY = 430;
const CELL = 64;
const GAP = 8;
const bx = (i: number) => cellX(BX, i, CELL, GAP);

interface Op {
  key: string;
  pos: [number, number];
  verb: 'add' | 'check';
  verdict?: string;
  tone: Tone;
}
const OPS: Record<number, Op> = {
  1: { key: 'alice', pos: [2, 7], verb: 'add', tone: 'accent' },
  2: { key: 'bob', pos: [5, 10], verb: 'add', tone: 'accent' },
  3: { key: 'carol', pos: [3, 7], verb: 'check', verdict: 'bit 3 is 0: definitely not in the set', tone: 'danger' },
  4: { key: 'alice', pos: [2, 7], verb: 'check', verdict: 'both 1: maybe (and really yes)', tone: 'success' },
  5: { key: 'dave', pos: [2, 10], verb: 'check', verdict: 'both 1: maybe, but dave was never added', tone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const op = OPS[s];
  const setBits = c.pick<number[]>({ 0: [], 1: [2, 7], 2: [2, 5, 7, 10] });
  const bits = Array.from({ length: 12 }, (_, i) => (setBits.includes(i) ? 1 : 0));
  const highlight: Record<number, Tone> = {};
  if (op) for (const p of op.pos) highlight[p] = op.verb === 'add' ? 'accent' : p === 3 ? 'danger' : op.tone;
  const bitsOn = s <= 5;

  return (
    <>
      <SceneTitle sub="is this key in the set? definitely not, or maybe">Bloom filter</SceneTitle>

      <Cells values={bits} keys={bits.map((_, i) => `b${i}`)} x={BX} y={BY} cell={CELL} gap={GAP} highlight={highlight} show={bitsOn} />
      <Label x={BX} y={BY - 70} anchor="start" size="xs" tone="faint" show={bitsOn}>
        bit array: 12 bits
      </Label>
      <Label x={500} y={BY + 110} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        A hash function turns a key into a position. The same key always gives the same positions.
      </Label>

      {op && (
        <g key={`op${s}`}>
          <Box x={500} y={215} w={260} h={70} label={`${op.verb} "${op.key}"`} mono labelSize="sm" tone={op.verb === 'add' ? 'accent' : 'ink'} fill="soft" />
          {op.pos.map((p, j) => (
            <Arrow key={`h${j}`} from={[500 + (j ? 40 : -40), 252]} to={[bx(p), BY - 40]} tone={op.verb === 'add' ? 'accent' : highlight[p] ?? 'ink'} label={`h${j + 1} → ${p}`} labelSize="xs" delay={0.3 + j * 0.3} />
          ))}
          {op.verdict && (
            <Label x={500} y={BY + 120} size="md" tone={op.tone} wrap={820} delay={1.3}>
              {op.verdict}
            </Label>
          )}
        </g>
      )}
      <Label x={500} y={BY + 180} size="sm" tone="muted" wrap={820} show={s === 3} delay={2}>
        If carol had been added, bit 3 would be 1.
      </Label>
      <Label x={500} y={BY + 180} size="sm" tone="muted" wrap={820} show={s === 5} delay={2}>
        Alice set bit 2 and bob set bit 10: a false positive.
      </Label>

      <Table
        x={60}
        y={180}
        columns={['property', 'why']}
        colW={[400, 480]}
        rowH={72}
        rows={[
          ['no false negatives', 'a present key\'s bits are all 1'],
          ['some false positives', 'bits are shared by keys'],
          ['~10 bits/key ≈ 1% wrong', 'more bits, fewer mistakes'],
          ['no delete', 'clearing a bit hurts others'],
        ]}
        highlightRows={{ 1: 'warning' }}
        show={s === 6}
      />

      {/* step 7: in front of the cache and database */}
      <NetNode kind="user" x={110} y={360} size={80} label="request" sub="id=999999" show={s === 7} />
      <Box x={360} y={360} w={190} h={90} label="Bloom filter" sub="all existing ids" tone="info" fill="soft" show={s === 7} delay={0.2} />
      <NetNode kind="cache" x={620} y={360} size={80} label="cache" show={s === 7} delay={0.3} />
      <NetNode kind="db" x={860} y={360} size={80} label="database" show={s === 7} delay={0.4} />
      <Arrow from={[455, 360]} to={[575, 360]} tone="muted" label="maybe" show={s === 7} delay={0.5} />
      <Arrow from={[665, 360]} to={[815, 360]} tone="muted" label="miss" show={s === 7} delay={0.5} />
      {s === 7 && <Travel key="req" path={[[150, 360], [262, 360]]} label="999999?" size="xs" tone="warning" absorb delay={0.6} duration={0.9} />}
      <Label x={360} y={490} size="sm" tone="danger" wrap={300} show={s === 7} delay={1.6}>
        definitely not: rejected here
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={s === 7} delay={2.2}>
        Requests for keys that don't exist never reach the cache or the database. That stops cache penetration.
      </Label>

      <Label x={500} y={420} size="md" wrap={840} show={s === 8} delay={0.2}>
        A bit array plus a few hash functions. Adding sets a key's bits; a lookup checks them. Any 0 means definitely not; all 1s means maybe, with a small false-positive rate.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Definitely not, or maybe',
  steps: [
    { caption: 'A **Bloom filter** starts as an array of bits, all 0, plus a few **hash functions**. A hash function turns a key into a number, here a position in the array, and the same key always gives the same position.', duration: 12000 },
    { caption: 'To **add** "alice", run her through both hash functions: positions 2 and 7. Set those two bits to 1. The key itself is not stored anywhere.', duration: 9500 },
    { caption: 'Add "bob": positions 5 and 10 become 1. The array now holds two keys in just 12 bits.', duration: 8000 },
    { caption: 'To **check** "carol", compute her positions: 3 and 7. Bit 3 is 0. If carol had been added, it would be 1, so she is **definitely not** in the set. A Bloom filter never misses a key that is present.', duration: 12500 },
    { caption: 'Check "alice": bits 2 and 7 are both 1, so the answer is **maybe**. Here maybe is right: alice was added.', duration: 8500 },
    {
      caption: 'Check "dave": positions 2 and 10, both 1. But dave was never added: alice set bit 2 and bob set bit 10. This is a **false positive**, the one kind of mistake a Bloom filter makes.',
      duration: 12500,
      checkpoint: {
        prompt: 'Only alice and bob were added. Dave\'s positions are 2 and 10, and both bits are 1. What does the filter answer?',
        options: ['Definitely not', 'Maybe, though dave was never added', 'Definitely yes'],
        answer: 1,
        explanation: 'All of dave\'s bits are 1 because other keys set them, so the filter can only say maybe. It cannot tell a real member from bits set by others.',
      },
    },
    { caption: 'The trade-offs: no false negatives, a few false positives. More bits per key means fewer mistakes; about 10 bits per key gives about 1%. And you cannot delete a key, since its bits may belong to others too.', duration: 12500 },
    { caption: 'In a system, load every existing id into a filter in front of the cache and database. A request for a missing id gets "definitely not" and is rejected at once. This stops **cache penetration**, floods of lookups for keys that do not exist.', duration: 13000 },
    { caption: 'The interview answer: a Bloom filter is a bit array plus a few hash functions. Adding sets a key\'s bits; a lookup checks them. Any 0 means definitely not; all 1s means maybe, with a small false-positive rate.', duration: 11500 },
  ],
  Scene,
});

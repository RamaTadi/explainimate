'use client';
import { Box, Cells, Counter, Label, Meter, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a bit that is 1 accent · a bit that is 0 ink frame · place values faint
 *   a place value being added (in flight) warning · the decimal value ink · widths info
 */

const CELL = 84;
const GAP = 10;
const X0 = 129;
const ROW_Y = 330;
const PLACES = [128, 64, 32, 16, 8, 4, 2, 1];
const KEYS = PLACES.map((p) => `b${p}`);
const VAL_Y = 560;

// the byte shown at each step (steps 1-5)
const BYTES: Record<number, string> = { 1: '00000000', 2: '00000001', 3: '00000101', 4: '00001101', 5: '11111111' };
const SUMS: Record<number, string> = { 1: 'all off: 0', 2: '1 = 1', 3: '4 + 1 = 5', 4: '8 + 4 + 1 = 13', 5: '128 + 64 + … + 1 = 255' };

const WIDTHS = [
  { bits: 8, label: '8 bits (1 byte)', values: '256 values' },
  { bits: 16, label: '16 bits', values: '65,536 values' },
  { bits: 32, label: '32 bits', values: 'about 4.3 billion' },
  { bits: 64, label: '64 bits', values: 'about 18 billion billion' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const byteSteps = s >= 1 && s <= 5;
  const bits = BYTES[Math.min(Math.max(s, 1), 5)]!;
  const value = parseInt(bits, 2);
  const highlight: Record<number, Tone> = {};
  bits.split('').forEach((b, i) => {
    if (b === '1') highlight[i] = 'accent';
  });
  // place values that fly down into the total on this step
  const adding = c.pick<number[]>({ 0: [], 3: [5, 7], 4: [4, 5, 7], 5: [] });

  return (
    <>
      <SceneTitle sub="everything a computer stores is 0s and 1s">Bits, bytes and binary</SceneTitle>

      {/* step 0: one bit */}
      <Cells x={440} y={ROW_Y} cell={120} indices={false} values={['1']} keys={['one']} highlight={{ 0: 'accent' }} show={s === 0} />
      <Label x={500} y={ROW_Y + 110} size="sm" tone="muted" wrap={640} show={s === 0} delay={0.6}>
        one bit: a switch that is 0 (off) or 1 (on)
      </Label>

      {/* steps 1-5: a byte with place values */}
      <Cells x={X0} y={ROW_Y} cell={CELL} gap={GAP} indices={false} values={bits.split('')} keys={KEYS} highlight={highlight} show={byteSteps} stagger={s === 1 ? 0.08 : 0} />
      <Label x={500} y={ROW_Y - 80} size="xs" tone="faint" show={byteSteps}>
        8 bits = 1 byte
      </Label>
      {PLACES.map((p, i) => (
        <Label key={p} x={cellX(X0, i, CELL, GAP)} y={ROW_Y + 72} size="sm" mono tone={highlight[i] ? 'accent' : 'faint'} show={byteSteps} delay={s === 1 ? 0.8 + i * 0.08 : 0}>
          {String(p)}
        </Label>
      ))}
      <Label x={X0 - 14} y={ROW_Y + 72} size="xs" tone="faint" anchor="end" show={s === 1} delay={1.6}>
        worth
      </Label>
      <Label x={500} y={ROW_Y + 120} size="xs" tone="faint" show={s === 1} delay={2}>
        each position is worth double the one to its right
      </Label>
      {byteSteps &&
        adding.map((i, k) => (
          <Travel key={`add${s}-${i}`} path={[[cellX(X0, i, CELL, GAP), ROW_Y + 100], [500, VAL_Y - 40]]} label={String(PLACES[i])} size="sm" tone="warning" absorb delay={0.3 + k * 0.25} duration={0.9} />
        ))}
      <Counter x={500} y={VAL_Y} value={value} size="xl" label="IN DECIMAL" show={byteSteps} delay={adding.length ? 1.3 : 0.2} />
      <Label x={500} y={VAL_Y + 95} size="sm" mono tone="muted" show={byteSteps} delay={adding.length ? 1.5 : 0.3}>
        {SUMS[Math.min(Math.max(s, 1), 5)]!}
      </Label>

      {/* step 6: widths */}
      {WIDTHS.map((w, i) => (
        <Meter key={w.bits} x={100} y={250 + i * 105} w={800} h={22} value={w.bits / 64} tone="info" label={w.label} valueLabel={w.values} duration={0.9} delay={0.3 + i * 0.4} show={s === 6} />
      ))}
      <Label x={500} y={680} size="sm" tone="muted" show={s === 6} delay={2.2}>
        n bits give 2ⁿ values: one more bit doubles the count
      </Label>

      {/* step 7: 32-bit vs 64-bit addresses */}
      <Box x={270} y={360} w={400} h={170} tag="32-bit address" label="≈ 4.3 billion bytes" sub="about 4 GB of memory, then stuck" tone="danger" fill="soft" show={s === 7} />
      <Box x={730} y={360} w={400} h={170} tag="64-bit address" label="≈ 18 billion billion" sub="no limit for any real machine" tone="success" fill="soft" show={s === 7} delay={0.6} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 7} delay={1.2}>
        A memory address is a number naming one byte. 32-bit or 64-bit is the width of the CPU's numbers and addresses.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        A bit is 0 or 1; a byte is 8 bits. Each binary position is worth double the one to its right, and n bits give 2ⁿ values: a byte holds 0 to 255.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Eight switches make a byte',
  steps: [
    { caption: 'A computer stores everything as **bits**. A bit is one tiny switch with two states: 0 (off) or 1 (on). Nothing else.', duration: 8500 },
    { caption: 'Put eight bits in a row and you have a **byte**. Each position has a worth: 1 on the right, then 2, 4, 8, and so on. Each position is worth **double** the one to its right. All switches off means 0.', duration: 12500 },
    { caption: 'Flip the rightmost switch on. Only the position worth 1 is on, so the byte means 1.', duration: 7500 },
    { caption: 'Now turn on the position worth 4 too. To read a binary number, **add up the positions that are 1**: 4 + 1 = 5. The binary 101 means 5.', duration: 10000 },
    {
      caption: 'Turn on the position worth 8 as well: 00001101. The 1s are worth 8, 4 and 1, so the byte means **13**. Python agrees: `bin(13)` prints `0b1101`.',
      duration: 10500,
      checkpoint: {
        prompt: 'The byte is about to become 00001101. Using the worths 8, 4, 2, 1 for the last four positions, what number is it?',
        options: ['1101', '13', '11'],
        answer: 1,
        explanation: 'Add the positions holding a 1: 8 + 4 + 1 = 13. The 2 position is 0, so it adds nothing.',
      },
    },
    { caption: 'All eight switches on: 11111111 is 255, the biggest number one byte can hold. With 0 included, a byte has **256** different values.', duration: 9500 },
    { caption: 'Each bit has two states, so n bits give 2ⁿ patterns. **One more bit doubles the count.** 16 bits give 65,536 values, 32 bits about 4.3 billion, 64 bits about 18 billion billion.', duration: 12000 },
    { caption: 'So what is "32-bit" or "64-bit"? It is how wide the CPU\'s numbers and memory addresses are. An **address** is a number that names one byte of memory. 32-bit addresses run out at about 4 GB; 64-bit ones never do in practice.', duration: 13500 },
    { caption: 'The interview answer: a bit is 0 or 1 and a byte is 8 bits. In binary each position is worth double the one to its right, a number is the sum of its 1 positions, and n bits hold 2ⁿ values.', duration: 10500 },
  ],
  Scene,
});

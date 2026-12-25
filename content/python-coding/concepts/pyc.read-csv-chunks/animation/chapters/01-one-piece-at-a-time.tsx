'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: rows in the current chunk accent · running total and count info · answer success · the mistake danger
 */

const CODE = 'total, count = 0, 0\nfor chunk in pd.read_csv("sales.csv", chunksize=3):\n    total += chunk["amount"].sum()\n    count += len(chunk)\nprint(total / count)';
const FILE: [number, number][] = [[1, 40], [2, 20], [3, 30], [4, 50], [5, 10], [6, 30], [7, 100]];
const CHUNKS = [FILE.slice(0, 3), FILE.slice(3, 6), FILE.slice(6)];
const TY = 385;
const FH = 43;
const CX = 385;
const CH = 46;
const CY = 425;
const SX = 690;
const fy = (i: number) => TY + FH * (i + 1.5);
const cy = (i: number) => CY + CH * (i + 1.5);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const k = c.pick({ 0: -1, 1: 0, 3: 1, 4: 2, 5: -1 });
  const chunk = CHUNKS[k];
  const reading = s === 1 || s === 3 || s === 4;
  const [total, count] = c.pick<[number, number]>({ 0: [0, 0], 2: [90, 3], 3: [180, 6], 4: [280, 7] });
  const adding = c.during(2, 4);
  const addDelay = s === 2 ? 1.6 : 3;
  const trap = s === 6;
  const tint: Record<number, Tone> = {};
  FILE.forEach((_, i) => {
    if (chunk && Math.floor(i / 3) === k) tint[i] = 'accent';
    if (trap) tint[i] = i === 6 ? 'danger' : i < 3 ? 'info' : 'warning';
  });
  const plus = chunk ? chunk.reduce((a, r) => a + r[1], 0) : 0;

  return (
    <>
      <SceneTitle sub="the file does not fit in memory">Average a huge CSV in chunks</SceneTitle>
      <CodeBlock x={40} y={125} w={810} lineH={35} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4], 3: [2, 3, 4], 5: [5], 6: [], 7: [] })} />

      <Table label="sales.csv (on disk)" columns={['order_id', 'amount']} colW={[115, 105]} rowH={FH} x={40} y={TY} rows={FILE} highlightRows={tint} dimRows={chunk ? FILE.map((_, i) => i).filter((i) => i < k * 3) : []} />

      <Box x={CX + 110} y={530} w={268} h={290} dashed tone="muted" fill="none" show={!trap} />
      <Label x={CX - 10} y={403} anchor="start" size="xs" tone="muted" show={!trap}>in memory: one chunk</Label>
      {chunk && (
        <Table key={`c${k}`} columns={['order_id', 'amount']} colW={[115, 105]} rowH={CH} x={CX} y={CY} rows={chunk} rowKeys={chunk.map((r) => r[0])} highlightRows={{ 0: 'accent', 1: 'accent', 2: 'accent' }} delay={reading ? 1.4 : 0} />
      )}
      {reading && chunk!.map((r, i) => (
        <Travel key={`r${s}${i}`} path={[[190, fy(k * 3 + i)], [CX + 110, cy(i)]]} label={String(r[1])} tone="accent" delay={0.4 + i * 0.12} duration={1} absorb />
      ))}

      <Table label="kept" columns={['name', 'value']} colW={[110, 120]} rowH={56} x={SX} y={CY} rows={[['total'], ['count']]} highlightRows={adding ? { 0: 'info', 1: 'info' } : {}} show={!trap} />
      <Counter x={SX + 124} y={CY + 84} anchor="start" size="sm" tone="info" value={total} show={!trap} delay={adding ? addDelay : 0} />
      <Counter x={SX + 124} y={CY + 140} anchor="start" size="sm" tone="info" value={count} show={!trap} delay={adding ? addDelay : 0} />
      {adding && <Travel key={`p${s}`} path={[[CX + 165, cy(0)], [SX + 150, CY + 84]]} label={`+${plus}`} tone="info" delay={addDelay - 1.2} duration={1} absorb />}
      {adding && <Travel key={`q${s}`} path={[[CX + 165, cy(chunk!.length - 1)], [SX + 150, CY + 140]]} label={`+${chunk!.length}`} tone="info" delay={addDelay - 1.2} duration={1} absorb />}

      <Label x={SX} y={645} anchor="start" size="md" mono weight={700} tone="success" show={s === 5 || s === 7} delay={0.4}>280 / 7 = 40.0</Label>

      <Table label="average of each chunk" columns={['chunk', 'rows', 'average']} colW={[110, 100, 130]} rowH={48} x={CX} y={TY} rows={[[1, 3, 30], [2, 3, 30], [3, 1, 100]]} highlightRows={{ 0: 'info', 1: 'warning', 2: 'danger' }} show={trap} />
      <Label x={CX} y={620} anchor="start" size="sm" mono tone="danger" weight={650} show={trap} delay={0.7}>(30 + 30 + 100) / 3 = 53.3</Label>
      <Label x={CX} y={668} anchor="start" size="sm" tone="danger" show={trap} delay={1}>one row counts as much as three</Label>
    </>
  );
}

export default defineChapter({
  title: 'Average a huge CSV file in chunks',
  steps: [
    { caption: 'Imagine this file has millions of rows and doesn\'t fit in the computer\'s memory. We still want the **average amount** over all of it.' },
    { caption: 'With `chunksize=3`, pandas reads only three rows at a time. Each piece is a small table called a **chunk**.', duration: 7000 },
    { caption: 'From the chunk we keep two numbers: the **sum** of the amounts, 90, and how many **rows** there were, 3.', duration: 7500 },
    { caption: 'The next chunk takes the place of the first. Its sum and row count are added on: 180 and 6. Memory never holds more than one chunk.', duration: 9000 },
    { caption: 'Only one row is left, so the last chunk is smaller. The total is now 280 for 7 rows.', duration: 8000 },
    { caption: 'The loop is over. Full total divided by full count: 280 / 7 = **40**. That is the exact average of the whole file.', duration: 7000 },
    {
      caption: 'A trap: averaging the chunk averages gives **53.3**. The last chunk has a single row, yet it gets as much weight as a chunk with three.',
      duration: 9500,
      checkpoint: {
        prompt: 'The chunk averages are 30, 30 and 100. Can you average those three to get the right answer?',
        options: ['Yes, it is the same', 'No, the chunks have different sizes'],
        answer: 1,
        explanation: '(30 + 30 + 100) / 3 is 53.3, not 40. Sums and counts can be added across chunks, averages cannot.',
      },
    },
    { caption: 'In the interview: read with `chunksize`, keep a running **sum and count**, divide once at the end. Memory use depends on the chunk size, not on the file size.' },
  ],
  Scene,
});

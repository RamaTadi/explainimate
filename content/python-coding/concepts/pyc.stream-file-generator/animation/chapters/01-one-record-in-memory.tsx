'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones: file lines ink · the line being read accent · the record in memory info · the total success · everything in memory danger
 */

const GEN = 'def read_orders(path):\n    with open(path) as f:\n        next(f)  # skip the header line\n        for line in f:\n            oid, amt = line.strip().split(",")\n            yield {"id": int(oid), "amt": int(amt)}';
const USE = 'total = 0\nfor order in read_orders("orders.csv"):\n    total += order["amt"]';
const ROWS: [number, number][] = [[1, 40], [2, 15], [3, 60], [4, 25]];
const TOTAL: Record<number, number> = { 0: 0, 2: 40, 4: 55, 5: 115, 6: 140 };
const TY = 515;
const RH = 42;
const rowMid = (k: number) => TY + RH * (k + 1) + RH / 2;
const MX = 500;
const TX = 850;
const BY = 625;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const reading = s === 2 || c.during(4, 6);
  const i = c.pick({ 0: -1, 2: 0, 4: 1, 5: 2, 6: 3, 7: -1 });
  const row = ROWS[i];
  const total = c.pick(TOTAL);
  const trap = s === 7;
  const done = s >= 8;
  const status = c.pick({ 0: '', 1: 'not started', 2: 'paused at yield', 6: 'paused at yield', 7: '', 8: 'finished' });

  return (
    <>
      <SceneTitle sub="add up the amounts without loading the file">Stream a huge file</SceneTitle>
      <CodeBlock x={40} y={120} w={800} lineH={30} code={GEN} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [3, 4, 5, 6], 3: [6], 4: [4, 5, 6], 7: [], 8: [] })} />
      <CodeBlock x={40} y={334} w={800} lineH={30} code={USE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [2, 3], 3: [3], 4: [2, 3], 7: [], 8: [] })} highlightTone="success" />
      <Label x={920} y={180} size="xs" tone="faint" show={status !== ''}>generator</Label>
      <Label key={status} x={920} y={225} size="sm" tone="info" weight={650} wrap={140} show={status !== ''} delay={s === 2 ? 1.8 : 0}>{status}</Label>

      <Table columns={['id', 'amount']} colW={[90, 130]} rowH={RH} x={40} y={TY} label="orders.csv (on disk)" rows={ROWS} highlightRows={reading || s === 3 ? { [i]: 'accent' } : {}} dimRows={reading || s === 3 ? [0, 1, 2, 3].filter((k) => k < i) : []} />

      <Label x={MX} y={545} size="sm" tone="muted">in memory</Label>
      <Box x={MX} y={BY} w={340} h={104} dashed tone={trap ? 'danger' : 'info'} fill="none" />
      <Label key={`rec${i}`} x={MX} y={BY} size="sm" mono tone="info" weight={600} show={row !== undefined} delay={reading ? 1.4 : 0}>{row ? `{"id": ${row[0]}, "amt": ${row[1]}}` : ''}</Label>
      <Label x={MX} y={715} size="sm" tone="info" show={c.during(2, 6)} delay={s === 2 ? 1.6 : 0}>1 record at a time</Label>
      {reading && row && <Travel key={`l${s}`} path={[[130, rowMid(i)], [MX - 60, BY]]} label={`${row[0]},${row[1]}`} tone="accent" delay={0.4} duration={1} absorb />}
      {reading && row && <Travel key={`a${s}`} path={[[MX + 100, BY], [TX, BY]]} label={String(row[1])} tone="success" delay={2.1} duration={0.9} absorb />}

      <Label x={TX} y={545} size="sm" mono tone="muted" show={!trap}>total</Label>
      <Cells values={[total]} keys={[total]} x={TX - 52} y={BY} cell={104} indices={false} highlight={{ 0: 'success' }} show={!trap} stagger={0} delay={c.during(1, 6) ? 3 : 0} />

      {trap && ROWS.map(([id, amt], k) => <Travel key={`x${k}`} path={[[130, rowMid(k)], [MX - 120 + k * 80, BY]]} label={`${id},${amt}`} w={74} tone="danger" delay={0.4 + k * 0.2} duration={1} />)}
      <Label x={MX} y={715} size="sm" tone="danger" show={trap} delay={1.6}>all records at once</Label>
      <Label x={TX + 20} y={BY} size="sm" mono tone="danger" show={trap}>f.readlines()</Label>
      <Label x={MX} y={BY} size="sm" tone="info" wrap={300} show={done}>never more than 1 record</Label>
    </>
  );
}

export default defineChapter({
  title: 'Read a huge file one record at a time',
  steps: [
    { caption: 'We need the total of all amounts in a file. Picture it far bigger than the computer\'s memory. These four lines stand in for millions.' },
    { caption: 'A function with `yield` is a **generator**: it hands out values one by one. Calling `read_orders` runs none of its code yet. It waits to be asked.' },
    { caption: 'The loop asks for the first record. The generator skips the header, reads **one line**, splits it at the comma and yields one record. The loop adds 40.', duration: 10500 },
    { caption: 'After a `yield` the function is **paused**, not finished. It remembers its place in the file, so the next request continues with the next line.' },
    {
      caption: 'The loop asks again. Line 2 is read, its record takes the place of the first one, and 15 is added: 55.',
      checkpoint: {
        prompt: 'The loop asks for the second record. How many records does the generator now hold in memory?',
        options: ['One', 'Two', 'All four'],
        answer: 0,
        explanation: 'The loop no longer needs the first record, so the second one takes its place. The file itself stays on disk.',
      },
    },
    { caption: 'The third record: 55 + 60 = 115.', duration: 5000 },
    { caption: 'The fourth: 115 + 25 = **140**. No lines are left, so the generator ends, the loop stops, and `with` closes the file.', duration: 7500 },
    { caption: 'The trap: `f.readlines()`, or `list(read_orders(...))`, puts **every** line in memory first. It works on a small test file and crashes on the real one.', duration: 9500 },
    { caption: 'In the interview: time is still **O(n)** for n lines, but memory is **O(1)**: about the same for ten lines as for ten million.' },
  ],
  Scene,
});

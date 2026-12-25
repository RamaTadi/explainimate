'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: text file ink · the line being read accent · its fields info · the CSV file success · the mistake danger
 */

const CODE = 'import csv\nwith open("orders.txt") as src, \\\n     open("orders.csv", "w", newline="") as dst:\n    writer = csv.writer(dst)\n    for line in src:\n        fields = line.rstrip("\\n").split("|")\n        writer.writerow(fields)';
const TXT = ['name|qty|item', 'Ana|2|tea, milk', 'Raj|1|bread'];
const CSV = ['name,qty,item', 'Ana,2,"tea, milk"', 'Raj,1,bread'];
const FIELDS = [
  ['name', 'qty', 'item'],
  ['Ana', '2', 'tea, milk'],
  ['Raj', '1', 'bread'],
];
const LY = [535, 595, 655];
const TX = 180;
const FX = 490;
const OX = 810;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** line being handled: 2 → 0, 3 and 4 → 1, 5 → 2 */
  const r = c.pick({ 0: -1, 2: 0, 3: 1, 5: 2, 6: -1 });
  const splitting = s === 2 || s === 3 || s === 5;
  const writing = s === 2 || s === 4 || s === 5;
  const wAt = s === 4 ? 0.4 : 2.6;
  const written = c.pick({ 0: 0, 2: 1, 4: 2, 5: 3 });
  const trap = s === 7;
  const lineTone = (k: number): Tone => (k === r ? 'accent' : 'ink');

  return (
    <>
      <SceneTitle sub="fields split by | become fields split by commas">Text file to CSV</SceneTitle>
      <CodeBlock x={40} y={125} w={775} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [5, 6, 7], 3: [5, 6], 4: [7], 5: [5, 6, 7], 6: [2, 3], 7: [7], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Label x={TX - 140} y={462} anchor="start" size="sm" mono tone="muted">orders.txt</Label>
      <Box x={TX} y={595} w={280} h={210} tone="muted" />
      {TXT.map((l, k) => (
        <Label key={l} x={TX - 120} y={LY[k]} anchor="start" size="sm" mono tone={lineTone(k)} weight={k === r ? 700 : 500}>{l}</Label>
      ))}

      <Label x={FX} y={462} size="sm" mono tone="info" show={c.during(2, 5)}>fields</Label>
      {r >= 0 && (FIELDS[r] ?? []).map((f, k) => (
        <Box key={`${r}-${k}`} x={FX} y={LY[k] ?? 0} w={170} h={48} mono labelSize="sm" label={f} tone="info" delay={splitting ? 1.4 + k * 0.25 : 0} />
      ))}

      <Label x={OX - 145} y={462} anchor="start" size="sm" mono tone="muted" show={s >= 1}>orders.csv</Label>
      <Box x={OX} y={595} w={290} h={210} tone={s === 6 || s === 8 ? 'success' : 'muted'} show={s >= 1} />
      {CSV.map((l, k) => (
        <Label key={l} x={OX - 128} y={LY[k]} anchor="start" size="sm" mono tone={trap && k === 1 ? 'danger' : 'success'} show={k < written && !(trap && k === 1)} delay={writing && k === written - 1 ? wAt + 1 : 0}>{l}</Label>
      ))}
      <Label x={OX - 128} y={LY[1]} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.5}>Ana,2,tea, milk</Label>

      {splitting && <Travel key={`s${s}`} path={[[TX, LY[r] ?? 0], [FX, LY[1] ?? 0]]} label={TXT[r]} tone="accent" delay={0.4} duration={1} absorb />}
      {writing && <Travel key={`w${s}`} path={[[FX, LY[1] ?? 0], [OX, LY[written - 1] ?? 0]]} label={CSV[r]} tone="success" delay={wAt} duration={1} absorb />}

      <Label x={FX} y={595} size="sm" tone="danger" wrap={180} show={trap} delay={1}>4 columns in this row instead of 3</Label>
      <Label x={FX} y={595} size="sm" tone="success" wrap={170} show={s >= 8}>one line in memory at a time</Label>
      <Label x={FX} y={724} size="sm" tone="info" show={s === 3} delay={2.2}>the comma belongs to the item</Label>
      <Label x={FX} y={724} size="sm" tone="success" show={s === 4} delay={1.6}>quotes keep the comma inside one field</Label>
    </>
  );
}

export default defineChapter({
  title: 'Split each line, let csv.writer write it',
  steps: [
    { caption: 'In this text file the **fields** of each line are separated by `|`. We want a **CSV** file (comma-separated values), which spreadsheets can open.' },
    { caption: 'Open both files: one to read, one to write. `with` closes them for us at the end. `csv.writer` knows the rules for writing CSV rows.' },
    { caption: 'Read the first line. `rstrip("\\n")` removes the line break, `split("|")` cuts the line into a list of fields, and `writerow` writes them with commas.', duration: 10500 },
    { caption: 'Next line: three fields again. But look at the last one: `tea, milk` has a **comma inside** it.', duration: 7500 },
    {
      caption: '`writerow` puts **quotes** around that field. A program that reads the CSV then knows that this comma is part of the text.',
      checkpoint: {
        prompt: 'The third field is `tea, milk`. How should it look in the CSV file?',
        options: ['tea, milk', '"tea, milk"', 'tea milk'],
        answer: 1,
        explanation: 'Quotes tell the reader that the comma belongs to the field and does not start a new column.',
      },
    },
    { caption: 'The third line has nothing special, so it needs no quotes.', duration: 6500 },
    { caption: 'No lines are left. Both files are closed, and `orders.csv` has three rows with three columns each.', duration: 6500 },
    { caption: 'A trap: `",".join(fields)` or replacing `|` by a comma looks simpler. But then the milk lands in a **fourth column**, and the row no longer fits the header.', duration: 10000 },
    { caption: 'In the interview: read **line by line**, split on the separator, and let `csv.writer` handle the quotes. Memory use stays small even for a huge file.' },
  ],
  Scene,
});

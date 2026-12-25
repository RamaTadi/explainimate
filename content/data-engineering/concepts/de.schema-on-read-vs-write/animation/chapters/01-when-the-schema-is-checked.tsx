'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, codeLineY, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   schema-on-write lane info · schema-on-read lane accent
 *   rows in flight warning · rejected / failing row danger · accepted rows and trusted results success
 */

const FILE = 'id,amount\n1,12.50\n2,8.00\n3,abc\n4,20.00';
const FX = 40;
const FY = 160;
const rowY = (i: number) => codeLineY(FY, i + 2, 42, true); // data rows are lines 2..5
const ROWS = ['1,12.50', '2,8.00', '3,abc', '4,20.00'];
const BAD = 2;

const W_LANE = { x: 360, y: 140, w: 610, h: 285 };
const R_LANE = { x: 360, y: 445, w: 610, h: 285 };
const GATE: Point = [470, 300];
const RAW: Point = [540, 620];
const READER: Point = [830, 620];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 4;
  const writeActive = s === 1 || s === 2;
  const readActive = s === 3 || s === 4;

  return (
    <>
      <SceneTitle sub="the same messy file, checked at two different moments">Schema-on-write vs schema-on-read</SceneTitle>

      {/* the incoming file */}
      <CodeBlock x={FX} y={FY} w={290} lang="text" title="orders.csv" code={FILE} highlight={s === 0 ? [4] : []} highlightTone="danger" show={s <= 4} />
      <Box x={185} y={500} w={290} h={130} tone="ink" fill="surface" show={s <= 4} delay={0.3}>
        <Label y={-36} size="sm" weight={650}>schema</Label>
        <Label y={4} size="sm" mono tone="muted">id INT</Label>
        <Label y={38} size="sm" mono tone="muted">amount DECIMAL</Label>
      </Box>
      <Label x={185} y={630} size="sm" tone="danger" wrap={280} show={s === 0} delay={0.6}>
        row 3 has text where a number should be
      </Label>

      {/* lanes */}
      <Swimlane {...W_LANE} title="schema-on-write" sub="checked when stored" tone="info" active={writeActive} dim={readActive} show={lanes} />
      <Swimlane {...R_LANE} title="schema-on-read" sub="checked when read" tone="accent" active={readActive} dim={writeActive} show={lanes && s >= 3} />

      {/* write lane: every row passes the gate */}
      <Box x={GATE[0]} y={GATE[1]} w={150} h={84} label="schema" sub="check" tone="info" fill="soft" show={lanes} delay={0.2} />
      {s === 1 &&
        ROWS.map((r, i) => (
          <Travel key={`w-${r}`} path={i === BAD ? [[335, rowY(i)], [GATE[0] - 80, GATE[1]]] : [[335, rowY(i)], [GATE[0] - 80, GATE[1]], [610, GATE[1]]]} label={r} delay={0.3 + i * 0.6} duration={i === BAD ? 0.8 : 1.4} absorb />
        ))}
      <Box x={GATE[0]} y={385} w={170} h={44} label="3,abc rejected" labelSize="xs" mono tone="danger" fill="soft" show={lanes} delay={s === 1 ? 2.1 : 0} glow={s === 1} glowTone="danger" />
      <Table x={620} y={190} columns={['id', 'amount']} colW={[70, 120]} rowH={42} rows={[['1', '12.50'], ['2', '8.00'], ['4', '20.00']]} rowKeys={[1, 2, 4]} highlightRows={s === 2 ? { 0: 'success', 1: 'success', 2: 'success' } : {}} show={lanes} delay={s === 1 ? 1.6 : 0} stagger={0.6} />
      <Box x={890} y={250} w={130} h={84} label="40.50" sub="SUM(amount)" mono tone="success" fill="soft" show={s === 2} delay={0.4} glow glowTone="success" />
      <Label x={720} y={395} size="xs" tone="muted" wrap={300} show={s === 2} delay={0.8}>
        table is always clean · schema designed first
      </Label>

      {/* read lane: rows are stored as-is */}
      <Box x={RAW[0]} y={RAW[1]} w={190} h={170} tone="accent" fill="surface" show={lanes && s >= 3} delay={0.2}>
        <Label y={-62} size="xs" tone="muted">raw file, as-is</Label>
        {ROWS.map((r, i) => (
          <Label key={r} y={-24 + i * 32} size="sm" mono tone={i === BAD && s === 4 ? 'danger' : 'ink'} show={s >= 3} delay={s === 3 ? 1.2 + i * 0.25 : 0}>
            {r}
          </Label>
        ))}
      </Box>
      {s === 3 && ROWS.map((r, i) => <Travel key={`r-${r}`} path={[[335, rowY(i)], [348, rowY(i)], [348, RAW[1]], [RAW[0] - 100, RAW[1]]]} label={r} delay={0.2 + i * 0.25} duration={1.2} absorb />)}
      <Label x={READER[0]} y={RAW[1]} size="sm" tone="success" wrap={220} show={s === 3} delay={1.8}>
        stored at once, nothing checked
      </Label>
      <Box x={READER[0]} y={READER[1] - 40} w={210} h={84} label="reader" sub="applies schema now" tone="accent" fill="soft" show={s === 4} />
      {s === 4 && <Travel key="q" path={[[RAW[0] + 95, RAW[1]], [READER[0] - 105, READER[1] - 40]]} label="3,abc" delay={0.6} duration={0.9} absorb />}
      <Box x={READER[0]} y={READER[1] + 60} w={240} h={50} label="error on row 3" labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={1.6} glow glowTone="danger" />

      {/* comparison */}
      <Table
        x={60}
        y={170}
        columns={['', 'schema-on-write', 'schema-on-read']}
        colW={[210, 330, 330]}
        rowH={58}
        rows={[
          ['checked', 'when stored', 'when read'],
          ['bad row', 'rejected at load', 'fails at query'],
          ['loading', 'strict, slower', 'fast, anything'],
          ['reading', 'simple, trusted', 'each reader decides'],
          ['typical home', 'data warehouse', 'data lake'],
        ]}
        highlightRows={s === 5 ? { 1: 'accent' } : { 4: 'accent' }}
        show={s >= 5}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.3}>
        Many teams do both: land raw data schema-on-read, then clean it into schema-on-write tables.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When the schema is checked',
  steps: [
    { caption: 'A **schema** is the agreed shape of data: here, `id` is a whole number and `amount` is a decimal. This file breaks it: row 3 says `abc`. The only question is **when** someone notices.', duration: 9000 },
    { caption: '**Schema-on-write** checks every row as it is stored, like inserting into a typed database table. Rows 1, 2 and 4 pass the check and land in the table; `3,abc` is **rejected** at the door.', duration: 10000 },
    { caption: 'Everything inside the table now fits the schema, so a reader can trust it: `SUM(amount)` is 40.50. The cost is up-front work: the schema must exist before loading, and bad rows block or delay the load.', duration: 10000 },
    { caption: '**Schema-on-read** stores the file exactly as it arrived. Nothing is checked, so loading is instant and any shape of data is accepted, even data nobody has designed a schema for yet.', duration: 9000 },
    {
      caption: 'Later a **reader** applies the schema while querying, and tries to treat `abc` as a number. The load never complained; the error surfaces **now**, at read time, in whoever runs the query.',
      duration: 10000,
      checkpoint: {
        prompt: 'In the schema-on-read lane, nothing checked the file when it was stored. When does `3,abc` cause a problem?',
        options: ['When the file is stored', 'When someone reads it and treats amount as a number'],
        answer: 1,
        explanation: 'Schema-on-read applies the schema only at query time, so bad data is discovered by the reader, not the loader.',
      },
    },
    { caption: 'Side by side: write-time checking rejects bad rows at load and gives trusted, simple reads. Read-time checking loads anything fast, but every reader must interpret the data and errors show up late.', duration: 10000 },
    { caption: 'The interview answer: schema-on-write validates when data is stored (a **warehouse**); schema-on-read stores raw data and applies the schema when queried (a **data lake**). Many teams land raw first, then clean into tables.', duration: 10000 },
  ],
  Scene,
});

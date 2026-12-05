'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const COLS = ['id', 'name', 'city'];
type Row = [number, string, string];
const BASE: Row[] = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
];
const withLeeds: Row[] = BASE.map((r) => (r[0] === 2 ? [2, 'Ben', 'Leeds'] : r));
const withEli: Row[] = [...BASE, [5, 'Eli', 'Delhi']];
const both: Row[] = [...withLeeds, [5, 'Eli', 'Delhi']];
const keys = (rows: Row[]) => rows.map((r) => r[0]);

const A: [number, number] = [100, 260];
const B: [number, number] = [100, 560];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const filePhase = s <= 3;
  const fileRows = c.pick<Row[]>({ 0: BASE, 2: withLeeds, 3: withEli });
  const dbRows = c.pick<Row[]>({ 4: both });
  const reqA = c.pick<string | null>({ 0: null, 4: "set Ben's city to Leeds", 5: null, 6: 'who lives in Pune?', 7: null });
  const reqB = c.pick<string | null>({ 0: null, 4: 'add Eli from Delhi', 5: "add a customer with id 'abc'", 6: null });
  return (
    <>
      <SceneTitle sub="why shared data needs more than a file">What a database is</SceneTitle>
      <NetNode kind="user" x={A[0]} y={A[1]} size={80} label="user A" />
      <NetNode kind="user" x={B[0]} y={B[1]} size={80} label="user B" />

      {/* phase 1: a shared spreadsheet file */}
      <Table x={600} y={200} colW={[60, 110, 150]} rowH={46} columns={COLS} rows={fileRows} rowKeys={keys(fileRows)} label="shared spreadsheet file" highlightRows={s === 2 ? { 1: 'success' } : s === 3 ? { 1: 'danger' } : {}} show={filePhase} />
      <Table x={190} y={160} colW={[50, 90, 120]} rowH={40} columns={COLS} rows={withLeeds} rowKeys={keys(withLeeds)} label="A's copy" highlightRows={{ 1: 'accent' }} show={s >= 1 && s <= 2} />
      <Table x={190} y={440} colW={[50, 90, 120]} rowH={40} columns={COLS} rows={withEli} rowKeys={keys(withEli)} label="B's copy" highlightRows={{ 4: 'info' }} show={s >= 1 && s <= 3} />
      <Arrow from={[455, 260]} to={[590, 300]} label="save" labelSize="xs" tone="accent" show={s === 2} />
      <Arrow from={[455, 560]} to={[590, 420]} label="save" labelSize="xs" tone="info" show={s === 3} />
      <Label x={760} y={540} size="sm" weight={620} tone="danger" wrap={360} show={s === 3}>
        Leeds is gone: the last save replaced the whole file
      </Label>

      {/* phase 2: everyone goes through the DBMS */}
      <NetNode kind="db" x={470} y={410} size={120} label="DBMS" active={s >= 4 && s <= 6} show={!filePhase} />
      <Table x={640} y={250} colW={[60, 100, 150]} rowH={46} columns={COLS} rows={dbRows} rowKeys={keys(dbRows)} label="customers table" highlightRows={s === 4 ? { 1: 'success', 4: 'success' } : s === 6 ? { 0: 'accent', 2: 'accent' } : {}} show={!filePhase} />
      <Arrow from={[536, 410]} to={[630, 410]} tone="muted" head="both" show={!filePhase} />
      <Arrow from={[150, 270]} to={[405, 380]} tone="accent" show={!filePhase && reqA !== null} />
      <Arrow from={[150, 550]} to={[405, 440]} tone={s === 5 ? 'danger' : 'info'} show={!filePhase && reqB !== null} />
      <Label x={170} y={190} anchor="start" size="sm" mono tone="accent" show={!filePhase && reqA !== null}>
        {reqA ?? ''}
      </Label>
      <Label x={170} y={660} anchor="start" size="sm" mono tone={s === 5 ? 'danger' : 'info'} show={!filePhase && reqB !== null}>
        {reqB ?? ''}
      </Label>
      <Label x={470} y={570} size="sm" tone="muted" wrap={300} show={s === 4}>
        same row? the second change waits its turn
      </Label>
      <Box x={470} y={590} w={320} h={70} label="rejected" sub="rule: id is a whole number" tone="danger" fill="soft" show={s === 5} />
      <Label x={790} y={600} size="sm" weight={620} tone="accent" show={s === 6}>
        answer: Asha, Chen
      </Label>

      {/* summary */}
      {['one shared copy', 'rules on every change', 'fast answers to questions', 'crash-safe saves'].map((t, i) => (
        <Label key={t} x={640} y={580 + i * 40} anchor="start" size="sm" tone="success" show={s >= 7} delay={i * 0.12}>
          {`✓ ${t}`}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'A shared file vs a database',
  steps: [
    { caption: 'A small shop keeps its customers in a **spreadsheet**: one file with an id, a name and a city per customer. Two staff members, A and B, both need to update it.' },
    { caption: 'Each opens the file and gets their **own copy**. A changes Ben\'s city to Leeds. At the same time, B adds a new customer, Eli.' },
    { caption: 'A saves first. The file now says Ben lives in Leeds. Then B saves the copy B opened earlier.' },
    {
      caption: 'B\'s copy still says London, and saving writes the **whole file**. A\'s change silently disappears. Nobody gets an error; the data is just wrong.',
      duration: 8000,
      checkpoint: {
        prompt: 'B saves a copy that was opened before A\'s change. What happens to "Leeds"?',
        options: ['Both changes are merged', 'Leeds is lost: B\'s copy replaces the whole file', 'The spreadsheet refuses to save', 'Leeds is kept and Eli is lost'],
        answer: 1,
        explanation: 'Saving writes the whole file. B\'s copy still says London, so A\'s change silently disappears: the last save wins.',
      },
    },
    { caption: 'A **database** works differently. Nobody touches the stored data directly. Every request goes to the **DBMS**, the database management system, which applies each change to the one shared table, row by row. Both changes survive.', duration: 9000 },
    { caption: 'The DBMS also **enforces rules**. The id column is declared to hold whole numbers, so a request to add a customer with id `abc` is rejected before it can damage the data.' },
    { caption: 'And it **answers questions**. "Who lives in Pune?" is a request too. The DBMS finds the matching rows and sends back the answer, even when the table holds millions of rows.' },
    { caption: 'That is a database: an organized, shared store of data, managed by a DBMS that keeps one copy, checks rules, coordinates many users, answers questions and saves every change safely.', duration: 8000 },
  ],
  Scene,
});

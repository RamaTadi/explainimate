'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const QUERY = `SELECT name
FROM customers
WHERE city = 'Pune';`;

const PLAN = ['1. read the customers rows', "2. keep rows where city = 'Pune'", '3. return their name'];

const BUCKETS = [
  { id: 'DDL', sub: 'structure' },
  { id: 'DML', sub: 'change rows' },
  { id: 'DQL', sub: 'read rows' },
  { id: 'DCL', sub: 'permissions' },
  { id: 'TCL', sub: 'transactions' },
];
const BX = (i: number) => 120 + i * 190;
const BY = 300;

// keyword, bucket index, slot in bucket, pool position, step it is sorted at
const KW: { k: string; b: number; slot: number; px: number; py: number; at: number }[] = [
  { k: 'CREATE', b: 0, slot: 0, px: 140, py: 560, at: 4 },
  { k: 'ALTER', b: 0, slot: 1, px: 560, py: 620, at: 4 },
  { k: 'DROP', b: 0, slot: 2, px: 820, py: 560, at: 4 },
  { k: 'INSERT', b: 1, slot: 0, px: 300, py: 620, at: 4 },
  { k: 'UPDATE', b: 1, slot: 1, px: 700, py: 560, at: 4 },
  { k: 'DELETE', b: 1, slot: 2, px: 120, py: 680, at: 4 },
  { k: 'SELECT', b: 2, slot: 0, px: 440, py: 560, at: 4 },
  { k: 'GRANT', b: 3, slot: 0, px: 820, py: 680, at: 6 },
  { k: 'REVOKE', b: 3, slot: 1, px: 440, py: 680, at: 6 },
  { k: 'COMMIT', b: 4, slot: 0, px: 860, py: 620, at: 6 },
  { k: 'ROLLBACK', b: 4, slot: 1, px: 640, py: 680, at: 6 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const intro = s <= 2;
  const lit = c.pick<number | null>({ 0: null, 4: 2, 5: null, 6: 3, 7: null });
  return (
    <>
      <SceneTitle sub="Structured Query Language: you say what, the engine decides how">What SQL is</SceneTitle>

      {/* steps 0-2: a declarative request */}
      <CodeBlock x={40} y={160} w={480} lang="sql" code={QUERY} title="you write: WHAT you want" show={intro} />
      <Arrow from={[530, 240]} to={[640, 240]} tone="accent" show={intro} />
      <NetNode kind="db" x={720} y={240} size={110} label="database engine" active={s === 1} show={intro} />
      <Box x={720} y={470} w={460} h={150} dashed tone="muted" fill="none" tag="engine decides HOW" show={s >= 1 && intro} />
      {PLAN.map((p, i) => (
        <Label key={p} x={510} y={430 + i * 40} anchor="start" size="sm" tone="muted" show={s >= 1 && intro} delay={i * 0.15}>
          {p}
        </Label>
      ))}
      <Table x={60} y={420} colW={[200]} columns={['name']} rows={[['Asha'], ['Chen']]} rowKeys={['a', 'c']} label="result" highlightRows={{ 0: 'success', 1: 'success' }} show={s === 2} />

      {/* steps 3-7: the five sub-languages */}
      {BUCKETS.map((b, i) => (
        <Box key={b.id} x={BX(i)} y={BY} w={170} h={90} label={b.id} sub={b.sub} tone={lit === i ? 'accent' : 'ink'} fill={lit === i ? 'soft' : 'surface'} glow={s === 6 && i === 3} show={s >= 3} delay={i * 0.08} />
      ))}
      {KW.map((w) => {
        const sorted = s >= w.at;
        return (
          <Label key={w.k} x={sorted ? BX(w.b) : w.px} y={sorted ? BY + 80 + w.slot * 40 : w.py} size="sm" mono weight={600} tone={sorted ? 'ink' : 'muted'} show={s >= 3}>
            {w.k}
          </Label>
        );
      })}
      <Label x={500} y={500} size="sm" tone="accent" mono show={s === 5}>
        GRANT SELECT ON customers TO analyst;
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s >= 7}>
        a transaction = a group of changes that all happen, or none do
      </Label>
      <Label x={500} y={660} size="sm" tone="faint" wrap={880} show={s >= 7}>
        some books count SELECT as part of DML
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Say what, not how',
  steps: [
    { caption: '**SQL**, Structured Query Language, is how you talk to a relational database. This statement asks for the names of customers who live in Pune.' },
    { caption: 'Notice what it does **not** say: how to search. The **database engine**, the part of the database that runs SQL, works out the steps itself. That is what **declarative** means: you state the result, not the recipe.', duration: 9000 },
    { caption: 'The engine runs its plan and returns a result: Asha and Chen. If the table grows, the engine may pick a faster plan, and your query does not change.' },
    { caption: 'SQL has a handful of command words. They fall into **five groups**, by what they act on: structure, rows, reading, permissions and transactions.' },
    { caption: '**DDL** (data definition) shapes tables: `CREATE`, `ALTER`, `DROP`. **DML** (data manipulation) changes rows: `INSERT`, `UPDATE`, `DELETE`. **DQL** (data query) reads rows: `SELECT`.', duration: 10000 },
    { caption: 'Two groups are left: one decides who may do what, the other groups changes together. Here is a statement from one of them: it lets a user called `analyst` read the customers table.' },
    {
      caption: '**DCL** (data control) handles permissions: `GRANT` and `REVOKE`. **TCL** (transaction control) handles **transactions**: `COMMIT` makes a group of changes permanent, `ROLLBACK` cancels them.',
      duration: 9000,
      checkpoint: {
        prompt: 'GRANT SELECT ON customers TO analyst; lets the analyst user read the customers table. Which group is GRANT in?',
        options: ['DDL', 'DML', 'DCL', 'TCL'],
        answer: 2,
        explanation: 'GRANT and REVOKE control permissions, so they are DCL, data control language.',
      },
    },
    { caption: 'So: SQL is declarative, and its commands sort into DDL for structure, DML for changing rows, DQL for reading, DCL for permissions and TCL for transactions.' },
  ],
  Scene,
});

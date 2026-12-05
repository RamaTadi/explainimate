'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const Q = {
  noName: 'SELECT id, amount * 2\nFROM orders;',
  named: 'SELECT id, amount * 2 AS doubled\nFROM orders;',
  rename: 'SELECT name AS customer_name,\n       city AS home_city\nFROM customers;',
  join: 'SELECT o.id, c.name, o.amount\nFROM orders AS o\nJOIN customers AS c\n  ON o.customer_id = c.id;',
  bad: 'SELECT id, amount * 2 AS doubled\nFROM orders\nWHERE doubled > 30;',
  fixed: 'SELECT id, amount * 2 AS doubled\nFROM orders\nWHERE amount * 2 > 30\nORDER BY doubled;',
};

type Res = { cols: string[]; w: number[]; rows: (string | number)[][]; hl?: number };
const DOUBLED = [[101, '60.00'], [102, '25.00'], [103, '16.00'], [104, '90.00']];
const RES: Record<string, Res> = {
  noName: { cols: ['id', '?column?'], w: [90, 160], rows: DOUBLED, hl: 1 },
  named: { cols: ['id', 'doubled'], w: [90, 160], rows: DOUBLED, hl: 1 },
  rename: { cols: ['customer_name', 'home_city'], w: [210, 160], rows: [['Asha', 'Pune'], ['Ben', 'London'], ['Chen', 'Pune'], ['Dana', 'Austin']], hl: 0 },
  join: { cols: ['id', 'name', 'amount'], w: [90, 100, 120], rows: [[101, 'Asha', '30.00'], [102, 'Chen', '12.50'], [103, 'Asha', '8.00'], [104, 'Ben', '45.00']] },
  fixed: { cols: ['id', 'doubled'], w: [90, 160], rows: [[101, '60.00'], [104, '90.00']] },
};

const STAGES = ['FROM', 'WHERE', 'SELECT', 'ORDER BY'];
const stageX = (i: number) => 150 + i * 235;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'noName', 1: 'named', 2: 'rename', 3: 'join', 4: 'bad', 6: 'fixed' });
  const res = s === 4 || s === 5 ? null : RES[qk];
  const hlLines = c.pick<number[]>({ 0: [1], 1: [1], 2: [1, 2], 3: [2, 3], 4: [], 5: [3], 6: [3, 4] });
  const pipe = s >= 4;
  return (
    <>
      <SceneTitle sub="AS gives a column or a table a temporary name">Aliases</SceneTitle>
      <CodeBlock x={40} y={150} w={540} lang="sql" code={Q[qk]} highlight={hlLines} highlightTone={s === 5 ? 'danger' : 'accent'} title="query" />

      <Table key={qk} x={620} y={190} colW={res?.w ?? [100]} columns={res?.cols ?? ['']} rows={res?.rows ?? []} rowKeys={res?.rows.map((r) => r[0] as number) ?? []} label="result (temporary)" highlightCols={res?.hl !== undefined && s <= 2 ? { [res.hl]: s === 0 ? 'warning' : 'success' } : {}} show={res !== null} />
      <Label x={780} y={500} size="sm" tone="muted" wrap={340} show={s === 1 || s === 2}>
        only the result is renamed; the stored table is unchanged
      </Label>

      {/* step 3: table aliases */}
      <Label x={60} y={450} anchor="start" size="sm" mono tone="accent" show={s === 3}>
        orders AS o
      </Label>
      <Label x={60} y={495} anchor="start" size="sm" mono tone="info" show={s === 3}>
        customers AS c
      </Label>
      <Label x={330} y={472} anchor="start" size="sm" tone="muted" wrap={300} show={s === 3}>
        o.id is the order&apos;s id, c.id the customer&apos;s
      </Label>

      {/* steps 4-6: the order a query runs in */}
      {STAGES.map((st, i) => (
        <Box key={st} x={stageX(i)} y={530} w={190} h={72} label={st} mono labelSize="sm" tone={i === 2 ? 'accent' : s === 5 && i === 1 ? 'danger' : 'ink'} fill={i === 2 ? 'soft' : 'surface'} glow={s === 4 && i === 2} show={pipe} delay={i * 0.1} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[stageX(i) + 99, 530]} to={[stageX(i + 1) - 99, 530]} tone="muted" show={pipe} />
      ))}
      <Label x={stageX(2)} y={600} size="xs" tone="accent" show={pipe}>
        aliases are born here
      </Label>
      <Label x={60} y={460} anchor="start" size="sm" tone="muted" show={s === 4}>
        the order the database runs each part:
      </Label>
      <Label x={500} y={680} size="sm" mono tone="danger" wrap={900} show={s === 5}>
        {'ERROR: column "doubled" does not exist'}
      </Label>
      <Label x={780} y={300} size="sm" tone="danger" wrap={340} show={s === 5}>
        WHERE runs before SELECT has created the alias
      </Label>
      <Label x={500} y={680} size="sm" tone="success" wrap={900} show={s === 6}>
        WHERE repeats the expression; ORDER BY runs after SELECT, so it can use doubled
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Temporary names with AS',
  steps: [
    { caption: 'A calculated column such as `amount * 2` comes back with a meaningless header, `?column?`. Whoever reads the result has to guess what it means.' },
    { caption: 'Add **`AS doubled`** and the result column is called `doubled`. This is a **column alias**: a temporary name that exists only in this query\'s result.' },
    { caption: 'Plain columns can be renamed too, for a friendlier report. `customers` still has columns called `name` and `city`; only the result headers change.' },
    { caption: 'A **table alias** gives a table a short name: `orders AS o`, `customers AS c`. Then `o.amount` means "amount from orders". Here `JOIN` combines matching rows of both tables (it has its own lessons), and since both have an `id`, `o.id` and `c.id` say which one you mean.', duration: 11000 },
    { caption: 'Can you use a column alias in `WHERE`? It depends on the order the database **runs** a query: `FROM`, then `WHERE`, then `SELECT`, then `ORDER BY`. Aliases are created in `SELECT`.', duration: 9000 },
    {
      caption: 'So `WHERE doubled > 30` fails: when `WHERE` runs, `SELECT` has not run yet, and `doubled` does not exist.',
      checkpoint: {
        prompt: 'SELECT id, amount * 2 AS doubled FROM orders WHERE doubled > 30; What happens?',
        options: ['Returns orders 101 and 104', 'Error: column "doubled" does not exist', 'Returns all four orders', 'Returns no rows'],
        answer: 1,
        explanation: 'WHERE runs before SELECT, and the alias doubled is only created in SELECT, so WHERE cannot see it.',
      },
    },
    { caption: 'The fix: repeat the expression in `WHERE`. `ORDER BY` runs after `SELECT`, so it **can** use the alias. The result: orders 101 and 104, sorted by `doubled`.', duration: 8000 },
  ],
  Scene,
});

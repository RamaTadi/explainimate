'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CUST = [
  [1, 'Asha'],
  [2, 'Ben'],
  [3, 'Chen'],
  [4, 'Dana'],
] as const;
type Ord = readonly [number, number | null];
const ORD: Ord[] = [
  [101, 1],
  [102, 3],
  [103, 1],
  [104, 2],
];

const PANELS = [
  { rule: 'CASCADE', x: 180, tone: 'danger' as Tone, use: 'child is part of the parent' },
  { rule: 'SET NULL', x: 500, tone: 'warning' as Tone, use: 'child should survive alone' },
  { rule: 'RESTRICT', x: 820, tone: 'info' as Tone, use: 'deleting it is likely a mistake' },
];
const PY = 440;
const RH = 40;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rowsFor = (p: number): Ord[] => {
    if (p === 0 && s >= 1) return ORD.filter((o) => o[1] !== 1);
    if (p === 1 && s >= 2) return ORD.map((o): Ord => (o[1] === 1 ? [o[0], null] : o));
    return ORD;
  };
  const hlFor = (p: number): Record<number, Tone> => {
    const rows = rowsFor(p);
    const out: Record<number, Tone> = {};
    const active = (p === 0 && s === 1) || (p === 1 && s === 2) || (p === 2 && s === 3) || s === 0;
    rows.forEach((o, i) => {
      if (active && (o[1] === 1 || (p === 1 && s >= 2 && o[1] === null))) out[i] = p === 1 && s >= 2 ? 'warning' : p === 2 && s >= 3 ? 'info' : 'accent';
    });
    return out;
  };
  return (
    <>
      <SceneTitle sub="what happens to the children when a parent is deleted">ON DELETE rules</SceneTitle>

      <CodeBlock x={40} y={150} w={560} lineH={40} lang="sql" code={'DELETE FROM customers\nWHERE id = 1;   -- Asha'} highlight={[2]} />
      <Table x={700} y={165} colW={[70, 110]} rowH={38} columns={['id', 'name']} rows={CUST} rowKeys={CUST.map((r) => r[0])} highlightRows={{ 0: 'accent' }} label="customers (parent)" />
      <Label x={40} y={300} anchor="start" size="sm" tone="muted" wrap={600} show={s === 0}>
        Asha has orders 101 and 103. Same delete, three foreign keys with different rules:
      </Label>

      {PANELS.map((p, i) => {
        const rows = rowsFor(i);
        return (
          <g key={p.rule}>
            <Label x={p.x} y={PY - 56} size="sm" mono weight={650} tone={p.tone}>
              {`ON DELETE ${p.rule}`}
            </Label>
            <Table x={p.x - 115} y={PY} colW={[80, 150]} rowH={RH} columns={['id', 'customer_id']} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={hlFor(i)} label="orders" stagger={0} />
          </g>
        );
      })}

      <Label x={180} y={PY + RH * 5 + 45} size="sm" tone="danger" wrap={290} show={s >= 1 && s <= 4}>
        Asha and her 2 orders are gone
      </Label>
      <Label x={500} y={PY + RH * 5 + 45} size="sm" tone="warning" wrap={290} show={s >= 2 && s <= 4}>
        orders kept, owner unknown
      </Label>
      <Label x={820} y={PY + RH * 5 + 45} size="sm" tone="info" wrap={290} show={s >= 3 && s <= 4}>
        rejected: nothing changes
      </Label>
      <Label x={40} y={300} anchor="start" size="sm" mono tone="info" wrap={620} show={s === 3}>
        ERROR: update or delete on table &quot;customers&quot; violates foreign key constraint
      </Label>
      <Label x={40} y={300} anchor="start" size="sm" tone="muted" wrap={620} show={s === 4}>
        no rule written? The default, NO ACTION, blocks the delete like RESTRICT.
      </Label>

      {PANELS.map((p) => (
        <Label key={`use-${p.rule}`} x={p.x} y={PY + RH * 5 + 45} size="sm" weight={650} tone={p.tone} wrap={290} show={s >= 5}>
          {p.use}
        </Label>
      ))}
      <Label x={40} y={300} anchor="start" size="sm" tone="danger" wrap={620} show={s === 6}>
        careful: CASCADE can chain through tables and still report DELETE 1
      </Label>
      <Label x={40} y={300} anchor="start" size="sm" tone="muted" wrap={620} show={s === 5}>
        ask: can the child make sense without its parent?
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When the parent row is deleted',
  steps: [
    { caption: 'We delete Asha, who still has orders 101 and 103. A foreign key forbids orphans, so the database needs a rule for those orders: the foreign key\'s **`ON DELETE`** rule.', duration: 9000 },
    {
      caption: '**`CASCADE`**: the children are deleted too. Asha goes, and both her orders go with her. PostgreSQL still reports `DELETE 1`, counting only the row you asked for.',
      duration: 9000,
      checkpoint: {
        prompt: 'The foreign key says ON DELETE CASCADE. Asha is deleted. What happens to orders 101 and 103?',
        options: ['They are deleted too', 'They stay, with customer_id NULL', 'The delete is rejected'],
        answer: 0,
        explanation: 'CASCADE carries the delete down to every child row that points at the deleted parent.',
      },
    },
    { caption: '**`SET NULL`**: the children stay, but their `customer_id` becomes NULL, meaning "no customer". The column must allow NULL for this to work.', duration: 8000 },
    { caption: '**`RESTRICT`**: the delete is **rejected** while any order points at Asha. Nothing changes; you must handle her orders first.', duration: 8000 },
    { caption: 'With **no rule written**, the default is `NO ACTION`, which in everyday use behaves like `RESTRICT`: the same foreign key error.', duration: 7500 },
    { caption: 'Choose by asking: can the child make sense without its parent? Order lines without their order: no, `CASCADE`. An order kept for the accounts: yes, `SET NULL`. A delete that is probably a mistake: `RESTRICT`.', duration: 10000 },
    { caption: 'Interview line: `ON DELETE` decides what happens to child rows: `CASCADE` deletes them, `SET NULL` keeps them with a NULL reference, `RESTRICT` (like the default) blocks the delete. Beware: `CASCADE` can chain and remove far more than one row.', duration: 10000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = [
  'CREATE SCHEMA sales;\n-- tables are named schema.table\nSELECT * FROM sales.orders;\nSELECT * FROM public.orders;',
  "CREATE ROLE analyst LOGIN PASSWORD '...';\n-- as analyst:\nSELECT * FROM sales.orders;",
  'GRANT USAGE ON SCHEMA sales TO analyst;\nGRANT SELECT ON sales.orders TO analyst;\n-- as analyst: SELECT works',
  '-- as analyst:\nSELECT * FROM sales.refunds;\nDELETE FROM sales.orders WHERE id = 101;',
  'REVOKE SELECT ON sales.orders\n  FROM analyst;\n-- as analyst:\nSELECT * FROM sales.orders;',
];
const ERR: Record<number, string> = {
  1: 'ERROR:  permission denied for schema sales',
  4: 'ERROR:  permission denied for table orders',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hl = c.pick<number[]>({ 0: [1], 1: [3], 2: [1, 2], 3: [2, 3], 4: [1, 2] });
  const user = s >= 1 && s <= 4;
  const ordersTone: Tone = s === 2 || s === 3 ? 'success' : s === 0 ? 'accent' : 'ink';
  return (
    <>
      <SceneTitle sub="group the tables, then decide who may do what">Schemas, GRANT and REVOKE</SceneTitle>

      <CodeBlock x={40} y={140} w={680} lineH={38} lang="sql" code={CODE[Math.min(s, 4)]!} highlight={hl} highlightTone={s === 4 ? 'warning' : 'accent'} show={s <= 4} />
      <Label x={40} y={345} anchor="start" size="sm" mono tone="danger" show={s in ERR}>
        {ERR[s] ?? ''}
      </Label>
      <Label x={40} y={310} anchor="start" size="sm" mono tone="danger" show={s === 3}>
        ERROR:  permission denied for table refunds
      </Label>
      <Label x={40} y={345} anchor="start" size="sm" mono tone="danger" show={s === 3}>
        ERROR:  permission denied for table orders
      </Label>

      {/* the database with two schemas */}
      <Box x={660} y={560} w={620} h={330} dashed fill="none" tone="faint" tag="database: shop" show={s <= 4} />
      <Box x={510} y={575} w={280} h={260} fill="soft" tone="accent" tag="schema sales" show={s <= 4} />
      <Box x={810} y={575} w={280} h={260} fill="soft" tone="info" tag="schema public" show={s <= 4} />
      <Box x={510} y={525} w={220} h={64} tone={ordersTone} mono labelSize="sm" label="orders" glow={s === 2} show={s <= 4} />
      <Box x={510} y={630} w={220} h={64} tone={s === 3 ? 'danger' : 'ink'} mono labelSize="sm" label="refunds" show={s <= 4} />
      <Box x={810} y={525} w={220} h={64} tone="ink" mono labelSize="sm" label="customers" show={s <= 4} />
      <Box x={810} y={630} w={220} h={64} tone={s === 0 ? 'info' : 'ink'} mono labelSize="sm" label="orders" show={s <= 4} />
      <Label x={40} y={350} anchor="start" size="sm" tone="muted" show={s === 0}>
        sales.orders and public.orders: same name, different tables
      </Label>

      {/* the user and its doors */}
      <Box x={150} y={575} w={220} h={90} tone="ink" label="analyst" sub="a role that can log in" show={user} />
      <Arrow from={[260, 560]} to={[370, 545]} tone="danger" dashed show={s === 1} />
      <Label x={150} y={505} size="sm" tone="danger" weight={650} show={s === 1}>
        no rights
      </Label>
      <Arrow from={[260, 555]} to={[398, 525]} tone={s === 4 ? 'danger' : 'success'} dashed={s === 4} show={s >= 2 && s <= 4} />
      <Label x={150} y={505} size="sm" tone={s === 4 ? 'danger' : 'success'} weight={650} show={s >= 2 && s <= 4}>
        {s === 4 ? 'revoked' : 'USAGE + SELECT'}
      </Label>
      <Arrow from={[260, 600]} to={[398, 630]} tone="danger" dashed show={s === 3} />
      <Label x={150} y={645} size="sm" tone="danger" weight={650} show={s === 3}>
        no right
      </Label>

      {/* step 5 */}
      <Label x={60} y={230} anchor="start" size="md" weight={650} show={s === 5}>
        Least privilege
      </Label>
      <Label x={60} y={310} anchor="start" size="sm" wrap={880} show={s === 5}>
        Give every user and every app only the rights its job needs: a reporting tool gets SELECT, never DELETE or DROP.
      </Label>
      <Label x={60} y={400} anchor="start" size="sm" tone="muted" wrap={880} show={s === 5}>
        Then a bug, a leaked password or a SQL injection can do far less damage.
      </Label>
      <Label x={60} y={480} anchor="start" size="sm" tone="muted" wrap={880} show={s === 5}>
        In practice: grant rights to a group role (say reporting) and add people to it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Opening and closing doors to tables',
  steps: [
    {
      caption: 'A **schema** is a named group of tables inside a database, like a folder. Tables are named `schema.table`, so `sales.orders` and `public.orders` are two different tables. `public` is the default schema.',
      duration: 10000,
    },
    {
      caption: 'A user is a **role** that can log in. A new role can connect, but it has **no rights** on other people\'s tables: reading `sales.orders` is refused.',
      duration: 8500,
    },
    {
      caption: '`GRANT` opens one door. `USAGE` lets `analyst` into the `sales` schema, and `SELECT` lets it read `sales.orders`. Now the read works.',
      duration: 9000,
    },
    {
      caption: 'Only that door is open. Reading `sales.refunds` is refused, and so is a `DELETE` on `sales.orders`: rights are granted one kind at a time (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).',
      duration: 10000,
      checkpoint: {
        prompt: 'analyst has USAGE on schema sales and SELECT on sales.orders. What happens with DELETE FROM sales.orders WHERE id = 101; ?',
        options: ['The row is deleted', 'ERROR: permission denied for table orders', 'Nothing happens, 0 rows deleted'],
        answer: 1,
        explanation: 'SELECT only allows reading. Deleting needs the separate DELETE right, which was never granted.',
      },
    },
    { caption: '`REVOKE` closes the door again: the right is taken back, and the next read of `sales.orders` is refused.', duration: 7000 },
    {
      caption: 'Interview line: a schema groups tables; `GRANT` gives a role one right on one object and `REVOKE` takes it back. Follow **least privilege**: every user and app gets only what its job needs.',
      duration: 10000,
    },
  ],
  Scene,
});

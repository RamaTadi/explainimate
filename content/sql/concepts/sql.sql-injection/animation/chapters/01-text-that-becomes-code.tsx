'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, ink, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CONCAT = '# app code: builds the SQL as text\nquery = ("SELECT * FROM customers "\n         "WHERE name = \'" + name + "\'")\ncur.execute(query)';
const PARAM = '# parameterized: value sent separately\ncur.execute(\n    "SELECT * FROM customers "\n    "WHERE name = %s",\n    (name,))';
const ALL = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
];
const EVIL = "x' OR '1'='1";

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const input = s === 0 ? 'Asha' : EVIL;
  const rows = s === 0 ? ALL.slice(0, 1) : s === 2 || s === 3 ? ALL : [];
  const hlRows: Record<number, Tone> = s === 0 ? { 0: 'success' } : s === 2 || s === 3 ? { 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger' } : {};
  const sent = s <= 3;
  return (
    <>
      <SceneTitle sub="when user text is glued into a query string">SQL injection</SceneTitle>

      <CodeBlock x={40} y={140} w={660} lineH={38} lang="python" code={s >= 4 ? PARAM : CONCAT} highlight={s >= 4 ? [3, 4, 5] : s === 3 ? [3] : []} highlightTone={s >= 4 ? 'success' : 'danger'} show={s <= 4} />

      {/* what the user typed */}
      <Label x={40} y={410} anchor="start" size="sm" tone="muted" show={s <= 4}>
        user types:
      </Label>
      <Box x={420} y={410} w={400} h={56} tone={s === 0 ? 'ink' : 'accent'} fill="soft" mono label={input} show={s <= 4} />

      {/* the text the database receives (string building) */}
      <Label x={40} y={480} anchor="start" size="sm" tone="muted" show={sent}>
        the database receives:
      </Label>
      <Label x={40} y={520} anchor="start" size="sm" mono show={sent}>
        SELECT * FROM customers
      </Label>
      <Label x={40} y={558} anchor="start" size="sm" mono show={sent && s === 0}>
        <tspan>WHERE name = &apos;</tspan>
        <tspan style={{ fill: ink('accent') }}>Asha</tspan>
        <tspan>&apos;;</tspan>
      </Label>
      <Label x={40} y={558} anchor="start" size="sm" mono show={sent && s >= 1 && s <= 2}>
        <tspan>WHERE name = &apos;</tspan>
        <tspan style={{ fill: ink('accent') }}>x&apos; OR &apos;1&apos;=&apos;1</tspan>
        <tspan>&apos;;</tspan>
      </Label>
      <Label x={40} y={558} anchor="start" size="sm" mono show={s === 3}>
        <tspan>WHERE name = </tspan>
        <tspan style={{ fill: ink('info') }}>&apos;x&apos;</tspan>
        <tspan style={{ fill: ink('danger'), fontWeight: 700 }}> OR &apos;1&apos;=&apos;1&apos;</tspan>
        <tspan>;</tspan>
      </Label>
      <Label x={40} y={612} anchor="start" size="sm" tone="info" show={s === 3}>
        &apos;x&apos;: a string, as intended
      </Label>
      <Label x={40} y={650} anchor="start" size="sm" tone="danger" weight={650} show={s === 3}>
        OR &apos;1&apos;=&apos;1&apos;: now SQL, always true
      </Label>
      <Label x={40} y={612} anchor="start" size="sm" tone="muted" wrap={540} show={s === 1}>
        the user&apos;s quote ends the string early
      </Label>

      {/* parameterized: two separate pieces */}
      <Box x={250} y={520} w={420} h={64} tone="ink" fill="surface" mono labelSize="sm" label="… WHERE name = $1" sub="the query (with a placeholder)" show={s === 4} />
      <Box x={250} y={612} w={420} h={64} tone="info" fill="soft" mono labelSize="sm" label={EVIL} sub="the value: only ever data" show={s === 4} />

      <Table x={640} y={500} colW={[60, 100, 120]} rowH={38} columns={['id', 'name', 'city']} rows={rows} rowKeys={rows.map((r) => r[0]!)} highlightRows={hlRows} label="result (temporary)" show={s !== 1 && s <= 4} />
      <Label x={780} y={570} size="sm" tone="success" weight={650} show={s === 4}>
        0 rows
      </Label>
      <Label x={780} y={620} size="sm" tone="muted" wrap={260} show={s === 4}>
        no customer has that name
      </Label>

      {/* step 5: review checklist */}
      <Label x={60} y={210} anchor="start" size="md" weight={650} show={s === 5}>
        What a reviewer checks
      </Label>
      <Label x={60} y={290} anchor="start" size="sm" tone="danger" wrap={880} show={s === 5}>
        ✗ SQL built with +, f-strings or format() from user input
      </Label>
      <Label x={60} y={350} anchor="start" size="sm" tone="success" wrap={880} show={s === 5}>
        ✓ every value passed as a parameter (%s / $1)
      </Label>
      <Label x={60} y={410} anchor="start" size="sm" tone="success" wrap={880} show={s === 5}>
        ✓ table or column names chosen from a fixed allow-list
      </Label>
      <Label x={60} y={470} anchor="start" size="sm" tone="success" wrap={880} show={s === 5}>
        ✓ the app&apos;s database user has only the rights it needs
      </Label>
      <Label x={60} y={560} anchor="start" size="sm" tone="muted" wrap={880} show={s === 5}>
        The bug passes every normal test: it only shows up when someone types a quote.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'User text that becomes SQL',
  steps: [
    {
      caption: 'A search box asks for a name, and the app **glues** it into the SQL text. Type `Asha` and the database receives a normal query: one row.',
      duration: 8500,
    },
    {
      caption: 'Now someone types `x\' OR \'1\'=\'1`. Gluing works the same way, but look at the text the database receives: the user\'s **quote** ended the string early.',
      duration: 9000,
    },
    {
      caption: 'The query returns **every customer**. The search box has been used to rewrite the query: that is **SQL injection**.',
      duration: 8000,
      checkpoint: {
        prompt: "The database receives: SELECT * FROM customers WHERE name = 'x' OR '1'='1'; How many customers come back?",
        options: ['0: nobody is called x', 'All 4', 'An error: the quotes do not match'],
        answer: 1,
        explanation: "The quotes do match. 'x' is a complete string, and OR '1'='1' is a condition that is true for every row, so all four customers match.",
      },
    },
    {
      caption: 'Why it works: the database gets **one piece of text** and cannot tell which part the programmer wrote and which part the user typed. `\'x\'` is a string; `OR \'1\'=\'1\'` became SQL.',
      duration: 10000,
    },
    {
      caption: 'The fix is a **parameterized query**: the SQL has a placeholder (`%s` in Python, `$1` in PostgreSQL) and the value travels **separately**. It is only ever data, so the query looks for that exact name: 0 rows.',
      duration: 11000,
    },
    {
      caption: 'Interview and code-review angle: the bug looks correct and passes normal tests. Look for SQL built from strings, insist on parameters, allow-list identifiers, and give the app a least-privilege database user.',
      duration: 10500,
    },
  ],
  Scene,
});

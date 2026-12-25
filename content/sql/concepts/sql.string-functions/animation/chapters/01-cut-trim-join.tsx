'use client';
import { Arrow, Cells, CodeBlock, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RAW = [' ', ' ', 'a', 's', 'h', 'a', ' ', 'r', 'a', 'o', ' ', ' '];
const CX = 80;
const CY = 330;
const CELL = 64;
const GAP = 6;

const CODE: Record<number, string> = {
  0: "SELECT '  asha rao  ';",
  1: "SELECT TRIM('  asha rao  ');",
  2: "SELECT UPPER(TRIM('  asha rao  '));",
  3: "SELECT SUBSTRING('ASHA RAO' FROM 1 FOR 4);",
  4: "SELECT SUBSTRING('ASHA RAO' FROM 6 FOR 3);",
  5: "SELECT name || ' from ' || UPPER(city) AS label\nFROM customers;",
  6: "SELECT 'Asha' || NULL;            -- NULL\nSELECT CONCAT('Asha', NULL, '!'); -- 'Asha!'",
};
const RESULT: Record<number, string> = {
  0: "12 characters: 2 spaces on each side",
  1: "→ 'asha rao'",
  2: "→ 'ASHA RAO'",
  3: "→ 'ASHA'",
  4: "→ 'RAO'",
};

const CUSTOMERS = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chars = s <= 4;
  const keep = s === 0 ? RAW.map((_, i) => i) : [2, 3, 4, 5, 6, 7, 8, 9];
  const values = keep.map((i) => (RAW[i] === ' ' ? null : s >= 2 ? RAW[i]!.toUpperCase() : RAW[i]!));
  const hl: Record<number, Tone> = {};
  let dim: number[] = [];
  if (s === 0) [0, 1, 10, 11].forEach((i) => (hl[i] = 'warning'));
  if (s === 3) {
    [0, 1, 2, 3].forEach((i) => (hl[i] = 'accent'));
    dim = [4, 5, 6, 7];
  }
  if (s === 4) {
    [5, 6, 7].forEach((i) => (hl[i] = 'accent'));
    dim = [0, 1, 2, 3, 4];
  }

  return (
    <>
      <SceneTitle sub="each function takes text in and gives new text out">String functions</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={40} lang="sql" code={CODE[s] ?? ''} highlight={s === 6 ? [] : [1]} highlightTone="accent" />

      {/* steps 0-4: the characters */}
      <Cells values={values} keys={keep} x={CX} y={CY} cell={CELL} gap={GAP} indices={false} highlight={hl} dim={dim} show={chars} />
      {keep.map((k, i) => (
        <Label key={`p${k}`} x={cellX(CX, i, CELL, GAP)} y={CY + CELL / 2 + 26} size="xs" mono tone={hl[i] ? 'accent' : 'faint'} show={chars}>
          {String(i + 1)}
        </Label>
      ))}
      <Label x={CX} y={CY + 120} anchor="start" size="xs" tone="muted" show={chars}>
        · marks a space; the small numbers are positions, counted from 1
      </Label>
      <Label key={`r${s}`} x={CX} y={CY + 200} anchor="start" size="lg" mono weight={650} tone={s === 0 ? 'warning' : 'success'} show={chars}>
        {RESULT[s] ?? ''}
      </Label>
      <Label x={CX} y={CY + 270} anchor="start" size="sm" tone="muted" wrap={840} show={s === 2}>
        nested: the innermost function runs first, TRIM then UPPER
      </Label>
      <Label x={CX} y={CY + 270} anchor="start" size="sm" tone="muted" wrap={840} show={s === 3}>
        start at position 1, take 4 characters
      </Label>
      <Label x={CX} y={CY + 270} anchor="start" size="sm" tone="muted" wrap={840} show={s === 4}>
        start at position 6, take 3: position 5 is the space
      </Label>

      {/* step 5: once per row */}
      <Table x={40} y={330} label="customers (stored table)" columns={['id', 'name', 'city']} colW={[60, 90, 120]} rows={CUSTOMERS} rowKeys={[1, 2, 3, 4]} highlightCols={{ 1: 'info', 2: 'accent' }} show={s === 5} />
      <Arrow from={[330, 455]} to={[500, 455]} tone="muted" label="per row" show={s === 5} delay={0.3} />
      <Table
        x={520}
        y={330}
        label="result (temporary)"
        columns={['label']}
        colW={[280]}
        rows={CUSTOMERS.map((r) => [`${r[1]} from ${String(r[2]).toUpperCase()}`])}
        rowKeys={[1, 2, 3, 4]}
        highlightCols={{ 0: 'success' }}
        stagger={0.2}
        show={s === 5}
        delay={0.4}
      />
      <Label x={40} y={640} anchor="start" size="sm" tone="muted" wrap={900} show={s === 5}>
        the stored table is unchanged: functions only shape the result
      </Label>

      {/* step 6: NULL */}
      <Label x={60} y={330} anchor="start" size="md" mono weight={650} tone="danger" show={s === 6}>
        {"'Asha' || NULL  →  NULL"}
      </Label>
      <Label x={60} y={400} anchor="start" size="sm" tone="muted" wrap={860} show={s === 6}>
        text joined to an unknown value is unknown: the whole label is lost
      </Label>
      <Label x={60} y={500} anchor="start" size="md" mono weight={650} tone="success" show={s === 6} delay={0.3}>
        {"CONCAT('Asha', NULL, '!')  →  'Asha!'"}
      </Label>
      <Label x={60} y={570} anchor="start" size="sm" tone="muted" wrap={860} show={s === 6} delay={0.3}>
        CONCAT treats NULL as empty text
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Cut, trim, change case, join',
  steps: [
    { caption: 'A customer typed their name as `\'  asha rao  \'`: two stray spaces on each side and no capitals. A **string** is just a row of characters, and **string functions** turn one string into a new one.', duration: 9000 },
    { caption: '**`TRIM`** removes spaces from **both ends**. The space in the middle stays: it is part of the name.' },
    { caption: '**`UPPER`** changes every letter to a capital (`LOWER` does the opposite). Functions nest, and the **innermost runs first**: TRIM, then UPPER.' },
    { caption: '**`SUBSTRING(text FROM start FOR length)`** cuts out a piece. Positions start at **1**, not 0. `FROM 1 FOR 4` takes characters 1 to 4: `\'ASHA\'`.', duration: 8500 },
    {
      caption: '`FROM 6 FOR 3` gives `\'RAO\'`. Position 5 is the space, so the surname starts at 6.',
      checkpoint: {
        prompt: "What does SUBSTRING('ASHA RAO' FROM 6 FOR 3) return?",
        options: ["'RAO'", "' RA'", "'AO'"],
        answer: 0,
        explanation: 'Positions count from 1. A-S-H-A are 1 to 4, the space is 5, so R-A-O are 6 to 8.',
      },
    },
    { caption: 'On a table, the function runs **once per row**. `UPPER(city)` runs first, then **`||`** joins (concatenates) the pieces into one label. The stored table is not changed.', duration: 8500 },
    { caption: 'One trap: **NULL** means unknown, and text joined to an unknown is unknown, so `\'Asha\' || NULL` is NULL. **`CONCAT`** treats NULL as empty text. Use it when a column can be NULL.', duration: 9000 },
  ],
  Scene,
});

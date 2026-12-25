'use client';
import { Arrow, Brace, Box, CodeBlock, Counter, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ALL = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112];
const X0 = 70;
const CELL = 62;
const GAP = 8;
const CY = 500;
const cx = (i: number) => cellX(X0, i, CELL, GAP);

const HEAD = 'SELECT id, amount\nFROM orders';
const CODE: Record<number, string> = {
  0: `${HEAD}\nORDER BY id\nLIMIT 3;            -- page 1`,
  1: `${HEAD}\nORDER BY id\nLIMIT 3 OFFSET 6;   -- page 3`,
  2: `${HEAD}\nORDER BY id\nLIMIT 3 OFFSET 29997;  -- page 10,000`,
  3: `${HEAD}\nORDER BY id\nLIMIT 3 OFFSET 3;   -- page 2`,
  4: `${HEAD}\nWHERE id > 103   -- last id seen\nORDER BY id\nLIMIT 3;`,
  5: `${HEAD}\nWHERE id > 30097   -- last id seen\nORDER BY id\nLIMIT 3;`,
  6: `SELECT id, ordered_on\nFROM orders\nWHERE (ordered_on, id) > (DATE '2026-02-11', 103)\nORDER BY ordered_on, id\nLIMIT 3;`,
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const deleted = c.during(3, 3);
  const ids = deleted ? ALL.filter((id) => id !== 102) : ALL;
  const idx = (id: number) => ids.indexOf(id);

  const tones: Record<number, Tone> = {};
  const mark = (list: number[], t: Tone) => list.forEach((id) => (tones[idx(id)] = t));
  if (s === 0) mark([101, 102, 103], 'accent');
  if (s === 1) {
    mark([101, 102, 103, 104, 105, 106], 'danger');
    mark([107, 108, 109], 'accent');
  }
  if (s === 3) {
    mark([101, 103, 104], 'danger');
    mark([105, 106, 107], 'accent');
  }
  if (s === 4) mark([104, 105, 106], 'accent');
  if (s === 3) tones[idx(104)] = 'warning';
  const dim = s === 2 || s === 5 || s === 6 ? ids.map((_, i) => i) : [];

  const read = c.pick({ 0: 3, 1: 9, 2: 30000, 3: 6, 4: 3 });
  const codeLines = c.pick(CODE).split('\n').length;
  const offsetStep = s <= 3;

  return (
    <>
      <SceneTitle sub="skip rows by counting, or seek past the last key">Pagination: OFFSET vs keyset</SceneTitle>

      <CodeBlock
        x={40}
        y={130}
        w={s === 6 ? 920 : 620}
        lineH={40}
        lang="sql"
        code={c.pick(CODE)}
        highlight={s >= 4 ? [3] : [codeLines]}
        highlightTone={s >= 4 ? 'success' : 'accent'}
        show={!final}
      />

      {/* rows read counter */}
      <Counter x={820} y={210} value={read} size="xl" tone={offsetStep && s > 0 ? 'danger' : 'success'} label="ROWS READ TO RETURN 3" show={s <= 4} />
      <Counter x={820} y={190} value={30000} size="lg" tone="danger" label="OFFSET, PAGE 10,000" show={c.during(5, 5)} />
      <Counter x={820} y={310} value={3} size="lg" tone="success" label="KEYSET, PAGE 10,000" show={c.during(5, 5)} />

      {/* the sorted rows */}
      <Label x={X0 - 30} y={CY - 70} anchor="start" size="sm" tone="muted" show={!final && s !== 6 && s !== 3 && s !== 4}>
        orders, sorted by id (one box = one row, labelled by id)
      </Label>
      {ids.map((id, i) => (
        <Box
          key={id}
          x={cx(i)}
          y={CY}
          w={CELL}
          h={CELL}
          label={String(id)}
          mono
          labelSize="sm"
          tone={tones[i] ?? 'ink'}
          fill={tones[i] ? 'soft' : 'none'}
          opacity={dim.length ? 0.3 : 1}
          show={!final && s !== 6}
        />
      ))}

      {/* OFFSET: skipped rows */}
      <Brace x1={cx(0) - CELL / 2} x2={cx(5) + CELL / 2} y={CY + 42} label="read, then thrown away" tone="danger" show={c.during(1, 1)} />
      <Brace x1={cx(6) - CELL / 2} x2={cx(8) + CELL / 2} y={CY + 42} label="returned" tone="accent" show={c.during(1, 1)} />
      <Label x={500} y={CY + 120} size="sm" weight={620} tone="danger" wrap={820} show={c.during(2, 2)}>
        Page 10,000 (3 rows per page): 29,997 rows read and discarded first
      </Label>

      {/* drift */}
      <Label x={cx(1)} y={CY - 70} size="sm" weight={650} tone="danger" show={c.during(3, 3)}>
        order 102 deleted
      </Label>
      <Label x={960} y={CY + 110} anchor="end" size="sm" tone="muted" show={c.during(3, 3)}>
        red: skipped by OFFSET 3 · accent: returned
      </Label>
      <Pointer x={cx(2)} y={CY + 42} dir="up" tone="warning" label="104: never shown" show={c.during(3, 3)} length={60} />

      {/* keyset */}
      <Pointer x={cx(2)} y={CY + 42} dir="up" tone="success" label="last id seen: 103" show={c.during(4, 4)} length={60} />
      <Arrow from={[cx(2), CY - 40]} to={[cx(3), CY - 40]} bend={-0.6} tone="success" label="index seeks here" show={c.during(4, 4)} trim={[4, 4]} />

      {/* tiebreak note */}
      <Label x={60} y={420} anchor="start" size="sm" tone="muted" wrap={880} show={c.during(6, 6)}>
        The sort key must be unique. Two orders on the same date tie, so id is added as a tiebreak and both are compared together.
      </Label>
      <Label x={60} y={520} anchor="start" size="sm" weight={620} tone="warning" wrap={880} show={c.during(6, 6)}>
        Trade-off: only next and previous page. No jumping straight to page 57.
      </Label>

      {/* summary */}
      <Box x={270} y={330} w={400} h={260} tone="danger" fill="soft" show={final} />
      <Label x={270} y={240} size="md" weight={650} tone="danger" show={final}>
        OFFSET
      </Label>
      <Label x={270} y={350} size="sm" wrap={340} show={final}>
        reads and discards every skipped row; deep pages slow; rows shift when data changes
      </Label>
      <Box x={730} y={330} w={400} h={260} tone="success" fill="soft" show={final} delay={0.15} />
      <Label x={730} y={240} size="md" weight={650} tone="success" show={final} delay={0.15}>
        keyset
      </Label>
      <Label x={730} y={350} size="sm" wrap={340} show={final} delay={0.15}>
        WHERE key &gt; last ORDER BY key LIMIT n; index seeks; every page costs the same
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="muted" wrap={860} show={final} delay={0.3}>
        Small lists and shallow pages: OFFSET is fine. Infinite scroll and APIs: keyset.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Skip rows or seek past the last key',
  steps: [
    { caption: 'Orders are shown **3 per page**, sorted by id. Page 1 is easy: `ORDER BY id LIMIT 3` reads 3 rows and returns them.' },
    { caption: 'Page 3 uses `OFFSET 6`. OFFSET does not jump: the database **reads the 6 skipped rows** in order, throws them away, then returns the next 3.', duration: 7500 },
    { caption: 'The skipped work grows with every page. Page 10,000 reads **30,000 rows** to return 3, so each page is slower than the one before.', duration: 7000 },
    {
      caption: 'OFFSET also **drifts**. You read page 1 (101, 102, 103), then order 102 is deleted. `OFFSET 3` now skips 101, 103 and 104, so **order 104 is never shown**. An insert would show a row twice.',
      checkpoint: {
        prompt: 'You read page 1 (orders 101, 102, 103). Then order 102 is deleted. Page 2 runs `ORDER BY id LIMIT 3 OFFSET 3`. Which orders come back?',
        options: ['104, 105, 106', '105, 106, 107', '103, 104, 105'],
        answer: 1,
        explanation: 'OFFSET counts rows in the list as it is now: 101, 103, 104 are skipped, so 104 is never seen.',
      },
      duration: 9500,
    },
    { caption: '**Keyset pagination** remembers the last id on the page (103) and asks for rows **after** it: `WHERE id > 103`. The primary key has an **index**, a sorted lookup structure, so the database seeks straight to 104 and reads only 3 rows.', duration: 9000 },
    { caption: 'Page 10,000 with keyset still reads **3 rows**, because it starts from a key, not a count. Deleted or inserted rows cannot shift it either.', duration: 7500 },
    { caption: 'Two rules. The sort key must be **unique**, so when sorting by date add `id` as a tiebreak and compare the pair. And keyset gives next and previous pages only, not "jump to page 57".', duration: 9000 },
    { caption: 'Interview answer: OFFSET reads and discards every skipped row and drifts when data changes; keyset uses `WHERE key > last ORDER BY key LIMIT n`, so an index seeks straight there and every page costs the same.', duration: 9000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Student table info · Dept table accent
 *   select (rows) warning · project (columns) success · join / result ink with success rows
 */

const STUDENT = [
  [1, 'Asha', 'CS'],
  [2, 'Ravi', 'Math'],
  [3, 'Mei', 'CS'],
  [4, 'Omar', 'EE'],
];
const DEPT = [
  ['CS', 'A'],
  ['Math', 'B'],
  ['EE', 'C'],
];

// expression-tree node positions: before and after pushing the select down
const TREE_BEFORE: Record<string, [number, number]> = { pi: [250, 220], sigma: [250, 340], join: [250, 460], st: [150, 590], dp: [350, 590] };
const TREE_AFTER: Record<string, [number, number]> = { pi: [250, 220], join: [250, 340], sigma: [150, 460], st: [150, 590], dp: [350, 590] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tableSteps = s <= 4;
  const tree = s >= 5 && s <= 6;
  const P = s >= 6 ? TREE_AFTER : TREE_BEFORE;

  const sRows: Record<number, Record<number, Tone>> = { 1: { 0: 'warning', 2: 'warning' } };
  const sCols: Record<number, Record<number, Tone>> = { 2: { 1: 'success' }, 3: { 2: 'success' }, 4: { 2: 'accent' } };

  const edge = (a: string, b: string, key: string) => {
    const [ax, ay] = P[a]!;
    const [bx, by] = P[b]!;
    return <Arrow key={key} from={[ax, ay + 32]} to={[bx, by - 32]} head="none" tone="faint" draw={false} show={tree} />;
  };
  const node = (k: string, label: string, sub: string, tone: Tone) => (
    <Box key={k} x={P[k]![0]} y={P[k]![1]} w={170} h={64} label={label} sub={sub} labelSize="sm" tone={tone} fill="soft" show={tree} glow={s === 6 && k === 'sigma'} glowTone="warning" />
  );

  return (
    <>
      <SceneTitle sub="every operator takes tables and returns a table">Relational algebra</SceneTitle>

      <Table x={40} y={190} label="Student" columns={['id', 'name', 'dept']} colW={[70, 120, 110]} rowH={46} rows={STUDENT} highlightRows={sRows[s] ?? {}} highlightCols={sCols[s] ?? {}} dimRows={s === 1 || s === 2 ? [1, 3] : []} show={tableSteps} />
      <Label x={190} y={490} size="sm" tone="muted" wrap={300} show={s === 0} delay={0.6}>
        a relation: a set of rows with the same columns
      </Label>

      {/* step 1: select */}
      <Box x={460} y={290} w={150} h={60} label="σ" sub="select: rows" labelSize="md" tone="warning" fill="soft" show={s === 1} delay={0.3} />
      <Arrow from={[340, 290]} to={[385, 290]} tone="warning" show={s === 1} delay={0.3} />
      <Arrow from={[535, 290]} to={[590, 290]} tone="warning" show={s === 1} delay={0.9} />
      <Table x={600} y={240} columns={['id', 'name', 'dept']} colW={[70, 120, 110]} rowH={46} rows={[STUDENT[0]!, STUDENT[2]!]} highlightRows={{ 0: 'warning', 1: 'warning' }} show={s === 1} delay={1.2} />
      <Label x={500} y={520} size="md" mono tone="warning" show={s === 1} delay={0.4}>
        {"σ dept='CS' (Student)"}
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" show={s === 1} delay={1.8}>
        this is SQL&apos;s WHERE, not SQL&apos;s SELECT
      </Label>

      {/* step 2: project */}
      <Box x={470} y={290} w={200} h={60} label="π" sub="project: columns" labelSize="md" tone="success" fill="soft" show={s === 2} delay={0.3} />
      <Arrow from={[340, 290]} to={[368, 290]} tone="success" show={s === 2} delay={0.3} />
      <Arrow from={[570, 290]} to={[594, 290]} tone="success" show={s === 2} delay={0.9} />
      <Table x={600} y={240} columns={['name']} colW={[160]} rowH={46} rows={[['Asha'], ['Mei']]} highlightCols={{ 0: 'success' }} show={s === 2} delay={1.2} />
      <Label x={500} y={520} size="md" mono tone="success" show={s === 2} delay={0.4}>
        {"π name (σ dept='CS' (Student))"}
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" show={s === 2} delay={1.8}>
        output of one operator is the input of the next
      </Label>

      {/* step 3: projection removes duplicates */}
      <Table x={600} y={240} columns={['dept']} colW={[160]} rowH={46} rows={[['CS'], ['Math'], ['EE']]} highlightCols={{ 0: 'success' }} show={s === 3} delay={0.8} stagger={0.3} />
      <Label x={500} y={520} size="md" mono tone="success" show={s === 3} delay={0.2}>
        π dept (Student)
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={760} show={s === 3} delay={1.8}>
        3 rows, not 4: a relation is a set, so the duplicate CS disappears (SQL needs DISTINCT for this)
      </Label>

      {/* step 4: join */}
      <Table x={600} y={190} label="Dept" columns={['dept', 'building']} colW={[110, 150]} rowH={46} rows={DEPT} highlightCols={{ 0: 'accent' }} show={s === 4} delay={0.2} />
      <Label x={500} y={470} size="md" mono show={s === 4} delay={0.6}>
        Student ⋈ Dept
      </Label>
      <Table x={210} y={510} columns={['id', 'name', 'dept', 'building']} colW={[70, 120, 110, 150]} rowH={44} rows={STUDENT.map((r, i) => [...r, DEPT.find((d) => d[0] === r[2])![1]] as (string | number)[])} highlightRows={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }} show={s === 4} delay={1.4} stagger={0.3} />
      <Label x={830} y={620} size="xs" tone="muted" wrap={220} show={s === 4} delay={2.8}>
        rows paired where dept matches
      </Label>

      {/* steps 5-6: an expression tree, and the optimiser's rewrite */}
      {edge('pi', s >= 6 ? 'join' : 'sigma', 'e1')}
      {edge(s >= 6 ? 'join' : 'sigma', s >= 6 ? 'sigma' : 'join', 'e2')}
      {edge(s >= 6 ? 'sigma' : 'join', 'st', 'e3')}
      {edge('join', 'dp', 'e4')}
      {node('pi', 'π', 'name, building', 'success')}
      {node('sigma', 'σ', "dept='CS'", 'warning')}
      {node('join', '⋈', 'on dept', 'ink')}
      {node('st', 'Student', '4 rows', 'info')}
      {node('dp', 'Dept', '3 rows', 'accent')}

      <Box x={710} y={270} w={460} h={160} tone="ink" fill="surface" show={s === 5} />
      <Label x={710} y={270} size="sm" mono show={s === 5}>
        {"SELECT name, building\nFROM Student\nJOIN Dept USING (dept)\nWHERE dept = 'CS'"}
      </Label>
      <Label x={710} y={430} size="sm" mono wrap={460} show={s === 5} delay={0.8}>
        {"π name, building (σ dept='CS' (Student ⋈ Dept))"}
      </Label>
      <Label x={710} y={540} size="sm" tone="muted" wrap={440} show={s === 5} delay={1.6}>
        SQL becomes a tree of operators; data flows up from the tables
      </Label>
      <Label x={710} y={300} size="sm" mono wrap={460} show={s === 6} delay={1.6}>
        {"π name, building (σ dept='CS' (Student) ⋈ Dept)"}
      </Label>
      <Label x={710} y={450} size="sm" tone="success" wrap={440} show={s === 6} delay={2.2}>
        same answer, but the join now sees 2 students instead of 4
      </Label>

      {/* step 7: the rest of the set */}
      <Table
        x={80}
        y={190}
        columns={['operator', 'does', 'SQL']}
        colW={[260, 340, 240]}
        rowH={56}
        rows={[
          ['σ select', 'keep matching rows', 'WHERE'],
          ['π project', 'keep columns', 'SELECT list'],
          ['⋈ join', 'pair matching rows', 'JOIN'],
          ['∪ union', 'rows in either', 'UNION'],
          ['− difference', 'in first, not second', 'EXCEPT'],
          ['× product', 'every pair of rows', 'CROSS JOIN'],
          ['ρ rename', 'new table/column name', 'AS'],
        ]}
        show={s === 7}
        stagger={0.2}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Operators take tables and return tables: σ filters rows, π picks columns, ⋈ combines matching rows. SQL becomes such an expression, and the optimiser rewrites it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Tables in, a table out',
  steps: [
    { caption: '**Relational algebra** is the maths under SQL. A table is called a **relation**: a set of rows. Each operator takes one or two relations and returns a new one, so operators chain.', duration: 10500 },
    { caption: '**Select**, written σ (sigma), keeps the **rows** where a condition is true. `σ dept=\'CS\'` keeps Asha and Mei. Careful: this is SQL\'s WHERE, not SQL\'s SELECT.', duration: 11000 },
    { caption: '**Project**, written π (pi), keeps chosen **columns**. Feed it the result of select and you get just the names. The output of one operator is the input of the next.', duration: 10500 },
    {
      caption: 'Project `dept` straight from Student: four students, but only **three rows**. A relation is a set, so duplicate rows vanish. (Plain SQL keeps them unless you write DISTINCT.)',
      duration: 11000,
      checkpoint: {
        prompt: 'Student has four rows with depts CS, Math, CS, EE. How many rows does π dept (Student) return?',
        options: ['4', '3', '2'],
        answer: 1,
        explanation: 'Relations are sets, so the second CS is a duplicate and is removed: CS, Math, EE.',
      },
    },
    { caption: '**Join**, written ⋈, pairs each Student row with the Dept row that has the same `dept`. It is every possible pair (a **Cartesian product**) followed by a select that keeps the matches.', duration: 11500 },
    { caption: 'A whole SQL query is a **tree of operators**: join the tables, select CS, project two columns. Rows flow up from the tables at the bottom.', duration: 10500 },
    { caption: 'Different trees can give the **same answer**. Moving the select **below** the join filters students first, so the join handles 2 rows instead of 4. The database\'s **optimiser** makes rewrites like this.', duration: 13000 },
    { caption: 'The full basic set: select, project and join, plus **union**, **difference**, **Cartesian product** and **rename**, each with a SQL counterpart.', duration: 9500 },
    { caption: 'The interview answer: relational algebra operators take tables and return tables. σ filters rows, π picks columns, ⋈ combines matching rows. SQL compiles to these expressions, which the optimiser rewrites, such as pushing a select below a join.', duration: 12000 },
  ],
  Scene,
});

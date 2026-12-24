'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = rows from newsletter, accent = rows from buyers, danger = a repeat that is removed, success = final rows.
const ALL = `SELECT name FROM newsletter
UNION ALL
SELECT name FROM buyers
ORDER BY name;`;
const DISTINCT = ALL.replace('UNION ALL', 'UNION');

const NEWS = ['Ana', 'Ben', 'Ana'] as const;
const BUYERS = ['Ben', 'Cara', 'Dev'] as const;
/** The six stacked rows; `repeat` marks a name already seen higher up. */
const STACK = [
  { id: 'n0', name: 'Ana', src: 'n', repeat: false },
  { id: 'n1', name: 'Ben', src: 'n', repeat: false },
  { id: 'n2', name: 'Ana', src: 'n', repeat: true },
  { id: 'b0', name: 'Ben', src: 'b', repeat: true },
  { id: 'b1', name: 'Cara', src: 'b', repeat: false },
  { id: 'b2', name: 'Dev', src: 'b', repeat: false },
];
const byId = (ids: string[]) => ids.map((i) => STACK.find((r) => r.id === i)!);
const SORTED = byId(['n0', 'n2', 'n1', 'b0', 'b1', 'b2']);
const UNIQUE = STACK.filter((r) => !r.repeat);

const RH = 46;
const NY = 300;
const BY = 530;
const RY = 320;
const AX = 380;
const UX = 720;
const rowY = (y: number, i: number) => y + RH * (i + 1) + RH / 2;
const fly = (src: 'n' | 'b', i: number, x: number): Point[] => [[85, rowY(src === 'n' ? NY : BY, i)], [x + 45, rowY(RY, src === 'n' ? i : i + 3)]];
const TO_ALL = STACK.map((r, i) => fly(r.src as 'n' | 'b', i % 3, AX));
const TO_UNION = STACK.map((r, i) => fly(r.src as 'n' | 'b', i % 3, UX));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const left = s === 1 ? STACK.slice(0, 3) : s === 6 ? SORTED : STACK;
  const right = c.at(5) ? UNIQUE : STACK;

  const srcTone = (r: { src: string }): Tone => (r.src === 'n' ? 'info' : 'accent');
  const leftTint: Record<number, Tone> = {};
  left.forEach((r, i) => (leftTint[i] = srcTone(r)));
  const rightTint: Record<number, Tone> = {};
  right.forEach((r, i) => (rightTint[i] = s === 4 && r.repeat ? 'danger' : srcTone(r)));

  return (
    <>
      <SceneTitle>UNION ALL keeps, UNION compares</SceneTitle>
      <CodeBlock x={40} y={90} w={445} lineH={34} lang="sql" code={ALL} lineNumbers={false} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2, 3], 3: [], 6: [4] })} />
      <CodeBlock x={515} y={90} w={445} lineH={34} lang="sql" code={DISTINCT} lineNumbers={false} focus highlight={c.pick<number[]>({ 0: [], 3: [2], 6: [4] })} show={c.at(3)} />

      <Table label="newsletter" columns={['name']} rows={NEWS.map((n) => [n])} x={40} y={NY} rowH={RH} colW={[150]} highlightRows={{ 0: 'info', 1: 'info', 2: 'info' }} />
      <Table label="buyers" columns={['name']} rows={BUYERS.map((n) => [n])} x={40} y={BY} rowH={RH} colW={[150]} highlightRows={{ 0: 'accent', 1: 'accent', 2: 'accent' }} />

      <Label x={380} y={440} anchor="start" weight={650} tone="accent" wrap={540} show={s === 0}>
        Goal: one list of names from both tables
      </Label>

      <Table
        label="UNION ALL"
        columns={['name']}
        rows={left.map((r) => [r.name])}
        rowKeys={left.map((r) => r.id)}
        x={AX}
        y={RY}
        rowH={RH}
        colW={[210]}
        highlightRows={leftTint}
        show={c.at(1)}
        delay={c.during(1, 2) ? 1.3 : 0}
      />
      {s === 1 && NEWS.map((n, i) => <Travel key={i} path={TO_ALL[i]!} label={n} tone="info" delay={0.3} duration={1.1} absorb />)}
      {s === 2 && BUYERS.map((n, i) => <Travel key={i} path={TO_ALL[i + 3]!} label={n} tone="accent" delay={0.3} duration={1.1} absorb />)}
      <Label x={AX} y={690} anchor="start" size="sm" weight={650} tone="success" show={c.at(2)} delay={s === 2 ? 1.9 : 0}>
        3 + 3 = 6 rows
      </Label>

      <Table
        label="UNION"
        columns={['name']}
        rows={right.map((r) => [r.name])}
        rowKeys={right.map((r) => r.id)}
        x={UX}
        y={RY}
        rowH={RH}
        colW={[210]}
        highlightRows={rightTint}
        show={c.at(3)}
        delay={s === 3 ? 1.3 : 0}
      />
      {s === 3 && STACK.map((r, i) => <Travel key={r.id} path={TO_UNION[i]!} label={r.name} tone={srcTone(r)} delay={0.3} duration={1.1} absorb />)}
      <Label x={UX + 100} y={rowY(RY, 2)} anchor="start" size="sm" weight={650} tone="danger" show={s === 4} delay={0.5}>
        repeat
      </Label>
      <Label x={UX + 100} y={rowY(RY, 3)} anchor="start" size="sm" weight={650} tone="danger" show={s === 4} delay={1.1}>
        repeat
      </Label>
      <Label x={UX} y={690} anchor="start" size="sm" weight={650} tone="success" show={c.at(5)} delay={s === 5 ? 0.7 : 0}>
        4 different names
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Combine names from two tables: UNION vs UNION ALL',
  steps: [
    { caption: 'Two lists of names. Ben is in both, and Ana signed up for the newsletter **twice**. We want one combined list.' },
    { caption: 'With `UNION ALL`, the rows of the first query go into the result.' },
    { caption: 'The rows of the second query are put underneath. Nothing is compared and nothing is lost: **6 rows**.' },
    { caption: '`UNION` starts in the same way: it stacks all six rows.' },
    {
      caption: 'Then it does extra work. It compares the rows and looks for repeats. The second Ben is one, and so is the second Ana, even though both Anas came from the **same** table.',
      duration: 11000,
      checkpoint: {
        prompt: 'Ana is in `newsletter` twice and not in `buyers`. How often will `UNION` list Ana?',
        options: ['Once', 'Twice'],
        answer: 0,
        explanation: 'UNION removes every repeated row from the combined result, wherever the copies came from.',
      },
    },
    { caption: 'The repeats are removed and one copy of each row stays: **4 rows**.' },
    { caption: '`ORDER BY` sorts the combined list, once, at the very end. Say it as: *UNION ALL keeps every row, UNION also removes duplicates, which costs extra work*.', duration: 9500 },
  ],
  Scene,
});

'use client';
import { Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

type P = [string, string, number];
const ADA: P = ['Ada', 'IT', 36];
const BO: P = ['Bo', 'HR', 25];
const CY: P = ['Cy', 'IT', 25];
const DI: P = ['Di', 'HR', 41];
const ED: P = ['Ed', 'IT', 30];
const ORIG: P[] = [ADA, BO, CY, DI, ED];
const BY_DEPT: P[] = [BO, DI, ADA, CY, ED];
const BY_AGE: P[] = [BO, CY, ED, ADA, DI];
const BY_BOTH: P[] = [BO, DI, CY, ED, ADA];
const DESC_AGE: P[] = [DI, BO, ADA, ED, CY];

const deptTone = (rows: P[]): Record<number, Tone> => Object.fromEntries(rows.map((r, i) => [i, r[1] === 'HR' ? 'info' : 'warning'])) as Record<number, Tone>;

function Scene() {
  const c = useLessonClock();
  const rows = c.pick<P[]>({ 0: ORIG, 2: BY_DEPT, 3: BY_AGE, 4: BY_BOTH });
  const colored = c.during(1, 2) || c.at(4);
  const code = c.pick({
    0: 'people (original order)',
    1: 'sorted(people, key=lambda p: p["dept"])',
    3: 'pass 1:  people.sort(key=lambda p: p["age"])',
    4: 'pass 2:  people.sort(key=lambda p: p["dept"])',
    5: 'key=lambda p: (p["dept"], p["age"])',
    6: 'key=lambda p: (p["dept"], -p["age"])',
  });
  const final = c.at(6);
  const shown: P[] = final ? DESC_AGE : rows;
  return (
    <>
      <SceneTitle sub="equal keys keep their original order">Stable sorting</SceneTitle>
      <Label x={500} y={175} size="sm" mono weight={620} tone="accent">
        {code}
      </Label>
      <Table
        columns={['name', 'dept', 'age']}
        rows={shown.map((r) => [r[0], r[1], r[2]])}
        rowKeys={shown.map((r) => r[0])}
        x={230}
        y={230}
        colW={[180, 180, 180]}
        rowH={60}
        highlightRows={colored || final ? deptTone(shown) : {}}
        highlightCols={c.during(3, 3) ? { 2: 'accent' } : c.during(1, 2) ? { 1: 'accent' } : {}}
      />
      <Label x={500} y={630} size="sm" weight={620} tone="warning" wrap={860} show={c.during(1, 1)}>
        Ada, Cy and Ed all tie on IT. Which order will they come out in?
      </Label>
      <Label x={500} y={630} size="sm" weight={620} tone="success" wrap={860} show={c.during(2, 2)}>
        ties keep their input order: Ada, Cy, Ed  /  Bo, Di
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={c.during(3, 3)}>
        first by the LESS important key: age
      </Label>
      <Label x={500} y={630} size="sm" weight={620} tone="success" wrap={860} show={c.during(4, 4)}>
        grouped by dept, and ages stay sorted inside each group
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={c.during(5, 5)}>
        one pass: tuples compare dept first, age only on a tie
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={c.at(6)}>
        negate a number for descending: oldest first in each dept
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Ties keep their order',
  steps: [
    { caption: 'Five people in their original order. We will sort them by department, and watch what happens to people who tie.' },
    {
      caption: '`sorted(people, key=lambda p: p["dept"])`. Ada, Cy and Ed all have the key "IT": a tie.',
      checkpoint: {
        prompt: 'In the result, in what order do the IT people appear?',
        options: ['Ada, Cy, Ed (input order)', 'Cy, Ed, Ada (by age)', 'Any order: it is random'],
        answer: 0,
        explanation: 'Python\'s sort is stable: items with equal keys keep the order they had in the input.',
      },
    },
    { caption: 'HR comes before IT, and **within each tie the input order is kept**: Bo before Di, then Ada, Cy, Ed. That is a **stable** sort, and Python\'s sort is always stable.', duration: 8000 },
    { caption: 'Stability makes two-key sorts easy. To sort by department, then age: first sort by the **less important** key, age.' },
    { caption: 'Then sort by the **more important** key, department. The groups form, and because ties keep their order, ages stay sorted inside each department.', duration: 8000 },
    { caption: 'Or do it in one pass with a **tuple key** `(dept, age)`. Tuples compare item by item: department first, age only when departments tie. Same result.' },
    { caption: 'For descending order on a number, negate it: `(p["dept"], -p["age"])` puts the oldest first in each department. To check any sort, put two tied items in a known order and confirm they did not swap.', duration: 9000 },
  ],
  Scene,
});

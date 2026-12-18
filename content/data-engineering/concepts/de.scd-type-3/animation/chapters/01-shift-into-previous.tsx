'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   dimension row info · current value accent · previous value warning
 *   value pushed out (lost) danger
 */

const X = 60;
const Y = 210;
const RH = 50;
const COLS = [170, 110, 220, 240];
const colLeft = (i: number) => X + COLS.slice(0, i).reduce((a, b) => a + b, 0);
const ROW_Y = Y + RH + RH / 2;
const CUR_X = colLeft(2) + 60;
const PREV_X = colLeft(3) + 60;

/** Row values after each animation step. */
const ROW: Record<number, [string, string | null]> = {
  0: ['Pune', null],
  1: ['Mumbai', 'Pune'],
  3: ['Delhi', 'Mumbai'],
};

const CODE = `UPDATE dim_customer
SET previous_city = current_city,
    current_city  = 'Mumbai'
WHERE customer_id = 1;`;

const shift: Point[] = [[CUR_X, ROW_Y + 20], [CUR_X, ROW_Y + 70], [PREV_X, ROW_Y + 70], [PREV_X, ROW_Y + 20]];
const arrive: Point[] = [[CUR_X, 720], [CUR_X, ROW_Y + 90], [CUR_X, ROW_Y + 20]];
const pushOut: Point[] = [[PREV_X + 60, ROW_Y], [960, ROW_Y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 3;
  const [cur, prev] = c.pick(ROW);
  const moving = s === 1 || s === 3;

  return (
    <>
      <SceneTitle sub="keep the previous value in its own column">SCD Type 3</SceneTitle>

      <Table
        x={X}
        y={Y}
        label="dim_customer"
        columns={['customer_id', 'name', 'current_city', 'previous_city']}
        colW={COLS}
        rowH={RH}
        rows={[['1', 'Asha', cur, prev]]}
        rowKeys={[`${cur}-${prev}`]}
        highlightCols={s === 0 ? { 3: 'warning' } : moving ? { 2: 'accent', 3: 'warning' } : {}}
        show={main}
        delay={moving ? 1.6 : 0}
      />
      <Label x={PREV_X + 60} y={ROW_Y + 64} size="sm" tone="warning" show={s === 0} delay={0.5}>
        the one extra column
      </Label>

      {/* a change: current shifts into previous, the new value arrives */}
      {s === 1 && <Travel key="p1" path={shift} label="Pune" tone="warning" absorb duration={1.1} />}
      {s === 1 && <Travel key="m1" path={arrive} label="Mumbai" tone="accent" absorb delay={0.5} />}
      {s === 3 && <Travel key="out" path={pushOut} label="Pune" tone="danger" absorb glow duration={1} />}
      {s === 3 && <Travel key="p2" path={shift} label="Mumbai" tone="warning" absorb delay={0.5} duration={1.1} />}
      {s === 3 && <Travel key="d2" path={arrive} label="Delhi" tone="accent" absorb delay={0.9} />}
      <Label x={500} y={ROW_Y + 130} size="md" tone="danger" show={s === 3} delay={2}>
        Pune: lost for good
      </Label>

      <CodeBlock x={40} y={440} w={920} lineH={40} lang="sql" code={CODE} highlight={[2, 3]} show={s === 1} delay={0.3} />

      {/* one row, two views */}
      <Table x={X} y={430} label="revenue by current_city" columns={['city', 'revenue']} colW={[200, 170]} rowH={48} rows={[['Mumbai', '38.00']]} highlightRows={{ 0: 'accent' }} show={s === 2} delay={0.3} />
      <Table x={540} y={430} label="revenue by previous_city" columns={['city', 'revenue']} colW={[200, 170]} rowH={48} rows={[['Pune', '38.00']]} highlightRows={{ 0: 'warning' }} show={s === 2} delay={0.7} />
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 2} delay={1.2}>
        same sales, grouped the new way and the old way, side by side
      </Label>

      {/* Type 1 vs 2 vs 3 */}
      <Table
        x={40}
        y={210}
        columns={['type', 'on change', 'history', 'rows / customer']}
        colW={[120, 380, 170, 250]}
        rowH={74}
        rows={[
          ['1', 'overwrite', 'none', '1'],
          ['2', 'close old row, add new', 'all', 'one per version'],
          ['3', 'shift into previous', 'one step', '1'],
        ]}
        highlightRows={{ 2: 'accent' as Tone }}
        show={s >= 4}
      />
      <Label x={500} y={570} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.6}>
        Type 3 fits a before-and-after comparison, such as redrawn sales regions
      </Label>
      <Label x={500} y={570} size="sm" tone="accent" wrap={860} show={s === 5} delay={0.3}>
        need the value as it was at each sale? use Type 2
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shift into the previous column',
  steps: [
    { caption: '**SCD Type 3** keeps one row per customer but adds one extra column, `previous_city`. Asha lives in Pune and has never moved, so it is empty.', duration: 8500 },
    { caption: 'She moves to Mumbai. Pune **shifts across** into `previous_city`, and Mumbai takes its place. SQL reads the right-hand side of `SET` from before the update, so the shift is safe.', duration: 11000 },
    { caption: 'One row, two views. A report can group her sales by `current_city` or by `previous_city`, showing the same numbers the new way and the old way side by side.', duration: 9500 },
    {
      caption: 'She moves again, to Delhi. Mumbai shifts into `previous_city`, Delhi takes `current_city`, and **Pune is pushed out**. Only one step of history fits.',
      duration: 11000,
      checkpoint: {
        prompt: 'Asha moves again, from Mumbai to Delhi. What happens to Pune?',
        options: ['It moves to a third column', 'It is lost: Mumbai becomes the previous value', 'It stays as the previous value'],
        answer: 1,
        explanation: 'There is only one previous column. The current value (Mumbai) shifts into it and overwrites Pune.',
      },
    },
    { caption: 'Compare the three types. Type 1 keeps no history, Type 2 keeps all of it in extra rows, and Type 3 keeps exactly one step in an extra column, with no dates.', duration: 10000 },
    { caption: 'The interview answer: Type 3 adds a previous-value column. On a change the current value shifts across and the new one replaces it. One row, one step of history: a second change loses the oldest value.', duration: 10500 },
  ],
  Scene,
});

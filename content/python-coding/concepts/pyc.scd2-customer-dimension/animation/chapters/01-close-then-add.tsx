'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: rows compared accent · unchanged muted · closed version danger · new version success · old city info
 */

const CODE = 'def scd2(dim, new, today):\n    dim = dim.copy()\n    cur = dim[dim["is_current"]].set_index("id")["city"]\n    todo = new[new["city"] != new["id"].map(cur)]\n    old = dim["is_current"] & dim["id"].isin(todo["id"])\n    dim.loc[old, ["valid_to", "is_current"]] = [today, False]\n    add = todo.assign(valid_from=today, valid_to=OPEN,\n                      is_current=True)\n    return pd.concat([dim, add], ignore_index=True)';
const OPEN = '9999-12-31';
const TODAY = '2026-03-01';
const D0 = '2025-01-01';
type Row = [number, string, string, string, string];
const NEW: [number, string][] = [[1, 'Pune'], [2, 'Goa'], [4, 'Kochi']];
const CUR = ['Pune', 'Delhi', 'NaN'];
const NX = 25;
const DX = 340;
const TY = 480;
const RH = 42;
const DW = [48, 95, 168, 168, 146];
const ry = (i: number) => TY + RH * (i + 1.5);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 8;
  const closed = s >= 4 && !trap;
  const added = s >= 6 && !trap;
  const rows: Row[] = [
    [1, 'Pune', D0, OPEN, 'True'],
    // Closed cells are drawn as Labels so that they change after the row is picked.
    [2, trap ? '' : 'Delhi', D0, closed ? '' : OPEN, closed ? '' : 'True'],
    [3, 'Agra', D0, OPEN, 'True'],
  ];
  if (added) rows.push([2, 'Goa', TODAY, OPEN, 'True'], [4, 'Kochi', TODAY, OPEN, 'True']);
  const dimHl: Record<number, Tone> = {};
  if (s === 1) [0, 1, 2].forEach((k) => (dimHl[k] = 'info'));
  if (c.during(3, 5) || trap) dimHl[1] = 'danger';
  if (s === 6) [3, 4].forEach((k) => (dimHl[k] = 'success'));
  if (s === 7 || s === 9) {
    dimHl[1] = 'danger';
    dimHl[3] = 'success';
  }
  const newHl: Record<number, Tone> = {};
  if (s === 2) Object.assign(newHl, { 1: 'accent', 2: 'accent' });
  if (c.during(3, 4)) newHl[1] = 'accent';
  if (c.during(5, 6)) Object.assign(newHl, { 1: 'success', 2: 'success' });
  if (trap) newHl[1] = 'danger';

  return (
    <>
      <SceneTitle sub="close the old version, add a new one">Keep the history of a customer (SCD Type 2)</SceneTitle>
      <CodeBlock x={25} y={125} w={950} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 3: [5], 4: [6], 5: [7, 8], 6: [9], 7: [], 8: [], 9: [] })} />

      <Table label={`new (${TODAY})`} columns={['id', 'city']} colW={[48, 105]} rowH={RH} x={NX} y={TY} rows={NEW} highlightRows={newHl} dimRows={s === 2 ? [] : c.during(3, 6) ? [0] : []} />
      <Label x={NX + 172} y={TY + RH / 2} anchor="start" size="xs" mono tone="info" weight={650} show={c.during(1, 3)} delay={s === 1 ? 1.4 : 0}>map(cur)</Label>
      {CUR.map((v, k) => (
        <Label key={v + k} x={NX + 172} y={ry(k)} anchor="start" size="sm" mono tone={v === 'NaN' ? 'muted' : 'info'} show={c.during(1, 3)} delay={s === 1 ? 1.4 + k * 0.2 : 0}>{v}</Label>
      ))}
      <Table label="dim" columns={['id', 'city', 'valid_from', 'valid_to', 'is_current']} colW={DW} rowH={RH} x={DX} y={TY} rows={rows} highlightRows={dimHl} stagger={s === 6 ? 0.25 : 0} delay={s === 6 ? 0.2 : 0} />
      <Label x={DX + 48 + 95 + 168 + 14} y={ry(1)} anchor="start" size="sm" mono weight={700} tone="danger" show={closed} delay={s === 4 ? 1.2 : 0}>{TODAY}</Label>
      <Label x={DX + 48 + 95 + 336 + 14} y={ry(1)} anchor="start" size="sm" mono weight={700} tone="danger" show={closed} delay={s === 4 ? 1.5 : 0}>False</Label>
      {s === 4 && <Travel path={[[NX + 230, 458], [DX + 390, ry(1)]]} label={TODAY} tone="danger" delay={0.2} duration={1} absorb />}
      {s === 1 && [0, 1].map((k) => <Travel key={k} path={[[DX + 85, ry(k)], [NX + 205, ry(k)]]} label={CUR[k]} tone="info" delay={0.4 + k * 0.2} duration={1} absorb />)}

      <Label x={DX + 62} y={ry(1)} anchor="start" size="sm" mono weight={700} tone="danger" show={trap} delay={1.3}>Goa</Label>
      {trap && <Travel path={[[NX + 90, ry(1)], [DX + 92, ry(1)]]} label="Goa" tone="danger" delay={0.2} duration={1} absorb />}
      <Label x={DX + 14} y={ry(3) + 6} anchor="start" size="sm" tone="danger" weight={650} show={trap} delay={1.6}>Delhi is gone, and with it the history</Label>

      <Label x={NX + 172} y={ry(1)} anchor="start" size="sm" tone="success" weight={650} show={s === 5} delay={0.4}>changed</Label>
      <Label x={NX + 172} y={ry(2)} anchor="start" size="sm" tone="success" weight={650} show={s === 5} delay={0.6}>new</Label>
      {s === 5 && [1, 2].map((k) => <Travel key={k} path={[[NX + 90, ry(k)], [DX + 95, ry(k + 2)]]} label={NEW[k]?.[1]} tone="success" delay={0.8 + (k - 1) * 0.3} duration={1.2} />)}
      <Label x={DX + 190} y={ry(3)} anchor="start" size="sm" mono tone="success" show={s === 5} delay={2.1}>{`${TODAY}  ${OPEN}  True`}</Label>
      <Label x={DX + 190} y={ry(4)} anchor="start" size="sm" mono tone="success" show={s === 5} delay={2.4}>{`${TODAY}  ${OPEN}  True`}</Label>

      <Label key={`n${s}`} x={NX} y={700} anchor="start" size="sm" weight={650} tone={s === 3 ? 'danger' : s === 2 ? 'accent' : 'muted'} wrap={290} show={s === 2 || s === 3 || s === 7 || s === 9} delay={0.6}>
        {c.pick({ 0: '', 2: 'Goa ≠ Delhi, Kochi ≠ NaN', 3: 'only id 2 has a row to close', 7: 'id 2: two versions, one current', 9: 'run it again: nothing changes' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Update a customer table but keep its history (SCD Type 2, pandas)',
  steps: [
    { caption: '`dim` keeps one row per **version** of a customer. The end date 9999-12-31 means "still valid". Today\'s list `new` says: 1 is the same, 2 moved, 4 is brand new.', duration: 10500 },
    { caption: '`cur` holds the current city of each customer. `map(cur)` looks it up for every row of `new`. Customer 4 is unknown, so pandas gives **NaN**, meaning "missing".', duration: 10000 },
    { caption: 'Keep the rows where the city **differs**. Goa is not Delhi. And NaN never equals anything, so new customers are kept too. `todo` has rows 2 and 4.', duration: 9500 },
    { caption: 'Which old rows must be closed? The **current** rows whose id is in `todo`. That is only customer 2: customer 4 has no row yet.', duration: 8500 },
    { caption: 'Close that version: `valid_to` becomes today and `is_current` becomes `False`. The city Delhi stays as it was.', duration: 8500 },
    {
      caption: 'Now build the new versions. `assign` adds the missing columns to `todo`: valid from today, no end yet, current.',
      duration: 8500,
      checkpoint: {
        prompt: 'todo holds customer 2 (Goa) and customer 4 (Kochi). Which of them get a new current row?',
        options: ['Only 2, it changed', 'Only 4, it is new', 'Both'],
        answer: 2,
        explanation: 'A changed customer needs a new version, and a new customer needs a first one. The same code does both.',
      },
    },
    { caption: '`concat` puts them under the existing rows. The table is up to date.', duration: 5500 },
    { caption: 'Customer 2 now has **two versions**: Delhi until 2026-03-01 and Goa from then on. A sale from last year still belongs to Delhi.', duration: 8500 },
    { caption: 'The trap is to **overwrite** the city. It is shorter, but Delhi is gone, and last year\'s sales would suddenly count for Goa.', duration: 8000 },
    { caption: 'In the interview: **compare, close, add**. Unchanged customers are never touched, so running the same day twice changes nothing.' },
  ],
  Scene,
});

'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones (one per group): Delhi Mon info · Pune Mon accent · Pune Tue warning · the row with a missing key danger, kept success
 */

const CODE = 'baskets = (orders\n    .groupby(["city", "day"])\n    ["item"]\n    .agg(list)\n    .reset_index())';
const ROWS: [string, string | null, string][] = [['Pune', 'Mon', 'tea'], ['Delhi', 'Mon', 'rice'], ['Pune', 'Mon', 'milk'], ['Pune', 'Tue', 'tea'], ['Delhi', 'Mon', 'tea'], ['Delhi', '', 'salt']];
/** Output row, and place in its list, of each input row. */
const DEST: [number, number][] = [[1, 0], [0, 0], [1, 1], [2, 0], [0, 1], [3, 0]];
const GROUPS: [string, string][] = [['Delhi', 'Mon'], ['Pune', 'Mon'], ['Pune', 'Tue'], ['Delhi', '']];
const TONE: Tone[] = ['info', 'accent', 'warning', 'success'];
const TX = 560;
const TY = 125;
const RH = 44;
const OX = 60;
const OY = 465;
const OH = 50;
const chipX = (k: number) => OX + 370 + k * 110;
const rowY = (r: number) => OY + OH * (r + 1) + OH / 2;
const inY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const kept = s >= 7;
  /** Input rows sent in this step, and all rows that have arrived. */
  const sent = s === 2 ? [0, 1] : s === 3 ? [2, 3] : s === 4 ? [4] : s === 7 ? [5] : [];
  const here = s < 2 ? [] : s === 2 ? [0, 1] : s === 3 ? [0, 1, 2, 3] : s < 7 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5];
  const hl: Record<number, Tone> = {};
  if (c.during(1, 4)) (s === 1 ? [0, 1, 2, 3, 4] : here).forEach((i) => (hl[i] = TONE[DEST[i]![0]]!));
  if (s === 6) hl[5] = 'danger';
  if (kept) hl[5] = 'success';
  /** Groups in result order: the kept row sorts right after Delhi Mon. */
  const order = kept ? [0, 3, 1, 2] : [0, 1, 2];
  const groups = order.map((g) => GROUPS[g]!);
  const slotY = (g: number) => rowY(order.indexOf(g));
  const indexed = c.during(1, 4);

  return (
    <>
      <SceneTitle sub="one row per city and day, items in a list">Collect items per group</SceneTitle>
      <CodeBlock x={40} y={125} w={480} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4], 5: [5], 6: [2], 8: [] })} highlightTone={s === 6 ? 'danger' : s === 7 ? 'success' : 'accent'} />
      <Label x={60} y={378} anchor="start" size="sm" mono tone="success" show={kept} delay={s === 7 ? 0.4 : 0}>groupby([...], dropna=False)</Label>

      <Table columns={['city', 'day', 'item']} colW={[140, 120, 130]} rowH={RH} x={TX} y={TY} rows={ROWS} highlightRows={hl} dimRows={sent.length === 0 ? [] : here.filter((i) => !sent.includes(i))} label="orders" />
      <Label x={TX + 154} y={inY(5)} anchor="start" size="xs" tone={kept ? 'success' : s === 6 ? 'danger' : 'faint'}>missing</Label>

      <Table columns={['city', 'day', 'item']} colW={[180, 140, 400]} rowH={OH} x={OX} y={OY} rows={groups.map(([a, b]) => [a, b, ''])} rowKeys={groups.map(([a, b]) => a + b)} highlightCols={indexed ? { 0: 'muted', 1: 'muted' } : {}} label={s >= 5 ? 'baskets' : 'one row per group'} show={s >= 1} delay={s === 1 ? 0.8 : 0} />
      <Label x={OX + 194} y={slotY(3)} anchor="start" size="xs" tone="success" show={kept} delay={0.4}>missing</Label>
      {here.map((i) => {
        const [r, k] = DEST[i]!;
        const now = sent.includes(i);
        return <Box key={i} x={chipX(k)} y={slotY(r)} w={98} h={38} label={ROWS[i]![2]} labelSize="sm" mono tone={TONE[r]!} fill="soft" delay={now ? 1.6 + sent.indexOf(i) * 0.9 : 0} />;
      })}
      {sent.map((i, n) => {
        const [r, k] = DEST[i]!;
        return <Travel key={`${s}-${i}`} path={[[TX + 310, inY(i)], [chipX(k), slotY(r)]]} label={ROWS[i]![2]} tone={TONE[r]!} delay={0.6 + n * 0.9} duration={1.1} absorb />;
      })}

      <Label key={`n${s}`} x={810} y={OY + 95} anchor="start" size="sm" weight={650} tone={s === 6 ? 'danger' : s >= 7 ? 'success' : 'muted'} wrap={180} show={s >= 1} delay={s === 4 || s === 7 ? 1.9 : 0.8}>
        {c.pick({ 1: '3 different pairs of keys', 2: 'each item joins its group', 3: 'both keys must match', 4: 'table order is kept', 5: 'keys are normal columns now', 6: 'where is the salt?', 7: 'nothing is lost', 8: 'group, collect, check missing keys' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Collect values into a list per group',
  steps: [
    { caption: 'Each row is one sold item. We want one row per city **and** day, with all its items in a list. One row has no day.', duration: 8000 },
    { caption: '`groupby(["city", "day"])` puts rows together when **both** values match. There are three pairs: Delhi Mon, Pune Mon and Pune Tue. pandas sorts them.', duration: 10000 },
    { caption: '`["item"]` picks the column to collect, and `.agg(list)` builds one list per group. Tea goes to Pune Mon, rice to Delhi Mon.', duration: 9000 },
    { caption: 'Milk joins the tea of Pune Mon. The next row is Pune too, but on **Tue**, so it belongs to another group.', duration: 8500 },
    { caption: 'Another tea, this time for Delhi Mon. Items stay in the order of the original table: rice came first.', duration: 8000 },
    { caption: 'After grouping, city and day are row labels, called the **index**. `reset_index()` turns them back into normal columns.', duration: 8000 },
    {
      caption: 'The salt is **gone**. Its day is missing, and `groupby` drops rows with a missing key, without any warning.',
      duration: 8500,
      checkpoint: {
        prompt: 'The table had 6 items. How many are in the result?',
        options: ['6', '5', '4'],
        answer: 1,
        explanation: 'Two for Delhi Mon, two for Pune Mon and one for Pune Tue. The salt has no day and was left out.',
      },
    },
    { caption: 'Pass `dropna=False` to keep such rows. The missing day becomes a group of its own, and the salt is back.', duration: 8000 },
    { caption: 'In the interview: group by both columns, aggregate the third with `list`, reset the index, and say what should happen to **missing keys**.', duration: 8500 },
  ],
  Scene,
});

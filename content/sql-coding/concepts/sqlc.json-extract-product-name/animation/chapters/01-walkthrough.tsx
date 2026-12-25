'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: accent = the key being followed, info = still JSON, success = plain text answer, danger = the mistake, muted = missing.
const QUERY = `SELECT id,
  details -> 'product' ->> 'name' AS product_name
FROM orders
ORDER BY id;`;

const ORDERS = [
  { id: 1, json: '{"qty": 1, "product": {"name": "Desk lamp"}}', inner: '{"name": "Desk lamp"}', name: 'Desk lamp' },
  { id: 2, json: '{"qty": 4, "product": {"name": "Mug"}}', inner: '{"name": "Mug"}', name: 'Mug' },
  { id: 3, json: '{"note": "gift card"}', inner: 'NULL', name: 'NULL' },
];
const TY = 306;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const NAME_X = 765;
const PY = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** The order whose JSON is opened below the table. */
  const cur = c.pick<number>({ 0: 0, 3: 1, 4: 2, 5: 1, 6: 0 });
  const o = ORDERS[cur]!;
  const none = cur === 2;
  const trap = s === 5;
  const open = c.during(1, 5);
  const textStep = s >= 2;
  const land = s === 2 ? 1.5 : 2.6;
  const tint: Record<number, Tone> = s === 6 ? { 0: 'success', 1: 'success', 2: 'success' } : open ? { [cur]: trap ? 'danger' : 'accent' } : {};
  const shownFrom = [2, 3, 4];
  const note = c.pick<string>({
    0: 'Goal: the product name of each order, as plain text',
    1: 'The first arrow opens the inner object. The result is still JSON.',
    2: 'The double arrow reads the value as plain text',
    3: 'The same two moves for order 2',
    4: 'No key called product, so the answer is NULL. No error.',
    5: 'A single arrow at the end keeps it JSON, quotes included',
    6: 'One plain text value per order',
  });

  return (
    <>
      <SceneTitle>Read a name out of a JSON column</SceneTitle>
      <CodeBlock x={40} y={86} w={820} lineH={36} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 6: [1, 2] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="orders" columns={['id', 'details', 'product_name']} rows={ORDERS.map((r) => [r.id, r.json, ''])} x={40} y={TY} rowH={RH} colW={[55, 660, 205]} highlightRows={tint} />
      {ORDERS.map((r, i) => {
        const bad = trap && i === 1;
        return (
          <Label key={`${r.id}${bad ? 'q' : ''}`} x={NAME_X + 4} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={bad ? 'danger' : i === 2 ? 'muted' : 'success'} show={s >= shownFrom[i]!} delay={s === shownFrom[i] ? land : bad ? 1.2 : 0}>
            {bad ? `"${r.name}"` : r.name}
          </Label>
        );
      })}

      <Box key={`a${cur}`} x={165} y={PY} w={250} h={64} label={`details of order ${o.id}`} labelSize="sm" tone="info" show={open} />
      <Arrow key={`p1${cur}`} from={[290, PY]} to={[355, PY]} tone="accent" show={open} delay={0.4} />
      <Box key={`b${cur}`} x={525} y={PY} w={340} h={64} label={o.inner} labelSize="sm" mono tone={none ? 'muted' : 'info'} show={open} delay={0.9} />
      <Label x={525} y={PY - 56} size="sm" mono weight={650} tone="accent" show={open} delay={s === 1 ? 0.5 : 0}>
        {"-> 'product'"}
      </Label>
      <Arrow key={`p2${cur}`} from={[695, PY]} to={[755, PY]} tone={trap ? 'danger' : 'accent'} show={open && textStep} delay={s === 2 ? 0.2 : 1.3} />
      <Box key={`c${cur}${trap}`} x={860} y={PY} w={200} h={64} label={trap ? `"${o.name}"` : o.name} labelSize="sm" mono tone={trap ? 'danger' : none ? 'muted' : 'success'} fill="soft" show={open && textStep} delay={s === 2 ? 0.5 : trap ? 0.8 : 1.6} />
      <Label x={860} y={PY - 56} size="sm" mono weight={650} tone={trap ? 'danger' : 'accent'} show={open && textStep} delay={s === 2 ? 0.2 : 0}>
        {trap ? "-> 'name'" : "->> 'name'"}
      </Label>
      {c.during(2, 4) && <Travel key={`t${s}`} path={[[860, PY], [860, rowY(cur)]]} label={o.name} tone={none ? 'muted' : 'success'} delay={land - 0.8} duration={0.8} absorb />}

      <Label key={s} x={40} y={694} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 6 ? 'success' : 'accent'} wrap={920} delay={0.6}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Extract a product name from a JSON column',
  steps: [
    { caption: 'The `details` column holds **JSON**: text made of names and values. The product name sits inside the inner `product` object. How do we get it out?', duration: 8000 },
    { caption: '`->` follows a key. `details -> \'product\'` opens the `product` part. What comes back is a smaller piece of **JSON**.' },
    { caption: '`->>` also follows a key, but returns **plain text**. `->> \'name\'` gives Desk lamp, without quotes.' },
    { caption: 'Every row takes the same path. In order 2, the path leads to Mug.' },
    {
      caption: 'Order 3 has no `product` key. The first arrow returns **NULL**, meaning "no value", and following a key of NULL gives NULL again.',
      duration: 9000,
      checkpoint: {
        prompt: 'Order 3 has no product at all. What does the query return for it?',
        options: ['An error', 'NULL', 'The row is left out'],
        answer: 1,
        explanation: 'A missing key gives NULL, not an error. The row stays, because nothing filters it out.',
      },
    },
    { caption: 'The common mistake is `->` for the last key. The value is then still JSON, with its quotes: `"Mug"`. Comparing it with the text `Mug` goes wrong.', duration: 9000 },
    { caption: 'The result: Desk lamp, Mug and NULL. Say it as: *single arrow to go deeper, double arrow for the final text*.' },
  ],
  Scene,
});

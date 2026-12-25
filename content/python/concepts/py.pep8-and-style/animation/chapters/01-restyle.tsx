'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const V0 = `def CalcTotal( Prices,taxRate ):
  Total=0
  for P in Prices :Total+=P*(1+taxRate)
  return Total`;
const V1 = `def calc_total( prices,tax_rate ):
  total=0
  for P in prices :total+=P*(1+tax_rate)
  return total`;
const V2 = `def calc_total(prices, tax_rate):
  total = 0
  for P in prices: total += P * (1 + tax_rate)
  return total`;
const V3 = `def calc_total(prices, tax_rate):
    total = 0
    for P in prices:
        total += P * (1 + tax_rate)
    return total`;
const V4 = `def calc_total(prices, tax_rate):
    total = 0
    for price in prices:
        total += price * (1 + tax_rate)
    return total`;

const RULES = [
  { at: 1, x: 40, y: 490, text: 'snake_case names' },
  { at: 2, x: 520, y: 490, text: 'spaces around operators' },
  { at: 3, x: 40, y: 550, text: '4-space indent, one statement a line' },
  { at: 4, x: 520, y: 550, text: 'descriptive names' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick({ 0: V0, 1: V1, 2: V2, 3: V3, 4: V4 });
  const hl = c.pick<number[]>({ 0: [], 1: [1, 2, 3, 4], 2: [1, 2, 3], 3: [2, 3, 4, 5], 4: [3, 4], 5: [] });
  return (
    <>
      <SceneTitle sub="same behaviour, easier to read">PEP 8: Python's style guide</SceneTitle>
      <CodeBlock x={40} y={150} w={760} code={code} highlight={hl} highlightTone={s === 0 ? 'danger' : 'success'} title={s === 0 ? 'runs fine, hard to read' : 'PEP 8 style'} />
      <Label x={420} y={440} size="sm" tone="danger" wrap={740} show={s === 0}>
        mixed name styles, cramped spacing, 2-space indent, two statements on one line, a one-letter name
      </Label>

      {RULES.map((r) => (
        <Label key={r.text} x={r.x} y={r.y} anchor="start" size="sm" tone={s === r.at ? 'success' : 'muted'} weight={s === r.at ? 620 : 500} show={c.during(r.at, 4)}>
          {`✓ ${r.text}`}
        </Label>
      ))}

      <Table
        x={40}
        y={470}
        colW={[290, 220, 250]}
        columns={['name for', 'style', 'example']}
        rows={s >= 6 ? [['function, variable', 'snake_case', 'calc_total'], ['class', 'CapWords', 'ShoppingCart'], ['constant', 'UPPER_CASE', 'MAX_ITEMS']] : [['function, variable', 'snake_case', 'calc_total']]}
        rowKeys={s >= 6 ? ['f', 'c', 'k'] : ['f']}
        highlightRows={s === 6 ? { 1: 'accent', 2: 'accent' } : {}}
        show={s === 5 || s === 6}
      />

      <Box x={150} y={560} w={220} h={80} label="your file" sub="any spacing" tone="muted" show={s >= 7} />
      <Arrow from={[260, 560]} to={[368, 560]} tone="muted" show={s >= 7} />
      <Box x={500} y={560} w={264} h={80} label="formatter" sub="runs on every commit" tone="accent" fill="soft" glow={s === 7} show={s >= 7} />
      <Arrow from={[632, 560]} to={[738, 560]} tone="muted" show={s >= 7} />
      <Box x={850} y={560} w={220} h={80} label="PEP 8 file" sub="same behaviour" tone="success" show={s >= 7} />
      <Label x={500} y={670} size="sm" tone="muted" wrap={860} show={s >= 7}>
        code review then checks correctness, not spaces
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same code, easier to read',
  steps: [
    { caption: 'This function runs and returns the right total. But it is hard to read: names in mixed styles, cramped spacing, two statements squeezed onto one line.' },
    { caption: '**PEP 8** is Python\'s official style guide. First rule: functions and variables use **snake_case**, lowercase words joined by underscores. `CalcTotal` becomes `calc_total`, `taxRate` becomes `tax_rate`.' },
    { caption: 'Next, spacing: one space around `=`, `+=` and `*`, one space after each comma, and no spaces just inside the brackets.' },
    { caption: 'Each statement gets its own line, and every level of indentation is **4 spaces**. Now the loop body clearly sits inside the `for`.' },
    { caption: 'Last, a descriptive name: `P` becomes `price`. The function now reads almost like a sentence, and it still returns exactly the same value.', duration: 8000 },
    {
      caption: 'Functions and variables use snake_case. Classes and constants follow different rules.',
      checkpoint: {
        prompt: 'In PEP 8 style, how do you name a class for a shopping cart and a constant for the maximum number of items?',
        options: ['shopping_cart and max_items', 'ShoppingCart and MAX_ITEMS', 'shoppingCart and MaxItems', 'SHOPPING_CART and max_items'],
        answer: 1,
        explanation: 'Classes use CapWords (each word capitalised, no underscores) and constants use UPPER_CASE with underscores.',
      },
    },
    { caption: 'Classes use **CapWords**, such as `ShoppingCart`. Constants, values meant never to change, use **UPPER_CASE**, such as `MAX_ITEMS`. One glance at a name tells you what kind of thing it is.', duration: 8000 },
    { caption: 'Nobody applies these rules by hand. A **formatter** rewrites every file into the same style on each commit, so code review can focus on whether the code is correct, not on spacing.' },
  ],
  Scene,
});

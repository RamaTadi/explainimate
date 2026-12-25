'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the topping being added, success = a finished pizza, danger = dead end or repeated pizza.
const QUERY = `SELECT CONCAT_WS(', ', a.name, b.name, c.name) AS pizza,
  a.cost + b.cost + c.cost AS total
FROM toppings AS a
JOIN toppings AS b ON b.name > a.name
JOIN toppings AS c ON c.name > b.name
ORDER BY total DESC, pizza;`;
const WRONG = QUERY.replace('ON b.name > a.name', 'ON b.name <> a.name').replace('ON c.name > b.name', 'ON c.name NOT IN (a.name, b.name)');

const TOPPINGS = [
  ['Bacon', 5],
  ['Corn', 2],
  ['Onion', 1],
  ['Tomato', 3],
] as const;
const PAIRS = [
  ['Bacon', 'Corn'],
  ['Bacon', 'Onion'],
  ['Bacon', 'Tomato'],
  ['Corn', 'Onion'],
  ['Corn', 'Tomato'],
  ['Onion', 'Tomato'],
] as const;
/** Finished pizzas in the order they are found, with the pair and the third topping they come from. */
const PIZZAS = [
  { name: 'Bacon, Corn, Onion', total: 8, sum: '5+2+1', pair: 0, third: 2 },
  { name: 'Bacon, Corn, Tomato', total: 10, sum: '5+2+3', pair: 0, third: 3 },
  { name: 'Bacon, Onion, Tomato', total: 9, sum: '5+1+3', pair: 1, third: 3 },
  { name: 'Corn, Onion, Tomato', total: 6, sum: '2+1+3', pair: 3, third: 3 },
];
const BY_TOTAL = [1, 2, 0, 3].map((i) => PIZZAS[i]!);
const SAME = ['Bacon, Corn, Tomato', 'Bacon, Tomato, Corn', 'Corn, Bacon, Tomato', 'Corn, Tomato, Bacon', 'Tomato, Bacon, Corn', 'Tomato, Corn, Bacon'];

const TY = 365;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PX = 270;
const ZX = 540;
const idx = (n: string) => TOPPINGS.findIndex((t) => t[0] === n);
const TO_PAIR: Point[][] = PAIRS.map((p, i) => [[90, rowY(idx(p[1]))], [PX + 160, rowY(i)]]);
const THIRD: Point[][] = PIZZAS.map((z, i) => [[90, rowY(z.third)], [PX + 110, rowY(z.pair)], [ZX + 240, rowY(i)]]);
const COSTS: Point[][] = PIZZAS.map((_, i) => [[ZX - 60, rowY(i)], [ZX + 350, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pairs = c.pick({ 0: 0, 1: 3, 2: 6 });
  const found = c.pick({ 0: 0, 3: 2, 4: 4 });
  const pizzas = c.at(7) ? BY_TOTAL : PIZZAS.slice(0, found);
  const trap = s === 8;

  const topTint: Record<number, Tone> = s === 1 ? { 1: 'accent', 2: 'accent', 3: 'accent' } : s === 2 ? { 2: 'accent', 3: 'accent' } : s === 3 ? { 2: 'accent', 3: 'accent' } : s === 4 ? { 3: 'accent' } : {};
  const pairTint: Record<number, Tone> = s === 1 ? { 0: 'accent', 1: 'accent', 2: 'accent' } : s === 2 ? { 3: 'accent', 4: 'accent', 5: 'accent' } : s === 3 ? { 0: 'success' } : s === 4 ? { 1: 'success', 3: 'success' } : s === 5 ? { 2: 'danger', 4: 'danger', 5: 'danger' } : {};
  const pizzaTint: Record<number, Tone> = {};
  pizzas.forEach((_, i) => {
    if ((s === 3 && i < 2) || (s === 4 && i >= 2) || s === 9) pizzaTint[i] = 'success';
    if (trap && i === 0) pizzaTint[i] = 'success';
  });

  return (
    <>
      <SceneTitle>Every three-topping pizza, once</SceneTitle>
      <CodeBlock x={40} y={86} w={880} lineH={32} lang="sql" code={trap ? WRONG : QUERY} focus highlightTone={trap ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [4], 3: [5], 6: [2], 7: [6], 8: [4, 5], 9: [] })} />

      <Table label="toppings" columns={['name', 'cost']} rows={TOPPINGS} x={40} y={TY} rowH={RH} colW={[115, 75]} highlightRows={topTint} show={!trap && s !== 9} />
      <Label x={290} y={480} anchor="start" weight={650} tone="accent" wrap={620} show={s === 0}>
        Goal: each set of three toppings once, with its total cost
      </Label>

      <Table label="a and b" columns={['a', 'b']} rows={PAIRS.slice(0, pairs)} x={PX} y={TY} rowH={RH} colW={[110, 115]} highlightRows={pairTint} dimRows={c.at(6) ? [2, 4, 5] : []} show={c.during(1, 7)} delay={c.during(1, 2) ? 1.2 : 0} />
      {s === 1 && [0, 1, 2].map((i) => <Travel key={i} path={TO_PAIR[i]!} label={PAIRS[i]![1]} tone="accent" delay={0.3 + i * 0.1} duration={1} absorb />)}
      {s === 2 && [3, 4, 5].map((i) => <Travel key={i} path={TO_PAIR[i]!} label={PAIRS[i]![1]} tone="accent" delay={0.2 + (i - 3) * 0.1} duration={1} absorb />)}

      <Table
        label={c.at(7) ? 'result' : 'a, b and c'}
        columns={['pizza', 'total']}
        rows={pizzas.map((z) => [z.name, ''])}
        rowKeys={pizzas.map((z) => z.name)}
        x={ZX}
        y={TY}
        rowH={RH}
        colW={[325, 95]}
        highlightRows={pizzaTint}
        show={c.at(3)}
        delay={c.during(3, 4) ? 1.7 : 0}
      />
      {(s === 3 || s === 4) &&
        PIZZAS.map((z, i) => (i < 2 === (s === 3) ? <Travel key={z.name} path={THIRD[i]!} label={TOPPINGS[z.third]![0]} tone="accent" delay={0.2 + (i % 2) * 0.15} duration={1.4} absorb /> : null))}
      {s === 6 && PIZZAS.map((z, i) => <Travel key={z.name} path={COSTS[i]!} label={z.sum} tone="success" delay={0.3 + i * 0.45} duration={0.9} absorb />)}
      {pizzas.map((z, i) => (
        <Label key={z.name} x={ZX + 339} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="success" show={c.at(6)} delay={s === 6 ? 1.1 + i * 0.45 : 0}>
          {String(z.total)}
        </Label>
      ))}

      <Label x={ZX} y={640} anchor="start" size="sm" weight={650} tone="danger" wrap={430} show={s === 5} delay={0.4}>
        Nothing comes after Tomato, so these pairs make no pizza
      </Label>

      <Table label="the same pizza, six times" columns={['pizza']} rows={SAME.map((n) => [n])} x={90} y={TY} rowH={RH} colW={[330]} highlightRows={{ 0: 'success', 1: 'danger', 2: 'danger', 3: 'danger', 4: 'danger', 5: 'danger' }} show={trap} delay={0.3} stagger={0.2} />
      <Label x={ZX} y={640} anchor="start" size="sm" weight={650} tone="danger" wrap={430} show={trap} delay={1.8}>
        4 pizzas x 6 orders = 24 rows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'List every three-topping pizza with its cost',
  steps: [
    { caption: 'Four toppings with their cost. We want every pizza with **three different toppings**, listed once. Bacon with corn is the same as corn with bacon.' },
    { caption: 'Join the table with itself. `b.name > a.name` means: only add a topping that comes **later in the alphabet**. After Bacon there are three choices.' },
    { caption: 'Corn can only add Onion or Tomato, and Onion can only add Tomato. That makes six pairs, and no pair is repeated.' },
    { caption: 'The second join adds a third topping with the same rule: it must come after `b`. Bacon and Corn can take Onion or Tomato.' },
    { caption: 'Bacon and Onion can only take Tomato. So can Corn and Onion. Now there are four pizzas.' },
    {
      caption: 'The three pairs that end in Tomato find nothing later in the alphabet, so the join drops them.',
      checkpoint: {
        prompt: 'Which third topping can the pair Bacon, Tomato get?',
        options: ['Corn', 'Onion', 'None'],
        answer: 2,
        explanation: 'The third name must come after Tomato, and no topping does. Bacon, Corn, Tomato was already found from the pair Bacon, Corn.',
      },
    },
    { caption: 'Each row now holds three toppings, so the total is simply the sum of three costs.' },
    { caption: '`ORDER BY total DESC` puts the most expensive pizza first.' },
    { caption: 'Why not just say "different" with `<>`? Then every order of the same three toppings counts as a new row. Each pizza appears **six times**: 24 rows instead of 4.', duration: 10500 },
    { caption: 'The final result: four pizzas, each listed once. Say it as: *join the table to itself twice, and always move forward in the alphabet*.', duration: 8500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = products and the running sum, accent = the 80% target, success = kept products, danger = the wrong filter.
const query = (where: string) => `WITH t AS (
  SELECT product, sales,
    SUM(sales) OVER (
      ORDER BY sales DESC, product) AS running,
    SUM(sales) OVER () AS total
  FROM product_sales)
SELECT product, sales, running FROM t
WHERE ${where}
ORDER BY running;`;
const RIGHT = query('running - sales < 0.8 * total');
const WRONG = query('running <= 0.8 * total');

const STORED = [
  ['Chair', 200],
  ['Mug', 20],
  ['Lamp', 400],
  ['Rug', 80],
  ['Desk', 250],
  ['Clock', 50],
] as const;
const SORTED = [...STORED].sort((a, b) => b[1] - a[1]).map(([name, sales], i, all) => {
  const running = all.slice(0, i + 1).reduce((sum, r) => sum + r[1], 0);
  return { name, sales, running, before: running - sales };
});

const TX = 40;
const TY = 438;
const RH = 40;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RUN_X = TX + 200 + 14;
const BEFORE_X = RUN_X + 115;
// The bar: 1000 of sales drawn as 440 units.
const BX = 520;
const BY = 560;
const PX = 0.44;
const at = (v: number) => BX + v * PX;
const TO_BAR: Point[][] = SORTED.map((r, i) => [[TX + 125, rowY(i)], [at(r.before + r.sales / 2), BY]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const wrong = s === 4;
  const last = s === 7;
  const kept = c.at(6);
  /** Products already placed on the bar. */
  const placed = c.pick({ 0: 0, 2: 3, 3: 6 });
  /** Seconds until product i lands on the bar, for the step that places it. */
  const start = (i: number) => 0.3 + (i % 3) * 1;
  const landsNow = (i: number) => (s === 2 && i < 3) || (s === 3 && i >= 3);
  const landed = (i: number) => (landsNow(i) ? start(i) + 0.8 : 0);

  const rows = last ? SORTED.slice(0, 3) : SORTED;
  const cols = last ? ['product', 'sales', 'running'] : c.at(5) ? ['product', 'sales', 'running', 'before'] : c.at(2) ? ['product', 'sales', 'running'] : ['product', 'sales'];
  const blanks = cols.slice(2).map(() => '');
  const tint: Record<number, Tone> = {};
  if (wrong) [0, 1].forEach((i) => (tint[i] = 'danger'));
  if (kept) [0, 1, 2].forEach((i) => (tint[i] = 'success'));
  const barTone = (i: number): Tone => (wrong && i < 2 ? 'danger' : kept && i < 3 ? 'success' : 'info');
  const faded = (i: number) => (wrong && i >= 2) || (kept && i >= 3);

  return (
    <>
      <SceneTitle>Products that make 80% of sales</SceneTitle>
      <CodeBlock
        x={40}
        y={88}
        w={910}
        lineH={32}
        lang="sql"
        code={wrong ? WRONG : RIGHT}
        focus
        highlightTone={wrong ? 'danger' : 'accent'}
        highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [3, 4], 3: [5], 4: [8], 7: [] })}
      />

      <Table
        label={last ? 'result' : s === 0 ? 'product_sales' : 'best sellers first'}
        columns={cols}
        rows={c.at(1) ? rows.map((r) => [r.name, r.sales, ...blanks]) : STORED}
        rowKeys={c.at(1) ? rows.map((r) => r.name) : STORED.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[110, 90, 115, 110]}
        highlightRows={tint}
        dimRows={wrong ? [2, 3, 4, 5] : s === 6 ? [3, 4, 5] : []}
      />
      {SORTED.map((r, i) => (
        <g key={r.name}>
          <Label x={RUN_X} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone="info" opacity={faded(i) ? 0.35 : 1} show={i < placed && !(last && i > 2)} delay={landed(i)}>
            {String(r.running)}
          </Label>
          <Label x={BEFORE_X} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={i < 3 ? 'success' : 'muted'} opacity={faded(i) ? 0.35 : 1} show={c.during(5, 6)} delay={s === 5 ? 0.4 + i * 0.3 : 0}>
            {String(r.before)}
          </Label>
        </g>
      ))}

      <Label x={BX} y={540} anchor="start" weight={650} tone="info" wrap={420} show={c.during(0, 1)}>
        {s === 0 ? 'Goal: as few products as possible, at least 80% of all sales' : 'Biggest first, so each pick adds as much as possible'}
      </Label>

      {SORTED.map((r, i) => (
        <Box key={r.name} x={at(r.before + r.sales / 2)} y={BY} w={r.sales * PX - 3} h={64} radius={4} tone={barTone(i)} fill="soft" opacity={faded(i) ? 0.3 : 1} show={i < placed} delay={landed(i)} />
      ))}
      {SORTED.slice(0, 3).map((r, i) => (
        <Label key={r.name} x={at(r.before + r.sales / 2)} y={616} size="sm" weight={650} tone={barTone(i)} opacity={faded(i) ? 0.35 : 1} show={i < placed} delay={landed(i)}>
          {r.name}
        </Label>
      ))}
      <Arrow from={[at(800), 505]} to={[at(800), 600]} tone="accent" head="none" width="bold" show={c.at(3)} delay={s === 3 ? 3.6 : 0} />
      <Label x={at(800)} y={484} size="sm" weight={700} tone="accent" show={c.at(3)} delay={s === 3 ? 3.6 : 0}>
        80% = 800
      </Label>

      <Label x={BX} y={682} anchor="start" size="sm" weight={650} tone="accent" wrap={440} show={s === 3} delay={3.6}>
        total = 1000, so the target is 0.8 x 1000 = 800
      </Label>
      <Label x={BX} y={682} anchor="start" size="sm" weight={650} tone="danger" wrap={440} show={wrong} delay={0.8}>
        Lamp + Desk = 650, only 65%. Chair is missing.
      </Label>
      <Label x={BX} y={682} anchor="start" size="sm" weight={650} tone="info" wrap={440} show={s === 5} delay={1.2}>
        Chair: 850 - 200 = 650 before it. We were still below 800.
      </Label>
      <Label x={BX} y={682} anchor="start" size="sm" weight={650} tone="success" wrap={440} show={kept} delay={s === 6 ? 0.6 : 0}>
        {last ? 'Lamp + Desk + Chair = 850, which is 85%' : '0, 400, 650 are below 800. Rug starts at 850: stop.'}
      </Label>

      {c.during(2, 3) && SORTED.map((r, i) => landsNow(i) && <Travel key={r.name} path={TO_BAR[i]!} label={String(r.sales)} tone="info" delay={start(i)} duration={0.8} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Find the top products that make up 80% of sales',
  steps: [
    { caption: 'Six products and their sales. Which **few best sellers** together make at least 80 percent of all sales?', duration: 7500 },
    { caption: 'To need as few products as possible, take the biggest first. `ORDER BY sales DESC` sorts from high to low.', duration: 7500 },
    { caption: 'Add them up one by one. `running` is the sum from the top down to this row: 400, then 650, then 850.', duration: 8500 },
    { caption: 'The small ones follow, up to 1000. `SUM(sales) OVER ()` puts that grand **total** in every row, so 80 percent of it is **800**.', duration: 10000 },
    {
      caption: 'Keeping rows with `running <= 800` looks right, but it stops too early. Chair takes the sum from 650 to 850, so it is dropped, and we have only 65 percent.',
      duration: 11000,
      checkpoint: {
        prompt: 'Which products does `running <= 0.8 * total` keep?',
        options: ['Lamp and Desk', 'Lamp, Desk and Chair', 'All six'],
        answer: 0,
        explanation: 'Chair has a running sum of 850, which is more than 800, so the filter removes it.',
      },
    },
    { caption: 'Ask a better question: what was the sum **before** this product? That is `running - sales`.', duration: 9000 },
    { caption: 'If the sum before a product is still **below 800**, we need that product. That keeps Lamp, Desk and Chair. The rest come after the target is reached.', duration: 10000 },
    { caption: 'Three products make 85 percent of sales. Say it as: *running sum, biggest first, and keep a row while the sum before it is under 80 percent*.', duration: 9000 },
  ],
  Scene,
});

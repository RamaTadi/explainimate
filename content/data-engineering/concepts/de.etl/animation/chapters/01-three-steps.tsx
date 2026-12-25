'use client';
import { Arrow, Box, Brace, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source system ink · pipeline stages accent (the active one glows) · warehouse info
 *   rows in flight warning · clean result success · bad row danger
 */

const Y = 200;
const SRC: Point = [90, Y];
const WH: Point = [910, Y];
const STAGES = [
  { key: 'E', x: 290, label: 'extract' },
  { key: 'T', x: 500, label: 'transform' },
  { key: 'L', x: 710, label: 'load' },
];

const CODE = `rows = list(csv.DictReader(open("orders.csv")))
clean = [(int(r["id"]), float(r["amount"]),
          r["country"].upper())
         for r in rows if r["amount"] != "N/A"]
db.executemany("INSERT INTO orders VALUES (?,?,?)", clean)`;
const CODE_LINES: Record<number, number[]> = { 0: [], 1: [1], 2: [2, 3, 4], 3: [5], 4: [] };

const RAW = [
  ['1', '"12.50"', '"in"'],
  ['2', '"N/A"', '"IN"'],
  ['3', '"30"', '"In"'],
];
const CLEAN = [
  ['1', '12.5', 'IN'],
  ['3', '30.0', 'IN'],
];

const hop = (a: number, b: number): Point[] => [[a, Y], [b, Y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 4;
  const active = ['', 'E', 'T', 'L'][s] ?? '';

  return (
    <>
      <SceneTitle sub="three steps, in this order">ETL</SceneTitle>

      {/* the pipeline row */}
      <NetNode kind="db" x={SRC[0]} y={SRC[1]} size={74} label="shop DB" show={flow} />
      <NetNode kind="db" x={WH[0]} y={WH[1]} size={74} label="warehouse" tone="info" glow={s === 3} show={flow} />
      {STAGES.map((st) => {
        const on = active === st.key;
        const tone: Tone = on ? 'accent' : 'muted';
        return <Box key={st.key} x={st.x} y={Y} w={160} h={70} label={st.label} labelSize="sm" tone={tone} fill={on ? 'soft' : 'surface'} glow={on} show={flow} delay={s === 0 ? 0.2 : 0} />;
      })}
      {[SRC[0], ...STAGES.map((st) => st.x), WH[0]].slice(0, -1).map((x, i, xs) => {
        const to = i === xs.length - 1 ? WH[0] : STAGES[i]!.x;
        return <Arrow key={i} from={[x, Y]} to={[to, Y]} trim={[i === 0 ? 45 : 82, i === xs.length - 1 ? 45 : 82]} tone="faint" show={flow} />;
      })}
      <Label x={500} y={Y + 70} size="sm" tone="faint" show={s === 0} delay={0.6}>
        analysts need the orders here, clean
      </Label>

      {/* records moving through */}
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`e${i}`} path={hop(SRC[0] + 40, STAGES[0]!.x)} label={`row ${i + 1}`} tone="warning" absorb delay={i * 0.25} />)}
      {s === 2 && <Travel key="t" path={hop(STAGES[0]!.x, STAGES[1]!.x)} label="3 rows" tone="warning" absorb />}
      {s === 3 && <Travel key="l" path={[[STAGES[1]!.x, Y], [WH[0] - 40, Y]]} label="2 clean rows" tone="success" absorb />}

      {/* the code, one stage at a time */}
      <CodeBlock x={40} y={300} w={920} code={CODE} highlight={c.pick(CODE_LINES)} focus={s >= 1} show={s >= 1 && s <= 3} />

      {/* data before and after */}
      <Table x={60} y={580} label="extracted, unchanged" columns={['id', 'amount', 'country']} colW={[70, 160, 150]} rowH={40} rows={RAW} highlightRows={s === 2 ? { 1: 'danger' } : {}} show={s >= 1 && s <= 3} delay={s === 1 ? 1 : 0} />
      <Table x={540} y={580} label={s === 3 ? 'warehouse.orders' : 'transformed'} columns={['id', 'amount', 'country']} colW={[70, 160, 150]} rowH={40} rows={CLEAN} highlightRows={s === 3 ? { 0: 'info', 1: 'info' } : { 0: 'success', 1: 'success' }} show={s >= 2 && s <= 3} delay={s === 2 ? 1 : 0} />
      <Label x={725} y={715} size="sm" tone="danger" show={s === 2} delay={1.5}>
        row 2 set aside: amount N/A
      </Label>

      {/* where T runs */}
      <Brace x1={210} x2={790} y={Y + 60} label="the pipeline's own machine" tone="accent" show={s === 4} delay={0.2} />
      <Box x={500} y={420} w={760} h={84} label="transform happens BEFORE load" sub="the warehouse only ever receives clean rows" tone="accent" fill="soft" show={s === 4} delay={0.6} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={760} show={s === 4} delay={1}>
        ELT swaps the last two letters: load raw first, transform inside the warehouse
      </Label>

      {/* summary */}
      <Table
        x={80}
        y={190}
        columns={['step', 'does', 'example']}
        colW={[150, 330, 360]}
        rowH={66}
        rows={[
          ['extract', 'copy out of sources', 'read orders.csv'],
          ['transform', 'clean and reshape', 'cast, fix, drop bad'],
          ['load', 'write into target', 'insert into warehouse'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Extract, transform, load',
  steps: [
    { caption: 'Orders live in the shop database. Analysts need them in the **data warehouse**, cleaned. An **ETL** pipeline gets them there in three steps, always in this order.', duration: 8500 },
    { caption: '**Extract**: copy the rows out of the source. Here the script reads `orders.csv`, an export from the shop. Nothing is changed: the amounts are still text and one is `"N/A"`.', duration: 10000 },
    { caption: '**Transform**: clean and reshape, on the pipeline\'s own machine. Text becomes numbers, `in`, `IN` and `In` all become `IN`, and row 2, with no valid amount, is set aside.', duration: 10500 },
    {
      caption: '**Load**: the two clean rows are written into the warehouse table `orders`. They are ready to query the moment they land.',
      duration: 8500,
      checkpoint: {
        prompt: 'The rows are clean. In ETL, what happens next, and where?',
        options: ['They are loaded into the warehouse', 'They are sent back to the source', 'The raw rows are loaded too, to clean later'],
        answer: 0,
        explanation: 'Load is the last step: only the finished rows are written into the target table.',
      },
    },
    { caption: 'The key point of ETL: the transform happens **in the middle**, before the load, on the pipeline\'s own machine. So the warehouse only ever receives clean data. ELT, the next lesson, swaps that order.', duration: 10500 },
    { caption: 'The interview answer: extract copies data out of the sources, transform cleans and reshapes it outside the target, and load writes the finished rows into the warehouse.', duration: 8500 },
  ],
  Scene,
});

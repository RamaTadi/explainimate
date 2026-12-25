'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   structured info · semi-structured success · unstructured warning
 *   an item keeps its bin's tone while it travels; unsorted items are ink.
 */

type Kind = 0 | 1 | 2;
const BINS: { title: string; tone: Tone; x: number; query: string }[] = [
  { title: 'structured', tone: 'info', x: 180, query: 'query with SQL now' },
  { title: 'semi-structured', tone: 'success', x: 500, query: 'parse keys, flatten' },
  { title: 'unstructured', tone: 'warning', x: 820, query: 'extract fields first' },
];

const ITEMS: { id: string; label: string; kind: Kind; x: number; y: number }[] = [
  { id: 'row1', label: '1001 | Asha | 25.00', kind: 0, x: 180, y: 200 },
  { id: 'json1', label: '{"id": 1002, ...}', kind: 1, x: 500, y: 200 },
  { id: 'mail', label: '"Hi, order 1001..."', kind: 2, x: 820, y: 200 },
  { id: 'row2', label: '1003 | Ravi | 12.50', kind: 0, x: 180, y: 268 },
  { id: 'json2', label: '{"event": "click"}', kind: 1, x: 500, y: 268 },
  { id: 'photo', label: 'photo_of_box.jpg', kind: 2, x: 820, y: 268 },
];

const BIN_Y = 545;
const BIN_TOP = 400;

const JSON_DOC = `{"order_id": 1002,
 "customer": {"name": "Ravi"},
 "coupon": "NEW10"}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorting = s <= 4;
  // step at which each kind is sorted into its bin
  const sortedAt: Record<Kind, number> = { 0: 1, 1: 2, 2: 4 };

  return (
    <>
      <SceneTitle sub="how much of the meaning is already labelled">Three shapes of data</SceneTitle>

      {/* the unsorted pile at the top */}
      {ITEMS.map((it, i) => (
        <Box key={it.id} x={it.x} y={it.y} w={290} h={52} mono labelSize="xs" label={it.label} tone="ink" show={sorting && s < sortedAt[it.kind]} delay={s === 0 ? i * 0.1 : 0} />
      ))}

      {/* items travel down into their bins on the step they are sorted */}
      {ITEMS.map((it) => (
        <Travel key={`go-${it.id}`} path={[[it.x, it.y], [it.x, BIN_TOP + 30]]} label={it.label} size="xs" tone={BINS[it.kind]!.tone} absorb show={s === sortedAt[it.kind]} delay={0.2 + (it.y > 230 ? 0.4 : 0)} duration={1} />
      ))}

      {/* the three bins */}
      {BINS.map((b, i) => (
        <Box key={b.title} x={b.x} y={BIN_Y} w={300} h={290} tone={b.tone} fill="soft" glow={s === sortedAt[i as Kind]} glowTone={b.tone} show={sorting} delay={s === 0 ? 0.6 + i * 0.15 : 0}>
          <Label y={-115} size="sm" weight={650} tone={b.tone}>{b.title}</Label>
        </Box>
      ))}

      {/* bin contents once sorted */}
      <Table x={50} y={460} columns={['id', 'name', 'amount']} colW={[70, 90, 100]} rowH={46} rows={[['1001', 'Asha', '25.00'], ['1003', 'Ravi', '12.50']]} show={sorting && s >= 1} delay={s === 1 ? 1.2 : 0} />
      <Label x={180} y={640} size="xs" tone="muted" wrap={270} show={s === 1} delay={1.5}>same columns, one type each</Label>

      <Label x={500} y={485} size="xs" mono show={sorting && s >= 2} delay={s === 2 ? 1.3 : 0}>{'{"id": 1002,\n "items": [...]}'}</Label>
      <Label x={500} y={555} size="xs" mono show={sorting && s >= 2} delay={s === 2 ? 1.5 : 0}>{'{"event": "click"}'}</Label>
      <Label x={500} y={625} size="xs" tone="muted" wrap={270} show={s === 2} delay={1.8}>keys label values; shapes differ</Label>

      {/* step 3: the email waits, a question */}
      <Label x={820} y={545} size="lg" tone="faint" show={s === 3}>?</Label>

      <Box x={820} y={495} w={260} h={46} mono labelSize="xs" label="photo_of_box.jpg" tone="warning" show={sorting && s >= 4} delay={1.3} />
      <Label x={820} y={565} size="xs" mono wrap={260} show={sorting && s >= 4} delay={1.5}>{'"Hi, order 1001 arrived broken..."'}</Label>
      <Label x={820} y={640} size="xs" tone="muted" wrap={270} show={s === 4} delay={1.8}>no labelled fields at all</Label>

      {/* step 5: flatten semi-structured into a table */}
      <CodeBlock x={40} y={170} w={520} lang="json" code={JSON_DOC} highlight={[1, 2, 3]} highlightTone="success" show={s === 5} />
      <Arrow from={[300, 330]} to={[300, 420]} tone="success" draw show={s === 5} delay={0.6} label="parse + flatten" labelOffset={110} />
      <Table x={40} y={450} columns={['order_id', 'customer_name', 'coupon']} colW={[160, 220, 150]} rows={[['1002', 'Ravi', 'NEW10'], ['1004', 'Mei', null]]} highlightCols={{ 1: 'success' }} show={s === 5} delay={1} />
      <Label x={790} y={300} size="sm" tone="muted" wrap={330} show={s === 5} delay={1.4}>nested name becomes its own column</Label>
      <Label x={790} y={560} size="sm" tone="muted" wrap={330} show={s === 5} delay={1.8}>a record with no coupon key gets NULL (empty)</Label>

      {/* step 6: the rule of thumb */}
      {BINS.map((b, i) => (
        <Box key={`sum-${b.title}`} x={b.x} y={330} w={290} h={150} tone={b.tone} fill="soft" show={s === 6} delay={i * 0.2}>
          <Label y={-35} size="sm" weight={650} tone={b.tone}>{b.title}</Label>
          <Label y={20} size="sm" wrap={250}>{b.query}</Label>
        </Box>
      ))}
      <Arrow from={[820, 480]} to={[180, 480]} tone="muted" show={s === 6} delay={0.8} />
      <Label x={500} y={520} size="sm" tone="muted" show={s === 6} delay={1}>more structure = less work before querying</Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.3}>
        Most companies hold all three: tables, JSON events, files.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three shapes of data',
  steps: [
    { caption: 'Data arrives in different shapes: table rows, JSON records, an email, a photo. Three bins sort them by how much of their meaning is already **labelled**.', duration: 8500 },
    { caption: '**Structured** data fits fixed rows and columns. Every row has the same columns, and each column holds one type, like a number or a date. SQL can query it as it is.', duration: 9000 },
    { caption: '**Semi-structured** data labels each value with a **key**, like `"id": 1002`. But the shape is not fixed: records can have different fields, and values can nest inside each other. JSON is the common example.', duration: 10000 },
    { caption: 'A customer\'s complaint email arrives: "Hi, order 1001 arrived broken. Refund please." It mentions an order number, but nothing in it is labelled.', duration: 7500 },
    {
      caption: '**Unstructured** data has no labelled fields at all: free text, photos, audio, video. The meaning is inside the content, and a program must extract it before you can filter or count.',
      duration: 9500,
      checkpoint: {
        prompt: 'The complaint email mentions order 1001. Which bin does it go in?',
        options: ['Structured', 'Semi-structured', 'Unstructured'],
        answer: 2,
        explanation: 'Mentioning an order number is not the same as labelling it. Free text has no keys or columns, so it is unstructured.',
      },
    },
    { caption: 'Semi-structured data becomes a table by **parsing** the keys and **flattening** them: the nested `customer.name` becomes a `customer_name` column, and a missing key becomes NULL, meaning empty.', duration: 10000 },
    { caption: 'The interview answer: structured data has a fixed table shape, semi-structured data labels values with keys but its shape can vary, unstructured data has no labels. More structure means less work before querying.', duration: 10000 },
  ],
  Scene,
});

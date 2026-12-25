'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   CSV info · JSON success · the new field accent · a silent break danger
 */

const CSV_OLD = `order_id,customer,amount,country
101,Ana,30.00,PT`;
const CSV_NEW = `order_id,customer,coupon,amount,country
101,Ana,SPRING10,30.00,PT`;
const JSON_OLD = `{"order_id": 101,
 "customer": "Ana",
 "amount": 30.00,
 "country": "PT"}`;
const JSON_NEW = `{"order_id": 101,
 "customer": "Ana",
 "coupon": "SPRING10",
 "amount": 30.00,
 "country": "PT"}`;

type Field = { key: string; value: string };
const OLD: Field[] = [
  { key: 'id', value: '101' },
  { key: 'customer', value: 'Ana' },
  { key: 'amount', value: '30.00' },
  { key: 'country', value: 'PT' },
];
const NEW: Field[] = [OLD[0]!, OLD[1]!, { key: 'coupon', value: 'SPRING10' }, OLD[2]!, OLD[3]!];
const BOX_X = (i: number) => 150 + i * 175;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const changed = s >= 3;
  const main = s <= 5;
  const fields = changed ? NEW : OLD;

  return (
    <>
      <SceneTitle sub="one order, two plain-text formats">CSV vs JSON</SceneTitle>

      {/* steps 0-5: the same record in both formats */}
      <CodeBlock x={60} y={140} w={880} lang="text" title="orders.csv" code={changed ? CSV_NEW : CSV_OLD} highlight={c.pick({ 0: [], 1: [2], 3: [1, 2], 4: [2] })} highlightTone={s >= 3 ? 'accent' : 'info'} show={main} />
      {fields.map((f, i) => {
        const isAmountSlot = i === 2;
        let tone: Tone = 'info';
        if (f.key === 'coupon') tone = 'accent';
        if ((s === 2 || s === 4) && isAmountSlot) tone = s === 4 ? 'danger' : 'accent';
        return (
          <Box
            key={f.key}
            x={BOX_X(i)}
            y={360}
            w={160}
            h={56}
            mono
            labelSize="sm"
            label={f.value}
            tag={`[${i}]`}
            tone={tone}
            fill="soft"
            glow={(s === 2 || s === 4) && isAmountSlot}
            glowTone={s === 4 ? 'danger' : 'accent'}
            show={s >= 1 && main}
            delay={s === 1 ? i * 0.15 : 0}
          />
        );
      })}
      <Label x={60} y={428} anchor="start" size="sm" mono tone="info" show={s >= 2 && main}>
        amount = fields[2]
      </Label>
      <Label x={400} y={428} anchor="start" size="sm" mono tone={s >= 4 ? 'danger' : 'info'} weight={650} show={s >= 2 && main && s !== 3} delay={0.4}>
        {s >= 4 ? '→ "SPRING10"   wrong field, no error' : '→ "30.00"'}
      </Label>

      <CodeBlock x={60} y={468} w={560} lineH={36} lang="text" title="order.json" code={changed ? JSON_NEW : JSON_OLD} highlight={c.pick({ 0: [], 2: [3], 3: [3], 5: [4] })} highlightTone={s === 3 ? 'accent' : 'success'} show={main} />
      <Label x={790} y={560} size="sm" mono tone="success" show={s === 2 || s === 5}>
        {'rec["amount"]'}
      </Label>
      <Label x={790} y={610} size="md" mono weight={650} tone="success" show={s === 2 || s === 5} delay={0.4}>
        → 30.0
      </Label>
      <Label x={790} y={665} size="sm" tone="muted" wrap={300} show={s === 5} delay={0.7}>
        found by name; the new key is ignored
      </Label>
      <Label x={790} y={600} size="sm" tone="faint" wrap={300} show={s <= 1}>
        every value carries its key
      </Label>

      {/* step 6: two more CSV traps */}
      <Box x={270} y={270} w={420} h={190} tone="danger" fill="soft" show={s === 6}>
        <Label y={-60} size="sm" weight={650} tone="danger">a comma inside a value</Label>
        <Label y={-15} size="sm" mono>102,Lisbon, PT,12.50</Label>
        <Label y={30} size="sm" tone="muted">splits into 4 values, not 3</Label>
        <Label y={65} size="sm" mono tone="muted">fix: "Lisbon, PT"</Label>
      </Box>
      <Box x={730} y={270} w={420} h={190} tone="danger" fill="soft" show={s === 6} delay={0.3}>
        <Label y={-60} size="sm" weight={650} tone="danger">no types</Label>
        <Label y={-15} size="sm" mono>007 · 2026-02-15 · 30.00</Label>
        <Label y={30} size="sm" tone="muted">all just text: number?</Label>
        <Label y={65} size="sm" tone="muted">date? the reader guesses</Label>
      </Box>
      <Box x={500} y={520} w={880} h={120} tone="success" fill="soft" show={s === 6} delay={0.6}>
        <Label y={-22} size="sm" weight={650} tone="success">JSON has types and nesting</Label>
        <Label y={20} size="sm" mono>{'{"amount": 30.0, "paid": true, "items": [...]}'}</Label>
      </Box>

      {/* step 7: the price of JSON, and why both are weak for big data */}
      <Label x={60} y={180} anchor="start" size="sm" tone="muted" show={s === 7}>
        the same 3 example orders, as text files
      </Label>
      <Meter x={60} y={250} w={880} h={22} value={81 / 207} tone="info" label="CSV (keys written once)" valueLabel="81 bytes" duration={0.8} show={s === 7} />
      <Meter x={60} y={340} w={880} h={22} value={1} tone="success" label="JSON Lines (every key, every row)" valueLabel="207 bytes" duration={1.6} delay={0.3} show={s === 7} />
      <Box x={500} y={520} w={880} h={170} tone="warning" fill="soft" show={s === 7} delay={1.2}>
        <Label y={-45} size="sm" weight={650} tone="warning">both are text</Label>
        <Label y={0} size="sm" wrap={820}>large on disk, slow to parse, no enforced schema,</Label>
        <Label y={38} size="sm" wrap={820}>and totalling one column means reading every line</Label>
      </Box>

      {/* step 8: summary */}
      <Table
        x={60}
        y={170}
        columns={['', 'CSV', 'JSON']}
        colW={[240, 320, 320]}
        rowH={62}
        rows={[
          ['meaning from', 'position', 'key names'],
          ['types', 'none (text)', 'basic types'],
          ['nesting', 'no', 'yes'],
          ['size', 'compact', 'repeats keys'],
          ['new column', 'can break silently', 'safe'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s >= 8}
      />
      <Label x={500} y={610} size="sm" tone="muted" wrap={860} show={s >= 8} delay={0.4}>
        Fine at the edges (exports, APIs); convert to a typed columnar format for analytics.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Position vs names',
  steps: [
    { caption: 'One order, written two ways. **CSV**, comma-separated values, puts the values on one line split by commas. **JSON**, JavaScript Object Notation, writes each value next to its name, its **key**.', duration: 9500 },
    { caption: 'A CSV reader splits the line at every comma. The header names the columns once; after that, a value means "amount" only because of its **position**: it is value number 2, counting from 0.', duration: 9500 },
    { caption: 'So the CSV reader takes `fields[2]`, and the JSON reader asks for `rec["amount"]`. Both get 30.00. So far, the two formats look equally good.', duration: 8000 },
    { caption: 'Now the source team adds a `coupon` field, right after `customer`. In the CSV line every later value **shifts one place right**. In the JSON object, a new key simply appears.', duration: 9000 },
    {
      caption: 'The CSV reader still takes position 2 and gets `SPRING10`. It loads a coupon code as the amount, and **nothing raises an error**: the break is silent.',
      duration: 9500,
      checkpoint: {
        prompt: 'The CSV reader still runs `fields[2]` on the new line. What does it get?',
        options: ['30.00, the amount', 'SPRING10, the coupon code', 'An error: the line has too many values'],
        answer: 1,
        explanation: 'Splitting by commas only counts positions. The coupon now sits at position 2, so the reader silently takes it.',
      },
    },
    { caption: 'The JSON reader looks the value up **by name**, so it still finds `amount`, 30.0, and ignores the key it does not know. Self-describing records survive the change.', duration: 8500 },
    { caption: 'CSV has two more traps. A comma inside a value splits it in two unless the value is wrapped in quotes. And CSV has **no types**: everything is text, so the reader must guess numbers and dates. JSON keeps basic types and allows nesting.', duration: 11000 },
    { caption: 'JSON pays for its labels: it repeats every key in every record, so the same rows take more space. Both formats are text, so to total one column you still read and parse every line. That is why CSV and JSON are weak for big data.', duration: 11000 },
    { caption: 'The interview answer: CSV is compact but positional and untyped, so a moved column breaks readers silently. JSON is self-describing and typed but repeats keys. For analytics, convert both to a columnar format.', duration: 9500 },
  ],
  Scene,
});

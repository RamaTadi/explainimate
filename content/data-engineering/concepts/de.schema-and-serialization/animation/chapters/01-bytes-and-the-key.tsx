'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   writer program info · reader program success · bytes in flight warning
 *   the schema accent · wrong decoding / rejected data danger
 */

const FIELDS = [
  { name: 'order_id', value: '101', type: 'int' },
  { name: 'amount', value: '30.0', type: 'float' },
  { name: 'country', value: '"PT"', type: 'string' },
];
const WRONG = ['amount', 'order_id', 'country'];

const LANE_Y = 140;
const LANE_H = 420;
const OBJ_Y = 360;
const WIRE: Point[] = [
  [330, 300],
  [670, 300],
];

const JSON_CODE = `data = json.dumps(order).encode()   # serialize
back = json.loads(data)             # deserialize`;

function ObjectCard({ x, tone, names, show, delay = 0, wrong }: { x: number; tone: Tone; names: (string | null)[]; show: boolean; delay?: number; wrong?: boolean }) {
  return (
    <Box x={x} y={OBJ_Y} w={250} h={190} tone={wrong ? 'danger' : tone} fill="soft" show={show} delay={delay} glow={wrong} glowTone="danger">
      {FIELDS.map((f, i) => (
        <Label key={f.name} x={-105} y={-50 + i * 50} anchor="start" size="sm" mono tone={names[i] === null ? 'faint' : 'ink'}>
          {`${names[i] ?? '?'}: ${f.value}`}
        </Label>
      ))}
    </Box>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const binary = s >= 2;
  const names = FIELDS.map((f) => f.name);
  const unknown = FIELDS.map(() => null);

  let readerNames: (string | null)[] = names;
  if (s === 3) readerNames = unknown;
  if (s === 5) readerNames = WRONG;

  return (
    <>
      <SceneTitle sub="object → bytes → object">Serialization and schemas</SceneTitle>

      <Swimlane x={30} y={LANE_Y} w={300} h={LANE_H} title="writer program" sub="memory: objects" tone="info" active={s === 1 || s === 6} />
      <Swimlane x={350} y={LANE_Y} w={300} h={LANE_H} title="file or network" sub="only bytes" tone="warning" active={s === 0} />
      <Swimlane x={670} y={LANE_Y} w={300} h={LANE_H} title="reader program" sub="memory: objects" tone="success" active={s >= 1 && s <= 5} />

      <ObjectCard x={180} tone="info" names={names} show={s !== 6} />
      <Label x={500} y={OBJ_Y} size="sm" tone="muted" wrap={240} show={s === 0}>
        a flat sequence of bytes: no dicts, no objects
      </Label>

      {/* step 1: JSON text, names included */}
      <Travel key="json" path={WIRE} label="{'order_id': 101, …}" tone="warning" size="xs" duration={1.6} show={s === 1} absorb />
      <Label x={500} y={430} size="sm" mono tone="warning" show={s === 1} delay={0.3}>
        50 bytes of text
      </Label>
      <Label x={500} y={470} size="xs" tone="muted" wrap={260} show={s === 1} delay={0.3}>
        names travel inside the bytes
      </Label>

      {/* steps 2-6: only the values travel */}
      {binary &&
        s <= 5 &&
        FIELDS.map((f, i) => (
          <Travel key={`v${s}-${i}`} path={[[330, 270 + i * 50], [670, 270 + i * 50]]} label={f.value} tone="warning" duration={1.2} delay={i * 0.25} show absorb />
        ))}
      <Label x={500} y={470} size="sm" mono tone="warning" show={binary && s <= 5}>
        {'values only:\n13 bytes'}
      </Label>

      <ObjectCard x={820} tone="success" names={readerNames} show={s >= 1 && s !== 2 && s !== 6} delay={s === 1 ? 1.6 : 1.4} wrong={s === 5} />
      <Label x={820} y={505} size="sm" tone="danger" wrap={260} show={s === 3} delay={1.6}>
        which value is which?
      </Label>
      <Label x={820} y={505} size="sm" tone="danger" wrap={260} show={s === 5} delay={1.6}>
        wrong schema: values in the wrong fields
      </Label>

      {/* the schema: the shared key */}
      <Box x={500} y={640} w={880} h={84} tone={s === 5 ? 'danger' : 'accent'} fill="soft" glow={s === 4} show={s >= 4} delay={0.2}>
        <Label y={0} size="sm" mono>
          {s === 5 ? 'reader uses: amount, order_id, country' : 'schema: order_id int · amount float · country string'}
        </Label>
      </Box>
      <CodeBlock x={60} y={600} w={880} code={JSON_CODE} highlight={[1, 2]} show={s === 1} />

      {/* step 6: the writer checks types */}
      <Box x={180} y={OBJ_Y} w={250} h={190} tone="info" fill="soft" show={s === 6}>
        <Label x={-105} y={-50} anchor="start" size="sm" mono>order_id: 101</Label>
        <Label x={-105} y={0} anchor="start" size="sm" mono tone="danger">{'amount: "abc"'}</Label>
        <Label x={-105} y={50} anchor="start" size="sm" mono>{'country: "PT"'}</Label>
      </Box>
      <Travel key="bad" path={[[330, 360], [420, 360]]} label="abc" tone="danger" duration={0.8} show={s === 6} />
      <Label x={500} y={450} size="sm" weight={650} tone="danger" wrap={260} show={s === 6} delay={0.9}>
        rejected: amount must be a float
      </Label>
      <Label x={820} y={OBJ_Y} size="sm" tone="success" wrap={250} show={s === 6} delay={1.2}>
        bad data never reaches the reader
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Bytes and the key',
  steps: [
    { caption: 'A program holds data as **objects** in memory, like this order. But a file or a network can only carry a flat sequence of **bytes**. Something has to convert between the two.', duration: 9000 },
    { caption: '**Serialization** turns the object into bytes; **deserialization** turns bytes back into an object. With JSON the bytes are text that spells out every field name, so the reader can rebuild the order on its own.', duration: 10500 },
    { caption: 'Spelling out names is costly. A compact **binary** format writes only the values, one after another: `101`, `30.0`, `"PT"`. The same order shrinks from 50 bytes to 13.', duration: 9000 },
    {
      caption: 'The reader receives three bare values. It cannot tell which one is the id, or whether `30.0` is a price or a weight. On their own, the bytes are meaningless.',
      duration: 9000,
      checkpoint: {
        prompt: 'The reader gets only the values 101, 30.0 and "PT", with no names. Can it rebuild the order?',
        options: ['Yes: the values are all there', 'No: it does not know which value belongs to which field, or its type'],
        answer: 1,
        explanation: 'Binary formats drop the names and types to save space, so the bytes need outside information to be decoded.',
      },
    },
    { caption: 'That outside information is the **schema**: each field\'s name, type and order. The writer encodes values in schema order; the reader walks the bytes with the same schema and every value lands in its named slot.', duration: 10500 },
    { caption: 'If the reader uses a **different** schema, say with `amount` first, the same bytes decode into the wrong fields. Writer and reader must agree: the schema is their **contract**.', duration: 9000 },
    { caption: 'The contract also protects the data. Writing `amount: "abc"` fails at serialization time, because the schema says amount is a float. Bad data is stopped before it is stored.', duration: 9000 },
    { caption: 'The interview answer: serialization turns objects into bytes and back. A schema names each field\'s name, type and order. Binary formats store only values, so writer and reader must share the schema.', duration: 9000 },
  ],
  Scene,
});

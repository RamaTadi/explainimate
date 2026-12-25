'use client';
import { Box, Cells, CodeBlock, Label, NetNode, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the store's slots ink · the key being used accent · a request in flight warning
 *   a direct hit success · a full scan danger · machines info
 * Slot numbers from the hash are illustrative.
 */

const X0 = 50;
const CELL = 140;
const GAP = 8;
const SY = 330;
const cx = (i: number) => cellX(X0, i, CELL, GAP);
const SLOTS_FULL = [null, 'sess:ab', 'user:7', null, 'cart:42', 'user:9'];
const VALUES: Record<string, string> = {
  'sess:ab': '{user_id: 7}',
  'user:7': '{name: Asha, city: Pune}',
  'cart:42': '[book, pen]',
  'user:9': '{name: Ravi, city: Delhi}',
};

const CODE: Record<number, string> = {
  0: 'store.put("cart:42", ["book", "pen"])',
  2: 'store.get("cart:42")',
  3: 'store.find(city="Pune")   # no such call',
  4: 'store.put("city:Pune", [7])   # kept up to date by you',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const slots = s === 0 ? [null, null, null, null, null, null] : SLOTS_FULL;
  const hi: Record<number, Tone> = {};
  if (s === 1) [1, 2, 4, 5].forEach((i) => (hi[i] = 'accent'));
  if (s === 2) hi[4] = 'success';
  if (s === 3) [1, 2, 4, 5].forEach((i) => (hi[i] = 'danger'));

  return (
    <>
      <SceneTitle sub="a giant dictionary: put, get, delete">Key-value stores</SceneTitle>

      <CodeBlock x={50} y={140} w={900} code={c.pick(CODE)} lineNumbers={false} highlight={[1]} highlightTone={s === 3 ? 'danger' : 'accent'} show={main} />
      <Cells x={X0} y={SY} cell={CELL} gap={GAP} values={slots} keys={slots.map((v, i) => `${i}-${v ?? 'e'}`)} highlight={hi} label="the store's slots" indices show={main} stagger={0.15} delay={s === 1 ? 0.3 : 0} />

      {/* step 1: each key's hash picks its slot */}
      <Label x={500} y={420} size="sm" tone="muted" wrap={880} show={s === 1} delay={1.2}>
        hash("cart:42") → slot 4 · hash("user:7") → slot 2 · …
      </Label>

      {/* step 2: get goes straight to one slot */}
      {s === 2 && <Travel key="g" path={[[cx(4), 230], [cx(4), SY - 72]]} label="hash → 4" delay={0.3} duration={0.8} absorb />}
      <Pointer x={cx(4)} y={SY + 92} dir="up" label="one step" tone="success" show={s === 2} delay={1.1} />
      <Box x={cx(4)} y={530} w={300} h={56} label={VALUES['cart:42']} mono labelSize="sm" tone="success" fill="soft" show={s === 2} delay={1.4} />
      <Label x={250} y={530} size="sm" tone="muted" wrap={360} show={s === 2} delay={1.8}>
        same cost with a thousand keys or a billion
      </Label>

      {/* step 3: a question about the values */}
      {s === 3 && [1, 2, 4, 5].map((i, k) => <Travel key={`sc${i}`} path={[[cx(0), SY + 100], [cx(i), SY + 100], [cx(i), SY + 72]]} label="open" tone="danger" delay={0.3 + k * 0.5} duration={0.8} absorb />)}
      {([[1, 'no city'], [2, 'Pune'], [4, 'no city'], [5, 'Delhi']] as const).map(([i, v], k) => (
        <Label key={`v${i}`} x={cx(i)} y={SY + 140} size="xs" mono tone={v === 'Pune' ? 'success' : 'faint'} show={s === 3} delay={1.1 + k * 0.5}>
          {v}
        </Label>
      ))}
      <Label x={500} y={560} size="sm" tone="danger" wrap={880} show={s === 3} delay={2.4}>
        values are opaque: the only way is to read every one
      </Label>

      {/* step 4: design a key for the question */}
      <Box x={500} y={530} w={420} h={60} label='city:Pune → [7]' mono labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={0.4} glow />
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={s === 4} delay={1}>
        you must update it yourself whenever a user moves; many such questions mean the wrong database
      </Label>

      {/* step 5: the hash also picks the machine */}
      {[0, 1, 2].map((i) => (
        <NetNode key={`m${i}`} kind="db" x={220 + i * 280} y={330} size={100} label={`machine ${i + 1}`} sub={['sess:ab  user:9', 'cart:42', 'user:7'][i]} tone="info" show={s === 5} delay={0.3 + i * 0.3} />
      ))}
      {s === 5 && <Travel key="r" path={[[500, 180], [500, 270]]} label="get cart:42" delay={1.4} duration={0.8} absorb />}
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 5} delay={2.2}>
        hash(key) picks the machine, so adding machines adds room and speed
      </Label>

      {/* fits */}
      <Table
        x={60}
        y={170}
        columns={['good fit: fetched by a known id', 'poor fit']}
        colW={[480, 400]}
        rowH={64}
        rows={[
          ['sessions  sess:<id>', 'many relationships'],
          ['carts, preferences, flags', 'search by contents'],
          ['caches and counters', 'unplanned questions'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s >= 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Get by key, and only by key',
  steps: [
    { caption: 'A **key-value store** is a database that works like a giant dictionary. Each item is a unique **key**, like `cart:42`, and a **value**, whatever you stored under it. Here it starts empty.', duration: 9500 },
    { caption: '`put` stores a value. The store **hashes** the key, turning it into a number that picks a slot. Four keys land in four slots.', duration: 9000 },
    { caption: '`get("cart:42")` hashes the key again and goes **straight** to slot 4. One step, no searching, whether the store holds a thousand keys or a billion.', duration: 10000 },
    {
      caption: 'Now ask "which users live in Pune?". The store never looks inside values, so the only way is to **open every value**. There is no query by contents and no join.',
      duration: 10500,
      checkpoint: {
        prompt: 'You ask the key-value store for every user whose city is Pune. What does it take?',
        options: ['One step, like a get', 'Reading every value, because only keys are indexed', 'A join with a users table'],
        answer: 1,
        explanation: 'Only the key is hashed. The value is an opaque blob to the store, so a question about values means reading all of them.',
      },
    },
    { caption: 'The workaround: design a key for the question, such as `city:Pune` holding the user ids, and update it yourself. If you need many such questions, pick a different database.', duration: 10000 },
    { caption: 'The same hash can choose **which machine** holds a key. A get goes straight to the right machine, so spreading data over more machines is easy.', duration: 9000 },
    { caption: 'The interview answer: a key-value store maps unique keys to values with put, get and delete; hashing gives one-step lookups and easy scale-out. It cannot query by value, so it fits sessions, carts, caches and counters.', duration: 11000 },
  ],
  Scene,
});

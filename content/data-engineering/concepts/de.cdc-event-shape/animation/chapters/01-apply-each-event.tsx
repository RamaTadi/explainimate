'use client';
import { Box, Cells, CodeBlock, Highlight, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source change log muted · event in flight warning · target table ink
 *   insert success · update info · delete danger · skipped old event danger (dashed) · rule accent
 */

type Row = readonly [number, string, string, number];
const START: Row[] = [
  [1, 'Asha', 'Pune', 10],
  [2, 'Ben', 'London', 12],
];
const AFTER_C: Row[] = [...START, [3, 'Chen', 'Pune', 40]];
const AFTER_U: Row[] = [[1, 'Asha', 'Mumbai', 41], START[1]!, [3, 'Chen', 'Pune', 40]];
const AFTER_D: Row[] = [[1, 'Asha', 'Mumbai', 41], [3, 'Chen', 'Pune', 40]];
const TABLES = [START, AFTER_C, AFTER_U, AFTER_D, AFTER_D];

interface Ev { op: string; before: string; after: string; pos: string; tone: Tone; name: string }
const EVENTS: Ev[] = [
  { op: 'c | u | d', before: 'row before', after: 'row after', pos: 'log position', tone: 'muted', name: 'a CDC event' },
  { op: 'c', before: '(empty)', after: '{3, Chen, Pune}', pos: '40', tone: 'success', name: 'insert' },
  { op: 'u', before: '{1, Asha, Pune}', after: '{1, Asha, Mumbai}', pos: '41', tone: 'info', name: 'update' },
  { op: 'd', before: '{2, Ben, London}', after: '(empty)', pos: '42', tone: 'danger', name: 'delete' },
  { op: 'u', before: '{1, Asha, Pune}', after: '{1, Asha, Goa}', pos: '39', tone: 'danger', name: 'late, older event' },
];
const QUEUE: string[][] = [['40 c', '41 u', '42 d'], ['41 u', '42 d'], ['42 d'], [], ['39 u']];

const TX = 520;
const TY = 320;
const RH = 50;
const TW = 440;
const rowMid = (i: number) => TY + RH * (i + 1) + RH / 2;
const CX = 255;
const CY = 500;

const MERGE = `MERGE INTO customers t
USING latest_changes s      -- newest event per id
  ON t.id = s.id
WHEN MATCHED AND s.op = 'd' AND s.pos > t.pos
  THEN DELETE
WHEN MATCHED AND s.pos > t.pos THEN UPDATE
  SET name = s.name, city = s.city, pos = s.pos
WHEN NOT MATCHED AND s.op <> 'd' THEN INSERT
  (id, name, city, pos) VALUES (s.id, s.name, s.city, s.pos);`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const live = s <= 4;
  const ev = EVENTS[Math.min(s, 4)]!;
  const target: Record<number, number> = { 1: 2, 2: 0, 3: 1, 4: 0 };
  const fields: [string, string][] = [
    ['op', ev.op],
    ['before', ev.before],
    ['after', ev.after],
    ['pos', ev.pos],
  ];

  return (
    <>
      <SceneTitle sub="each event says what changed, how it looked before and after, and when">Applying CDC events</SceneTitle>

      {/* the source change log */}
      <Cells values={QUEUE[Math.min(s, 4)]!} keys={QUEUE[Math.min(s, 4)]!} x={40} y={225} cell={96} indices={false} label="source change log" show={live} />

      {/* the current event */}
      <Box x={CX} y={CY} w={440} h={270} tone={ev.tone} fill="soft" show={live} tag={ev.name}>
        {fields.map(([k, v], i) => (
          <g key={k}>
            <Label x={-195} y={-90 + i * 60} size="sm" mono tone="muted" anchor="start">
              {k}
            </Label>
            <Label x={-75} y={-90 + i * 60} size="sm" mono={s > 0} tone={s > 0 && ((k === 'before' && s === 3) || (k === 'after' && (s === 1 || s === 2))) ? ev.tone : 'ink'} anchor="start">
              {v}
            </Label>
          </g>
        ))}
      </Box>

      {/* the target table */}
      <Table x={TX} y={TY} columns={['id', 'name', 'city', 'pos']} colW={[70, 120, 150, 100]} rowH={RH} rows={TABLES[Math.min(s, 4)]!} rowKeys={TABLES[Math.min(s, 4)]!.map((r) => r[0])} highlightCols={s === 4 ? { 3: 'accent' } : {}} label="target: customers" show={live} delay={s >= 1 && s <= 3 ? 1.1 : 0} />

      {s >= 1 && s <= 4 && <Travel key={`ev-${s}`} path={[[CX + 220, CY], [TX - 40, CY], [TX - 40, rowMid(target[s]!)], [TX + 10, rowMid(target[s]!)]]} label={ev.pos} tone="warning" duration={1.1} delay={0.2} until={s === 4 ? 0.8 : 1} absorb={s !== 4} />}
      <Highlight x={TX + TW / 2} y={rowMid(target[s] ?? 0)} w={TW + 12} h={RH} tone={ev.tone} show={s >= 1 && s <= 2} delay={1.3} />
      <Label x={TX + TW / 2} y={rowMid(1) + 80} size="sm" tone="danger" show={s === 3} delay={1.4}>
        row 2 deleted by the key in before
      </Label>
      <Label x={TX + TW / 2} y={rowMid(2) + 30} size="sm" tone="danger" wrap={440} show={s === 4} delay={1.4}>
        39 is older than the stored 41: skip it
      </Label>
      <Label x={TX + TW / 2} y={rowMid(2) + 80} size="sm" tone="muted" wrap={440} show={s === 4} delay={2}>
        Asha stays in Mumbai
      </Label>

      {/* batch form */}
      <CodeBlock x={40} y={170} w={920} size="xs" lineH={34} lang="sql" code={MERGE} highlight={c.pick({ 5: [4, 5, 6, 7, 8, 9] })} show={s === 5} title="batch apply: one MERGE" />
      <Label x={500} y={620} size="sm" tone="muted" wrap={880} show={s === 5} delay={0.6}>
        First keep only the newest event per id, then let one statement delete, update or insert.
      </Label>

      {/* the rule */}
      <Table
        x={70}
        y={200}
        columns={['op', 'before', 'after', 'apply']}
        colW={[90, 150, 150, 470]}
        rowH={62}
        rows={[
          ['c', 'empty', 'new row', 'upsert the after row'],
          ['u', 'old row', 'new row', 'upsert after, if pos is newer'],
          ['d', 'old row', 'empty', 'delete by the before key'],
        ]}
        highlightRows={{ 0: 'success', 1: 'info', 2: 'danger' }}
        highlightCols={{ 3: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="accent" wrap={860} show={s === 6} delay={0.6}>
        Store the last applied position per row, so a repeat or a late old event changes nothing.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Apply each event',
  steps: [
    { caption: '**Change data capture (CDC)** turns every change in a source table into an **event**, in order. Each event has four parts: the operation (`c` insert, `u` update, `d` delete), the row **before**, the row **after**, and its **position** in the change log.', duration: 11000 },
    { caption: 'Event 40 is an **insert**: `before` is empty and `after` holds the new row. The loader **upserts** the after row by its key: id 3 is new, so the row is inserted.', duration: 9500 },
    { caption: 'Event 41 is an **update**. It carries both images, so you can see that only the city changed. The loader upserts the after row: id 1 exists, so it is updated and its stored position becomes 41.', duration: 10000 },
    {
      caption: 'Event 42 is a **delete**: `before` holds Ben\'s old row and `after` is empty. The loader deletes the row whose key is in `before`. Deletes arrive as events of their own, so nothing disappears silently.',
      duration: 10500,
      checkpoint: {
        prompt: 'The delete event for id 2 has an empty `after`. What should the loader do with the target table?',
        options: ['Nothing: there is no after row to write', 'Delete the row whose key is in before (id 2)', 'Insert a row of empty values for id 2'],
        answer: 1,
        explanation: 'The before image names the row that was removed; the loader removes (or marks) the matching target row.',
      },
    },
    { caption: 'Pipelines retry, so an old event can arrive late. Event 39 would set Asha to Goa, but the row already holds position 41. Because 39 is not newer, the loader **skips** it. This makes applying **idempotent**: repeats change nothing.', duration: 11500 },
    { caption: 'In a batch load, keep only the newest event per id, then run one `MERGE`: delete when the op is `d`, update when matched and newer, insert when not matched.', duration: 10000 },
    { caption: 'Interview answer: a CDC event carries the op, the before and after rows, and a log position. Inserts and updates upsert the after row by key, deletes remove the row by the before key, and comparing positions skips old or replayed events.', duration: 11000 },
  ],
  Scene,
});

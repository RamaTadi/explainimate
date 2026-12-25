'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer ink · v1 records and the old reader info · v2 records and the new reader accent
 *   records in flight warning · works success · breaks danger
 */

type Rec = { key: string; label: string; v: 1 | 2 };
const RECS: Rec[] = [
  { key: 'r101', label: '101 · 30.0', v: 1 },
  { key: 'r103', label: '103 · 8.0', v: 1 },
  { key: 'r102', label: '102 · 12.5 · SPRING10', v: 2 },
  { key: 'r104', label: '104 · 45.0 · null', v: 2 },
];
const recY = (i: number) => 262 + i * 90;
const OLD_Y = 270;
const NEW_Y = 540;
const READER_X = 790;

type Outcome = { reader: 'old' | 'new'; from: number; text: string; tone: Tone } | null;
const OUTCOME: Record<number, Outcome> = {
  0: { reader: 'old', from: 0, text: "{order_id: 101, amount: 30.0}", tone: 'success' },
  2: { reader: 'old', from: 2, text: "{order_id: 102, amount: 12.5}", tone: 'success' },
  3: { reader: 'new', from: 0, text: "{…101, amount: 30.0, coupon: null}", tone: 'success' },
  4: { reader: 'new', from: 0, text: 'error: no default value for coupon', tone: 'danger' },
  5: { reader: 'new', from: 0, text: 'error: no value for field total', tone: 'danger' },
};
const NEW_SCHEMA: Record<number, string> = {
  3: 'coupon added, default null',
  4: 'coupon added, no default',
  5: 'amount renamed to total',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 5;
  const recs = s === 0 ? RECS.filter((r) => r.v === 1) : RECS;
  const out = OUTCOME[s] ?? null;
  const readerY = out?.reader === 'new' ? NEW_Y : OLD_Y;
  const newSchema = NEW_SCHEMA[s];

  return (
    <>
      <SceneTitle sub="old data, old readers, new readers: who still works?">Schema evolution</SceneTitle>

      <NetNode kind="server" x={100} y={390} size={96} label="producer" sub={s >= 1 ? 'schema v2' : 'schema v1'} tone={s >= 1 ? 'accent' : 'ink'} show={scene} />
      <Swimlane x={200} y={150} w={400} h={520} title="records in the stream" tone="ink" show={scene} />
      {recs.map((r, i) => {
        const isSource = out && out.from === i;
        return (
          <Box
            key={r.key}
            x={400}
            y={recY(i)}
            w={360}
            h={56}
            mono
            labelSize="sm"
            label={r.label}
            tag={`v${r.v}`}
            tone={r.v === 1 ? 'info' : 'accent'}
            fill="soft"
            glow={!!isSource}
            glowTone={r.v === 1 ? 'info' : 'accent'}
            show={scene}
            delay={s === 1 && r.v === 2 ? 0.4 + (i - 2) * 0.3 : 0}
            from="left"
          />
        );
      })}
      <Label x={400} y={625} size="sm" tone="accent" wrap={360} show={s === 1} delay={1}>
        v2 adds coupon, default null
      </Label>

      {/* the two readers */}
      <Box x={READER_X} y={OLD_Y} w={330} h={150} tone="info" fill="soft" show={scene}>
        <Label y={-45} size="sm" weight={650} tone="info">old reader</Label>
        <Label y={-5} size="sm" mono>order_id, amount</Label>
      </Box>
      <Box x={READER_X} y={NEW_Y} w={330} h={150} tone={out?.tone === 'danger' ? 'danger' : 'accent'} fill="soft" show={s >= 3 && scene}>
        <Label y={-45} size="sm" weight={650} tone={out?.tone === 'danger' ? 'danger' : 'accent'}>new reader</Label>
        <Label y={-5} size="xs" mono>{newSchema ?? ''}</Label>
      </Box>

      {out && (
        <>
          <Travel key={`t${s}`} path={[[580, recY(out.from)], [READER_X - 165, recY(out.from)], [READER_X - 165, readerY]]} label={RECS[out.from]!.key.slice(1)} tone="warning" duration={1.2} absorb />
          <Label key={`o${s}`} x={READER_X} y={readerY + 45} size="xs" mono weight={650} tone={out.tone} wrap={320} delay={1.3}>
            {out.text}
          </Label>
        </>
      )}
      <Label x={READER_X} y={OLD_Y + 110} size="sm" tone="success" show={s === 2} delay={1.6}>
        forward compatible
      </Label>
      <Label x={READER_X} y={NEW_Y + 110} size="sm" tone="success" show={s === 3} delay={1.6}>
        backward compatible
      </Label>

      {/* step 6-7: the rules */}
      <Table
        x={60}
        y={170}
        columns={['change', 'safe?']}
        colW={[560, 320]}
        rowH={58}
        rows={[
          ['add a field with a default', 'yes, both ways'],
          ['remove a field that has a default', 'yes, both ways'],
          ['add a field without a default', 'breaks new readers'],
          ['rename a field', 'breaks'],
          ['change a type (string → int)', 'breaks'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'danger', 3: 'danger', 4: 'danger' }}
        show={s >= 6}
      />
      <Label x={60} y={555} anchor="start" size="sm" tone="ink" show={s >= 6} delay={0.4}>
        backward compatible: new readers read old data
      </Label>
      <Label x={60} y={600} anchor="start" size="sm" tone="ink" show={s >= 6} delay={0.5}>
        forward compatible: old readers read new data
      </Label>
      <Label x={60} y={660} anchor="start" size="sm" tone="muted" show={s >= 7} delay={0.2}>
        habit: add optional fields with defaults; never rename; check before deploying
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A field is added mid-stream',
  steps: [
    { caption: 'A producer writes order records with schema v1: `order_id`, `amount`. A reader built for v1 reads them fine. **Schema evolution** is changing that schema later without breaking anyone.', duration: 9500 },
    { caption: 'Mid-stream, the producer switches to v2: it adds a `coupon` field, with a **default** of null. Now the stream holds old v1 records and new v2 records side by side.', duration: 9000 },
    { caption: 'Avro matches fields **by name**. The old reader decodes a v2 record, finds `coupon` is not in its schema, and simply ignores it. Old readers can read new data: **forward compatible**.', duration: 10000 },
    {
      caption: 'A new reader, built for v2, meets an old v1 record with no `coupon`. It fills in the default, null. New readers can read old data: **backward compatible**.',
      duration: 9500,
      checkpoint: {
        prompt: 'The new reader expects `coupon`, but old record 101 has none. What happens?',
        options: ['Reading fails: the field is missing', 'The reader fills in the default, null', 'The record is skipped'],
        answer: 1,
        explanation: 'A field only the reader has is filled from its default. That is why new fields should always come with one.',
      },
    },
    { caption: 'Now a careless change: `coupon` added **without a default**. The new reader meets record 101, has nothing to fill in, and fails. New readers can no longer read old data.', duration: 9500 },
    { caption: 'Another trap: renaming `amount` to `total`. Matching is by name, so this looks like one field removed and another added. Old records have no `total`, and reading fails again.', duration: 9500 },
    { caption: 'The rules: adding or removing a field **with a default** is safe both ways. Adding without a default, renaming, or changing a type breaks readers.', duration: 8500 },
    { caption: 'The interview answer: schema evolution changes a schema without breaking data or readers. Avro ignores unknown fields and fills missing ones from defaults, so defaulted adds are backward and forward compatible; renames and type changes break.', duration: 11000 },
  ],
  Scene,
});

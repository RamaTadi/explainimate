'use client';
import { Label, Meter, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (one per format):
 *   CSV muted · JSON info · Avro success · Parquet accent
 *   use cases in flight warning · a weakness danger
 */

type Format = {
  name: string;
  tone: Tone;
  sample: string;
  mb: number;
  scan: number;
  scanLabel: string;
  schema: string;
  append: string;
  use: string;
};
// Sizes measured once: 500,000 orders × 4 columns, pandas + pyarrow + fastavro
// (Avro deflate-compressed, Parquet snappy-compressed). Scan bars are relative work, illustrative.
const FORMATS: Format[] = [
  { name: 'CSV', tone: 'muted', sample: '101,PT,30.0,paid', mb: 10.5, scan: 0.55, scanLabel: 'parse all', schema: 'none', append: 'yes', use: 'exports, spreadsheets' },
  { name: 'JSON', tone: 'info', sample: '{"order_id": 101, "country": …}', mb: 33.0, scan: 1, scanLabel: 'parse all', schema: 'loose', append: 'yes', use: 'APIs, nested data' },
  { name: 'Avro', tone: 'success', sample: 'header: schema · binary rows', mb: 3.4, scan: 0.45, scanLabel: 'decode all', schema: 'header', append: 'yes', use: 'streams, messages' },
  { name: 'Parquet', tone: 'accent', sample: 'row groups · column chunks · footer', mb: 3.5, scan: 0.08, scanLabel: '1 column', schema: 'footer', append: 'buffers', use: 'analytics' },
];
const rowY = (i: number) => 240 + i * 112;
const COL = { size: 225, scan: 470, schema: 750, append: 890 };
const STREAM = 2;
const ANALYTICS = 3;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const active = (i: number) => (s === 4 ? i === STREAM : s === 5 ? i === ANALYTICS : s >= 6 ? true : false);

  return (
    <>
      <SceneTitle sub="500,000 orders written four ways">Choosing a file format</SceneTitle>

      {/* column headings (above the lanes, never across them) */}
      <Label x={COL.size} y={168} anchor="start" size="sm" weight={650} tone={s === 1 ? 'ink' : 'faint'} show={s >= 1 && s <= 5}>file size</Label>
      <Label x={COL.scan} y={168} anchor="start" size="sm" weight={650} tone={s === 2 ? 'ink' : 'faint'} show={s >= 2 && s <= 5}>read 1 column</Label>
      <Label x={COL.schema} y={168} anchor="middle" size="sm" weight={650} tone={s === 3 ? 'ink' : 'faint'} show={s >= 3 && s <= 5}>schema</Label>
      <Label x={COL.append} y={168} anchor="middle" size="sm" weight={650} tone={s === 3 ? 'ink' : 'faint'} show={s >= 3 && s <= 5}>append 1</Label>

      {FORMATS.map((f, i) => {
        const y = rowY(i);
        const dim = (s === 4 || s === 5) && !active(i);
        return (
          <g key={f.name}>
            <Swimlane x={40} y={y - 48} w={920} h={96} tone={f.tone} active={active(i)} dim={dim} delay={i * 0.12} />
            <Label x={62} y={y} anchor="start" size="md" weight={650} tone={f.tone === 'muted' ? 'ink' : f.tone} opacity={dim ? 0.35 : 1}>
              {f.name}
            </Label>
            <Label x={COL.size} y={y} anchor="start" size="sm" mono tone="muted" show={s === 0} delay={0.3 + i * 0.15}>
              {f.sample}
            </Label>
            <Meter x={COL.size} y={y + 4} w={200} h={18} value={f.mb / 33} tone={f.tone} valueLabel={`${f.mb} MB`} duration={0.6 + (f.mb / 33) * 1.2} delay={i * 0.15} show={s >= 1 && s <= 5} dim={dim} />
            <Meter x={COL.scan} y={y + 4} w={200} h={18} value={f.scan} tone={f.scan > 0.3 ? 'danger' : f.tone} valueLabel={f.scanLabel} duration={0.4 + f.scan * 1.8} delay={i * 0.15} show={s >= 2 && s <= 5} dim={dim} />
            <g opacity={dim ? 0.35 : 1}>
            <Label x={COL.schema} y={y + 2} size="sm" mono weight={650} tone={f.schema === 'none' || f.schema === 'loose' ? 'danger' : 'success'} show={s >= 3 && s <= 5} delay={i * 0.15}>
              {f.schema}
            </Label>
            <Label x={COL.append} y={y + 2} size="sm" mono weight={650} tone={f.append === 'yes' ? 'success' : 'danger'} show={s >= 3 && s <= 5} delay={0.3 + i * 0.15}>
              {f.append}
            </Label>
            </g>
            <Label x={500} y={y} anchor="middle" size="md" weight={600} tone={f.tone === 'muted' ? 'ink' : f.tone} show={s >= 6} delay={0.2 + i * 0.2}>
              {f.use}
            </Label>
          </g>
        );
      })}
      <Label x={500} y={712} size="xs" tone="faint" show={s >= 1 && s <= 3}>
        sizes measured on one example table (Avro and Parquet compressed); scan bars are illustrative
      </Label>

      {/* use cases travel to the format that fits */}
      <Travel key="stream" path={[[960, 150], [700, 150], [700, rowY(STREAM)]]} label="events, one at a time" tone="warning" duration={1.6} absorb show={s === 4} />
      <Travel key="olap" path={[[960, 150], [700, 150], [700, rowY(ANALYTICS)]]} label="SUM by month, 2 columns" tone="warning" duration={1.6} absorb show={s === 5} />
      <Label x={60} y={712} anchor="start" size="sm" tone="success" weight={650} show={s === 4} delay={1.6}>
        Avro: appends each record, schema can evolve
      </Label>
      <Label x={60} y={712} anchor="start" size="sm" tone="accent" weight={650} show={s === 5} delay={1.6}>
        Parquet: reads 2 columns, compressed, skips row groups
      </Label>
      <Label x={500} y={712} size="sm" tone="muted" wrap={880} show={s >= 6} delay={1}>
        land events as Avro → store as Parquet → export CSV to a partner
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One table, four formats',
  steps: [
    { caption: 'The same 500,000 orders, written four ways: **CSV** and **JSON** are text; **Avro** and **Parquet** are binary. Avro stores rows; Parquet stores columns.', duration: 8500 },
    { caption: '**Size.** JSON repeats every key in every record, so it is the biggest by far. CSV is plain text. Compressed binary Avro and Parquet are about a third of CSV here.', duration: 9500 },
    { caption: '**Reading one column**, say for `SUM(amount)`. CSV and JSON must parse all their text; Avro must decode every whole record. Parquet reads just the one column chunk.', duration: 9500 },
    { caption: '**Schema and writes.** CSV has no schema and JSON enforces none; Avro keeps its schema in the header, Parquet in the footer. The row formats append a record at a time; Parquet must buffer a row group.', duration: 11000 },
    {
      caption: 'A stream of events arrives one at a time and its schema will change. **Avro** fits: it appends each record as it comes, carries its schema, and has clear rules for evolving it.',
      duration: 10000,
      checkpoint: {
        prompt: 'Events arrive one at a time from a message queue, and the schema will grow. Which format fits best?',
        options: ['CSV', 'JSON', 'Avro', 'Parquet'],
        answer: 2,
        explanation: 'Avro appends records one by one, is compact, and carries a schema with safe evolution rules. Parquet would have to buffer whole row groups.',
      },
    },
    { caption: 'Analysts sum two columns over years of orders. **Parquet** fits: it reads only those columns, compressed, and skips row groups using min/max statistics.', duration: 9000 },
    { caption: 'So each has a home: CSV for exports and spreadsheets, JSON for APIs and nested data, Avro for streams and messages, Parquet for analytics. Real pipelines use several in sequence.', duration: 10000 },
    { caption: 'The interview answer: pick by access pattern. CSV and JSON are readable text for exchanges and APIs; Avro is compact rows with an evolvable schema for streaming writes; Parquet is compressed columns for analytic reads.', duration: 10500 },
  ],
  Scene,
});

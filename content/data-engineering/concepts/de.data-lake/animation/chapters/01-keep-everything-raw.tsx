'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   incoming files ink (warning while in flight) · lake info · reading / schema applied accent
 *   benefits success · swamp (lost, untrusted files) danger
 */

const FILES = [
  { f: 'orders.csv', dir: 'raw/orders/' },
  { f: 'clicks.json', dir: 'raw/clicks/' },
  { f: 'app.log', dir: 'raw/logs/' },
  { f: 'photo.png', dir: 'raw/images/' },
  { f: 'chat.txt', dir: 'raw/chats/' },
  { f: 'clicks.parquet', dir: 'clean/clicks/' },
];
const fileY = (i: number) => 200 + i * 78;
const LAKE = { x: 340, y: 150, w: 630, h: 340 };
const gx = (i: number) => 450 + (i % 3) * 200;
const gy = (i: number) => 280 + Math.floor(i / 3) * 110;
const SWAMP = ['cust_final.csv', 'cust_new/', 'cust_backup.csv', 'tmp_jan/', 'test2/', 'export(1).csv'];

const CODE = `import pandas as pd
clicks = pd.read_parquet("lake/clean/clicks/")
print(clicks.groupby("page").size())`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const swamp = s === 4;
  const folders = s >= 1 && !swamp;

  return (
    <>
      <SceneTitle sub="cheap storage for raw files of any shape">Data lake</SceneTitle>

      {/* incoming files */}
      {FILES.map((x, i) => (
        <Box key={x.f} x={160} y={fileY(i)} w={220} h={54} label={x.f} mono labelSize="sm" tone="ink" fill="surface" show={s <= 1} delay={s === 0 ? i * 0.12 : 0} opacity={s === 1 ? 0.4 : 1} />
      ))}
      <Box x={655} y={420} w={560} h={170} tone="muted" fill="soft" dashed show={s === 0} delay={0.9}>
        <Label y={-40} size="sm" weight={650}>a warehouse table needs a schema first</Label>
        <Label y={8} size="sm" tone="muted">text and images don&apos;t fit rows</Label>
        <Label y={46} size="sm" tone="muted">and some data has no known use yet</Label>
      </Box>

      {/* the lake */}
      <Swimlane {...LAKE} title={swamp ? 'data swamp' : 'data lake'} sub={swamp ? 'no owners, no descriptions' : 'files kept as they arrived'} tone={swamp ? 'danger' : 'info'} active={s === 1 || swamp} show={s >= 1} focusDelay={swamp ? 0.3 : 0} />
      {FILES.map((x, i) => (
        <Box key={`d-${x.dir}`} x={gx(i)} y={gy(i)} w={185} h={80} label={x.dir} sub={x.f} mono labelSize="xs" tone={s === 2 && i === 5 ? 'accent' : 'info'} fill="surface" show={folders} delay={s === 1 ? 1.1 + i * 0.15 : 0} glow={s === 2 && i === 5} opacity={s === 2 && i !== 5 ? 0.35 : 1} />
      ))}
      {s === 1 && FILES.map((x, i) => <Travel key={`t-${x.f}`} path={[[275, fileY(i)], [gx(i) - 95, gy(i)]]} label={x.f.split('.')[1]} delay={0.2 + i * 0.15} duration={1} absorb />)}

      {/* step 2: schema applied while reading */}
      <CodeBlock x={40} y={530} w={920} code={CODE} highlight={[2]} show={s === 2} delay={0.2} />
      <Label x={500} y={720} size="sm" tone="accent" show={s === 2} delay={0.8}>
        the shape is applied now, while reading: schema-on-read
      </Label>

      {/* step 3: why keep one */}
      {['cheap storage', 'any format', 'reprocess raw later'].map((b, i) => (
        <Box key={b} x={200 + i * 300} y={600} w={260} h={80} label={b} labelSize="sm" tone="success" fill="soft" show={s === 3} delay={0.2 + i * 0.25} />
      ))}

      {/* step 4: the swamp */}
      {SWAMP.map((f, i) => (
        <Box key={`sw-${f}`} x={gx(i)} y={gy(i)} w={190} h={64} label={f} mono labelSize="xs" tone="danger" fill="surface" show={swamp} delay={0.3 + i * 0.12} opacity={i < 3 ? 1 : 0.5} />
      ))}
      <Label x={500} y={560} size="sm" tone="danger" wrap={820} show={swamp} delay={1.2}>
        three &quot;customers&quot; files, no owner, no description: which one is right?
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={swamp} delay={1.6}>
        nobody can tell, so nobody trusts any of it
      </Label>

      {/* step 5: catalog */}
      <Table
        x={60}
        y={550}
        label="catalog"
        columns={['dataset', 'owner', 'description']}
        colW={[260, 170, 450]}
        rowH={46}
        rows={[
          ['clean/clicks', 'web team', 'one row per click, deduplicated'],
          ['raw/orders', 'shop team', 'nightly CSV export, untouched'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success' }}
        show={s === 5}
        delay={0.4}
      />
    </>
  );
}

export default defineChapter({
  title: 'Keep everything, raw',
  steps: [
    { caption: 'Data arrives in every shape: CSV exports, JSON click events, logs, images, chat text, Parquet. A warehouse table needs a designed schema first, and text or images don\'t fit rows at all.', duration: 10000 },
    { caption: 'A **data lake** is cheap storage that keeps all of it as **files, exactly as they arrived**, in plain folders such as `raw/orders/` and `clean/clicks/`. Nothing is cleaned or modelled on the way in.', duration: 10000 },
    { caption: 'To use the data, a program or query engine reads the files and applies the shape **at that moment**: schema-on-read. Parquet files carry their own column names and types, so cleaned data is usually kept as Parquet.', duration: 11000 },
    { caption: 'Why keep one: storage is **cheap**, any format fits, and the **raw copy** stays, so when cleaning logic changes or a new question appears you can reprocess the original data.', duration: 10000 },
    {
      caption: 'Two years later, with no rules: thousands of folders, no owners, no descriptions, three different "customers" files. Nobody can tell which is right, so nobody trusts any of it. This is a **data swamp**.',
      duration: 11000,
      checkpoint: {
        prompt: 'Two years on, nobody documented anything. An analyst finds `cust_final.csv`, `cust_new/` and `cust_backup.csv`. Which one is correct?',
        options: ['The one with "final" in the name', 'There is no way to tell'],
        answer: 1,
        explanation: 'Without an owner, a description or a known schema, the names prove nothing. The lake has become a swamp.',
      },
    },
    { caption: 'The fix is discipline: register each dataset in a **catalog** with an owner, a description and a schema, keep `raw/` and `clean/` zones apart, and delete what nobody uses. Interview answer: a lake stores raw data of any format cheaply and applies the schema when read.', duration: 12000 },
  ],
  Scene,
});

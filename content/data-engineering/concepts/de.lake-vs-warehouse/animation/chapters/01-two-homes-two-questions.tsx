'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   incoming data ink (warning while in flight) · lake info · warehouse accent
 *   questions ink · a good answer success · data that was left out danger
 */

const INCOMING = [
  { id: 'orders', label: 'orders.json' },
  { id: 'chats', label: 'chats.txt' },
  { id: 'photos', label: 'photos.png' },
];
const inY = (i: number) => 300 + i * 150;
const LAKE = { x: 330, y: 140, w: 640, h: 270 };
const WH = { x: 330, y: 440, w: 640, h: 270 };
const lakeX = (i: number) => 480 + i * 170;
const LAKE_Y = 300;
const MODEL: Point = [470, 590];
const T_Y = 590;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 4;
  const incoming = s <= 2;

  return (
    <>
      <SceneTitle sub="the same incoming data, kept in two different states">Data lake vs data warehouse</SceneTitle>

      {/* incoming data */}
      {INCOMING.map((d, i) => (
        <Box key={d.id} x={160} y={inY(i)} w={220} h={60} label={d.label} mono labelSize="sm" tone="ink" fill="surface" show={incoming} delay={s === 0 ? i * 0.2 : 0} opacity={s >= 1 ? 0.45 : 1} />
      ))}
      <Label x={160} y={190} size="sm" tone="muted" show={incoming}>
        arriving data
      </Label>

      {/* the two homes */}
      <Swimlane {...LAKE} title="data lake" sub="raw files, any format" tone="info" active={s === 1 || s === 4} dim={s === 2 || s === 3} show={lanes} />
      <Swimlane {...WH} title="data warehouse" sub="cleaned, modelled tables" tone="accent" active={s === 2 || s === 3} dim={s === 1 || s === 4} show={lanes && s >= 2} />

      {/* lake takes everything as-is */}
      {INCOMING.map((d, i) => (
        <Box key={`l-${d.id}`} x={lakeX(i)} y={LAKE_Y} w={150} h={62} label={d.label} mono labelSize="xs" tone={s === 4 && i === 1 ? 'success' : 'info'} fill="surface" show={lanes} delay={s === 1 ? 1.1 + i * 0.2 : 0} glow={s === 4 && i === 1} glowTone="success" />
      ))}
      {s === 1 && INCOMING.map((d, i) => <Travel key={`tl-${d.id}`} path={[[270, inY(i)], [300, inY(i)], [300, LAKE_Y], [lakeX(i) - 75, LAKE_Y]]} label={d.id} delay={0.2 + i * 0.2} duration={1.2} absorb />)}

      {/* warehouse takes what fits tables */}
      <Box x={MODEL[0]} y={MODEL[1]} w={150} h={84} label="clean" sub="+ model" tone="accent" fill="soft" show={lanes && s >= 2} delay={0.2} />
      {s === 2 && <Travel key="tw" path={[[270, inY(0)], [300, inY(0)], [300, MODEL[1]], [MODEL[0] - 75, MODEL[1]]]} label="orders" delay={0.3} duration={1.2} absorb />}
      {['orders', 'customers'].map((t, i) => (
        <Box key={t} x={680 + i * 170} y={T_Y} w={150} h={62} label={t} mono labelSize="sm" tone="accent" fill="surface" show={lanes && s >= 2} delay={s === 2 ? 1.6 + i * 0.2 : 0} glow={s === 3} />
      ))}
      <Label x={700} y={668} size="sm" tone="danger" show={s === 2} delay={2.2}>
        chats and photos: don&apos;t fit rows, left out
      </Label>

      {/* question A: dashboard */}
      <Box x={160} y={590} w={260} h={110} label="revenue per city?" sub="daily finance dashboard" labelSize="sm" tone="ink" fill="soft" show={s === 3} />
      {s === 3 && <Travel key="qa" path={[[290, 590], [MODEL[0] - 75, 590]]} label="SQL" tone="warning" delay={0.5} duration={0.8} absorb />}
      <Label x={700} y={668} size="sm" tone="success" show={s === 3} delay={1.4}>
        fast, trusted answer from clean tables
      </Label>

      {/* question B: model on chats */}
      <Box x={160} y={300} w={260} h={110} label="spot complaints?" sub="train a model on chats" labelSize="sm" tone="ink" fill="soft" show={s === 4} />
      {s === 4 && <Travel key="qb" path={[[290, 260], [lakeX(1), 230], [lakeX(1), LAKE_Y - 31]]} label="read raw text" tone="warning" delay={0.4} duration={1.2} absorb />}
      <Label x={650} y={375} size="sm" tone="success" show={s === 4} delay={1.6}>
        only the lake kept the raw chats
      </Label>

      {/* comparison */}
      <Table
        x={60}
        y={160}
        columns={['', 'data lake', 'data warehouse']}
        colW={[170, 360, 360]}
        rowH={56}
        rows={[
          ['holds', 'raw files, any format', 'cleaned tables'],
          ['schema', 'applied when read', 'enforced when written'],
          ['best for', 'exploration, models', 'reports, dashboards'],
          ['cost', 'cheap storage', 'more, but fast queries'],
          ['risk', 'turns into a swamp', 'slow to add new data'],
        ]}
        highlightRows={s === 5 ? { 2: 'accent' } : {}}
        show={s >= 5}
      />
      <Box x={500} y={610} w={860} h={110} tone="info" fill="soft" show={s === 6} delay={0.3} glow glowTone="info">
        <Label size="sm" wrap={780}>usually both: raw data lands in the lake, and the cleaned, structured part is loaded into the warehouse</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Two homes, two questions',
  steps: [
    { caption: 'Three kinds of data arrive: order events as JSON, customer-support chats as text, and product photos. Where should they live for analysis?', duration: 8000 },
    { caption: 'The **data lake** takes all three exactly as they are, as cheap files. Nothing is checked on the way in: the schema is applied later, when someone reads them.', duration: 9000 },
    { caption: 'The **data warehouse** takes only what fits tables. Orders are cleaned and modelled into `orders` and `customers`, checked on the way in. Chats and photos don\'t fit rows, so they are left out.', duration: 10000 },
    { caption: 'Question one: "revenue per city?" for a daily finance dashboard. It needs clean, agreed numbers, fast. The **warehouse** answers with one SQL query over trusted tables.', duration: 9500 },
    {
      caption: 'Question two: "train a model to spot complaints in support chats". The warehouse never stored the chats. The **lake** kept the raw text, so the data scientist reads it from there.',
      duration: 10000,
      checkpoint: {
        prompt: 'A data scientist wants to train a model on raw support-chat text. Which home has the data?',
        options: ['The warehouse', 'The lake'],
        answer: 1,
        explanation: 'Raw text never fit the warehouse tables, so it was left out there. The lake kept every file as it arrived.',
      },
    },
    { caption: 'The trade-off: the lake is cheap, flexible and keeps everything raw, but quality varies. The warehouse is cleaned and fast to query, but costs more and new data must be modelled first.', duration: 10000 },
    { caption: 'In practice companies use **both**: raw data lands in the lake, and the cleaned, structured part is loaded into the warehouse. Interview answer: lake for raw data and exploration, warehouse for trusted reporting.', duration: 10500 },
  ],
  Scene,
});

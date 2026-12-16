'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   lifecycle slots (the jobs) accent · tools still in the tray ink · a tool once placed success
 *   the orchestrator and its "run now" signals info
 */

const SLOTS = [
  { id: 'ingest', x: 160 },
  { id: 'store', x: 385 },
  { id: 'transform', x: 610 },
  { id: 'serve', x: 835 },
];
const SLOT_Y = 330;
const SLOT_H = 330;
const SLOT_W = 205;

type Tool = { id: string; label: string; tray: number; slot: number; at: number; row: number; does: string };
const TOOLS: Tool[] = [
  { id: 'kafka', label: 'Kafka', tray: 0, slot: 0, at: 1, row: 0, does: 'event log' },
  { id: 'python', label: 'Python', tray: 1, slot: 0, at: 1, row: 1, does: 'API + file scripts' },
  { id: 'wh', label: 'warehouse', tray: 2, slot: 1, at: 2, row: 0, does: 'tables + fast SQL' },
  { id: 'lake', label: 'data lake', tray: 3, slot: 1, at: 2, row: 1, does: 'cheap raw files' },
  { id: 'sql', label: 'SQL', tray: 4, slot: 2, at: 3, row: 0, does: 'filter, join, sum' },
  { id: 'spark', label: 'Spark', tray: 5, slot: 2, at: 3, row: 1, does: 'many machines' },
];
const trayX = (i: number) => 105 + i * 132;
const TRAY_Y = 190;
const AIRFLOW_TRAY: [number, number] = [trayX(6), TRAY_Y];
const BAND_Y = 295;
const rowY = (r: number) => SLOT_Y + 130 + r * 110;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const placedAirflow = s >= 5;

  return (
    <>
      <SceneTitle sub="each tool does one job in the lifecycle">The data engineer's toolbox</SceneTitle>

      {/* the four jobs as slots */}
      {SLOTS.map((sl, i) => (
        <Swimlane key={sl.id} x={sl.x - SLOT_W / 2} y={SLOT_Y} w={SLOT_W} h={SLOT_H} title={sl.id} tone="accent" active={s === i + 1} dim={s >= 1 && s <= 4 && s !== i + 1} delay={s === 0 ? 0.3 + i * 0.12 : 0} />
      ))}

      {/* tools: in the tray, then dropped into their slot */}
      {TOOLS.map((t, i) => {
        const placed = s >= t.at;
        const x = placed ? SLOTS[t.slot]!.x : trayX(t.tray);
        const y = placed ? rowY(t.row) : TRAY_Y;
        const tone: Tone = placed ? 'success' : 'ink';
        return <Box key={t.id} x={x} y={y} w={placed ? 170 : 122} h={50} label={t.label} labelSize={placed ? 'sm' : 'xs'} tone={tone} fill={placed ? 'soft' : 'surface'} glow={s === t.at} glowTone="success" delay={s === 0 ? i * 0.08 : s === t.at ? 0.3 + t.row * 0.3 : 0} />;
      })}
      {TOOLS.map((t) => (
        <Label key={`d-${t.id}`} x={SLOTS[t.slot]!.x} y={rowY(t.row) + 42} size="xs" tone="muted" show={s >= t.at && s <= 6} delay={s === t.at ? 1 + t.row * 0.3 : 0}>
          {t.does}
        </Label>
      ))}

      {/* step 4: SQL is needed again at serving */}
      <Box x={SLOTS[3]!.x} y={rowY(0)} w={170} h={50} label="SQL" labelSize="sm" tone="success" fill="soft" glow={s === 4} glowTone="success" show={s >= 4} delay={s === 4 ? 1 : 0} />
      <Label x={SLOTS[3]!.x} y={rowY(0) + 42} size="xs" tone="muted" show={s >= 4 && s <= 6} delay={s === 4 ? 1.4 : 0}>dashboards query it</Label>
      <Travel path={[[SLOTS[2]!.x + 60, rowY(0)], [SLOTS[3]!.x - 60, rowY(0)]]} label="SQL" size="xs" tone="success" absorb show={s === 4} delay={0.2} duration={0.8} />

      {/* Airflow: waits in the tray, then takes the band above every slot */}
      <Box
        key="airflow"
        x={placedAirflow ? 497 : AIRFLOW_TRAY[0]}
        y={placedAirflow ? BAND_Y - 40 : AIRFLOW_TRAY[1]}
        w={placedAirflow ? 880 : 122}
        h={placedAirflow ? 46 : 50}
        label={placedAirflow ? 'Airflow: runs every step on schedule, in order, retries failures' : 'Airflow'}
        labelSize={placedAirflow ? 'sm' : 'xs'}
        tone={placedAirflow ? 'info' : 'ink'}
        fill={placedAirflow ? 'soft' : 'surface'}
        glow={s === 5 || (s === 4 && !placedAirflow)}
        glowTone="info"
        delay={s === 0 ? 0.5 : s === 5 ? 0.2 : 0}
      />
      <Label x={AIRFLOW_TRAY[0]} y={TRAY_Y + 50} size="xs" tone="info" show={s === 4} delay={1.8}>where?</Label>
      {SLOTS.map((sl, i) => (
        <Travel key={`run-${sl.id}`} path={[[sl.x, BAND_Y - 16], [sl.x, SLOT_Y + 60]]} label="run" size="xs" tone="info" absorb show={s === 5} delay={1.2 + i * 0.35} duration={0.7} />
      ))}

      {/* step 6: the spoken template */}
      <Box x={500} y={705} w={900} h={66} tone="ink" fill="surface" show={s === 6} delay={0.4}>
        <Label size="xs" wrap={860}>"For ingestion I used ___, stored it in ___, transformed it with ___, scheduled with ___."</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'One job per tool',
  steps: [
    { caption: 'Job ads list many tools. Each does **one job** in the lifecycle: ingest, store, transform, serve. Place each tool in the slot it serves.', duration: 8000 },
    { caption: '**Ingest**: **Kafka** is an event log. Apps write events like clicks into it, it keeps them in order, and pipelines read them as they arrive. **Python** scripts fetch from APIs and read files.', duration: 10500 },
    { caption: '**Store**: a **data warehouse** is a database built for analysis: it keeps tables and runs SQL over them fast. A **data lake** keeps raw files cheaply.', duration: 9000 },
    { caption: '**Transform**: **SQL** filters, joins and sums tables, usually inside the warehouse. **Spark** splits one job across many machines when the data is too big for one.', duration: 9500 },
    { caption: '**Serve**: dashboards and analysts query the final tables with **SQL** again. It appears twice, which is why SQL is the most important skill. One tool is still in the tray: **Airflow**.', duration: 10000 },
    {
      caption: '**Airflow** is an **orchestrator**. It sits above every slot and tells the other tools when to run, in what order, and retries a failed step. The heavy work still happens in Spark or the warehouse.',
      duration: 11000,
      checkpoint: {
        prompt: 'Airflow starts the nightly job at 2 a.m. and retries it if it fails. Which slot does it go in?',
        options: ['Transform: it processes the data', 'Above all the slots: it tells other tools when to run'],
        answer: 1,
        explanation: 'Airflow schedules and coordinates. When it "runs the transform", it starts a Spark job or SQL query; the data never flows through Airflow itself.',
      },
    },
    { caption: 'The interview answer maps each tool to its job: Kafka and Python ingest, a warehouse or lake stores, SQL and Spark transform, SQL serves, Airflow orchestrates. Fill the template from your own work.', duration: 10500 },
  ],
  Scene,
});

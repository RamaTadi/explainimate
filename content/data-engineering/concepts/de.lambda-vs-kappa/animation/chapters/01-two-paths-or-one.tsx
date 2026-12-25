'use client';
import { Arrow, Box, Counter, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   events and stores ink · events in flight warning · batch layer info
 *   speed layer and stream jobs accent · serving layer / merged answer success
 *   duplicated logic danger
 */

const SRC: [number, number] = [90, 400];
const MASTER: [number, number] = [290, 400];
const BATCH = { x: 400, y: 170, w: 330, h: 190 };
const SPEED = { x: 400, y: 440, w: 330, h: 190 };
const SERVE: [number, number] = [870, 400];

// Kappa layout
const LOG: [number, number] = [280, 400];
const JOB_X = 520;
const OUT_X = 740;
const V1_Y = 300;
const V2_Y = 530;
const READERS: [number, number] = [920, 300];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lambda = s <= 4;
  const kappa = s >= 5 && s <= 6;
  const switched = s === 6;

  return (
    <>
      <SceneTitle sub="fresh numbers and correct history from the same events">Lambda vs Kappa</SceneTitle>

      {/* ── Lambda ── */}
      <NetNode kind="client" x={SRC[0]} y={SRC[1]} size={80} label="events" tone="ink" show={lambda || kappa} />
      <Label x={500} y={400} size="sm" tone="muted" wrap={600} show={s === 0} delay={0.6}>
        wanted: numbers seconds old, and correct over all history
      </Label>
      {s === 0 &&
        [0, 1, 2].map((i) => <Travel key={`e0${i}`} path={[[SRC[0] + 45, SRC[1]], [260, SRC[1]]]} tone="warning" w={22} h={22} absorb delay={0.4 + i * 0.6} duration={0.7} />)}

      <NetNode kind="storage" x={MASTER[0]} y={MASTER[1]} size={80} label="master dataset" sub="all raw events" tone="ink" show={lambda && s >= 1} />
      <Swimlane {...BATCH} tone="info" title="batch layer" sub="nightly, over all history" show={lambda && s >= 1} active={s === 1} />
      <Swimlane {...SPEED} tone="accent" title="speed layer" sub="stream, since last batch run" show={lambda && s >= 2} active={s === 2} />

      <Arrow from={[SRC[0] + 45, SRC[1]]} to={[MASTER[0] - 45, MASTER[1]]} tone="muted" show={lambda && s >= 1} />
      <Arrow from={[MASTER[0] + 30, MASTER[1] - 45]} to={[BATCH.x, BATCH.y + 120]} tone="info" show={lambda && s >= 1} />
      <Arrow from={[SRC[0], SRC[1] + 45]} to={[SPEED.x, SPEED.y + 150]} bend={0.15} tone="accent" show={lambda && s >= 2} />

      <Travel key={`b${s}`} path={[[MASTER[0] + 30, MASTER[1] - 45], [BATCH.x, BATCH.y + 120], [BATCH.x + 120, BATCH.y + 120]]} label="all history" size="xs" tone="warning" absorb show={s === 1} delay={0.4} duration={1.4} />
      <Counter x={BATCH.x + 165} y={BATCH.y + 115} value={s >= 1 ? 1000 : 0} label="orders to midnight" size="lg" tone="info" show={lambda && s >= 1 && s !== 4} delay={s === 1 ? 1.8 : 0} />
      <Label x={BATCH.x + 165} y={BATCH.y + BATCH.h + 22} size="xs" tone="muted" show={s === 1} delay={2.2}>
        accurate, but hours old
      </Label>

      {s === 2 &&
        [0, 1, 2, 3].map((i) => (
          <Travel key={`sp${i}`} path={[[SRC[0], SRC[1] + 45], [SRC[0], SPEED.y + 150], [SPEED.x + 120, SPEED.y + 150]]} tone="warning" w={22} h={22} absorb delay={0.3 + i * 0.5} duration={1.2} />
        ))}
      <Counter x={SPEED.x + 165} y={SPEED.y + 115} value={s >= 2 ? 37 : 0} label="orders since midnight" size="lg" tone="accent" show={lambda && s >= 2 && s !== 4} delay={s === 2 ? 1.6 : 0} />
      <Label x={SPEED.x + 165} y={SPEED.y + SPEED.h + 22} size="xs" tone="muted" show={s === 2} delay={2.4}>
        fresh; replaced by the next batch run
      </Label>

      <Box x={SERVE[0]} y={SERVE[1]} w={180} h={200} tone="success" fill="soft" glow={s === 3} glowTone="success" show={lambda && s >= 3} />
      <Label x={SERVE[0]} y={SERVE[1] - 70} size="sm" tone="success" weight={650} show={lambda && s >= 3}>
        serving layer
      </Label>
      <Arrow from={[BATCH.x + BATCH.w, BATCH.y + 100]} to={[SERVE[0] - 90, SERVE[1] - 40]} tone="success" show={lambda && s >= 3} />
      <Arrow from={[SPEED.x + SPEED.w, SPEED.y + 90]} to={[SERVE[0] - 90, SERVE[1] + 40]} tone="success" show={lambda && s >= 3} />
      <Counter x={SERVE[0]} y={SERVE[1] + 10} value={s >= 3 ? 1037 : 0} label="today, merged" size="lg" tone="success" show={lambda && s >= 3} delay={s === 3 ? 0.8 : 0} />

      <Box x={BATCH.x + 165} y={BATCH.y + 120} w={250} h={44} label="count_orders: copy 1" labelSize="xs" mono tone="danger" fill="soft" show={s === 4} />
      <Box x={SPEED.x + 165} y={SPEED.y + 120} w={250} h={44} label="count_orders: copy 2" labelSize="xs" mono tone="danger" fill="soft" show={s === 4} delay={0.4} />
      <Label x={565} y={405} size="sm" tone="danger" weight={650} show={s === 4} delay={1}>
        same logic, two engines: must agree
      </Label>

      {/* ── Kappa ── */}
      <NetNode kind="queue" x={LOG[0]} y={LOG[1]} size={80} label="replayable log" sub="long retention" tone="ink" show={kappa} />
      <Arrow from={[SRC[0] + 45, SRC[1]]} to={[LOG[0] - 45, LOG[1]]} tone="muted" show={kappa} />
      <Box x={JOB_X} y={V1_Y} w={180} h={70} label="stream job v1" labelSize="sm" tone="accent" fill="soft" show={kappa} />
      <NetNode kind="db" x={OUT_X} y={V1_Y} size={70} label="table v1" tone="ink" show={kappa} />
      <NetNode kind="user" x={READERS[0]} y={switched ? V2_Y : V1_Y} size={70} label="readers" tone="success" show={kappa} delay={switched ? 2.6 : 0} />
      <Arrow from={[LOG[0] + 40, LOG[1] - 20]} to={[JOB_X - 90, V1_Y]} tone="accent" show={kappa} />
      <Arrow from={[JOB_X + 90, V1_Y]} to={[OUT_X - 40, V1_Y]} tone="accent" show={kappa} />
      <Arrow key={`r${s}`} from={[OUT_X + 40, switched ? V2_Y : V1_Y]} to={[READERS[0] - 40, switched ? V2_Y : V1_Y]} tone="success" show={kappa} delay={switched ? 2.8 : 0} />
      <Label x={560} y={640} size="sm" tone="muted" wrap={760} show={s === 5} delay={0.6}>
        one path, one codebase: no batch layer
      </Label>

      <Box x={JOB_X} y={V2_Y} w={180} h={70} label="stream job v2" labelSize="sm" tone="accent" fill="soft" glow={switched} show={switched} delay={0.2} />
      <NetNode kind="db" x={OUT_X} y={V2_Y} size={70} label="table v2" tone="ink" show={switched} delay={0.2} />
      <Arrow from={[LOG[0] + 40, LOG[1] + 20]} to={[JOB_X - 90, V2_Y]} tone="accent" show={switched} delay={0.4} />
      <Arrow from={[JOB_X + 90, V2_Y]} to={[OUT_X - 40, V2_Y]} tone="accent" show={switched} delay={0.4} />
      <Travel key="replay" path={[[LOG[0] + 40, LOG[1] + 20], [JOB_X - 90, V2_Y]]} label="from offset 0" size="xs" tone="warning" absorb show={switched} delay={0.8} duration={1.4} />
      <Label x={560} y={660} size="sm" tone="muted" wrap={760} show={switched} delay={2.6}>
        when v2 has caught up, readers switch and v1 stops
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={180}
        columns={['', 'Lambda', 'Kappa']}
        colW={[220, 330, 330]}
        rowH={64}
        rows={[
          ['paths', 'batch + speed', 'stream only'],
          ['codebases', 'two, must agree', 'one'],
          ['reprocess', 'rerun the batch', 'replay the log'],
          ['needs', 'a batch system', 'long log retention'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s >= 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'Two paths or one',
  steps: [
    { caption: 'Orders stream in. The business wants numbers that are **fresh**, seconds old, and also **correct** over all history. Lambda and Kappa are two ways to get both.', duration: 9000 },
    { caption: '**Lambda**, first path: every event is stored in a **master dataset** of raw events. A **batch layer** recomputes results from all history every night: accurate, but hours old. Up to midnight: 1,000 orders.', duration: 12000 },
    { caption: 'Second path: a **speed layer**, a stream job over only the events since the last batch run. It is fresh but may be approximate, and the next batch run replaces it. Since midnight: 37 orders.', duration: 11500 },
    { caption: 'A **serving layer** answers queries by merging the two views: 1,000 from batch plus 37 from the speed layer gives today\'s running total of **1,037** (illustrative numbers).', duration: 10000 },
    { caption: 'The cost of Lambda: the same business logic is written **twice**, once for the batch engine and once for the stream engine. Both copies must agree, and every change must be made and tested in both.', duration: 11500 },
    { caption: '**Kappa** drops the batch layer. Events go into a **replayable log**, such as a Kafka topic that keeps a long history, and a single stream job writes the results. One path, one codebase.', duration: 10500 },
    {
      caption: 'A bug is fixed. Start **job v2** reading the log **from the beginning** into a new table. When it has caught up with the present, switch the readers to table v2 and stop v1. Replay replaces the batch layer.',
      duration: 13000,
      checkpoint: {
        prompt: 'In Kappa, with no batch layer, how do you recompute all results after fixing a bug?',
        options: ['You cannot; only new events get the fix', 'Replay the log from the start through a new job version into a new table, then switch readers', 'Edit the old results by hand'],
        answer: 1,
        explanation: 'The log keeps the history, so a new version of the stream job can reprocess everything from offset 0. Once it catches up, readers move to its output.',
      },
    },
    { caption: 'Side by side: Lambda has two paths and two codebases; Kappa has one stream path and reprocesses by replay, as long as the log keeps enough history.', duration: 9500 },
    { caption: 'The interview answer: Lambda runs a batch layer for accurate history and a speed layer for fresh data, merged at query time, at the cost of two codebases. Kappa uses one stream path over a replayable log.', duration: 11000 },
  ],
  Scene,
});

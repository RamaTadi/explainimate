'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   workers and their tasks info · metadata database warning · object storage success
 *   small XCom value accent · the oversized DataFrame danger
 */

const W1 = [150, 260] as const;
const W2 = [850, 260] as const;
const DB = [500, 260] as const;
const ST = [500, 590] as const;
const PATH = 's3://lake/orders/…parquet';

/** The XCom row the metadata DB holds, per step. */
const XCOM: Record<number, string[][]> = {
  0: [],
  1: [['extract', 'return_value', '1520']],
  3: [['extract', 'return_value', '5M-row DataFrame']],
  4: [['extract', 'return_value', PATH]],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const parts = s <= 5;
  const rows = c.pick(XCOM);

  return (
    <>
      <SceneTitle sub="tasks on different machines share nothing by default">Passing data with XCom</SceneTitle>

      <NetNode kind="server" x={W1[0]} y={W1[1]} size={100} label="worker 1" sub="task: extract" tone="info" glow={s === 1 || s === 4} show={parts} />
      <NetNode kind="server" x={W2[0]} y={W2[1]} size={100} label="worker 2" sub="task: transform" tone="info" glow={s === 2 || s === 5} show={parts} delay={0.2} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={100} label="metadata DB" sub="also every task state" tone={s === 3 ? 'danger' : 'warning'} glow={s === 3} show={parts} delay={0.4} />
      <Label x={500} y={480} size="sm" tone="muted" show={s === 0} delay={0.8}>no shared memory, no shared local disk</Label>
      <Arrow from={[W1[0], 420]} to={[W2[0], 420]} tone="danger" dashed head="none" label="✕ a Python variable can't cross" labelSize="xs" show={s === 0} delay={1.2} />

      {/* the XCom table inside the metadata DB */}
      <Table x={130} y={440} label="XCom rows in the metadata DB" columns={['task', 'key', 'value']} colW={[150, 190, 380]} rowH={44} rows={rows} rowKeys={rows.map((r) => r[2]!)} highlightRows={{ 0: s === 3 ? 'danger' : 'accent' }} show={parts && s >= 1 && s !== 5} delay={s === 1 || s === 4 ? 1.2 : s === 3 ? 1.6 : 0} />

      {/* small value: push and pull */}
      {s === 1 && <Travel key="push" path={[[W1[0] + 55, W1[1]], [DB[0] - 55, DB[1]]]} label="1520 rows" size="xs" tone="accent" absorb duration={1} />}
      {s === 2 && <Travel key="pull" path={[[DB[0] + 55, DB[1]], [W2[0] - 55, W2[1]]]} label="1520" size="xs" tone="accent" absorb duration={1} />}
      <Label x={500} y={600} size="sm" tone="success" wrap={860} show={s === 2} delay={1.1}>
        a row count, a file path, a flag: small values are fine
      </Label>

      {/* the big DataFrame */}
      {s === 3 && <Travel key="big" path={[[W1[0] + 55, W1[1]], [DB[0] - 55, DB[1]]]} label="5M-row DataFrame" size="sm" tone="danger" w={240} h={60} absorb duration={1.8} />}
      <Meter x={190} y={600} w={620} h={20} value={0.95} tone="danger" label="metadata DB size" valueLabel="bloated" show={s === 3} delay={1.8} duration={1.4} />
      <Label x={500} y={680} size="sm" tone="danger" wrap={880} show={s === 3} delay={2.6}>
        the scheduler and UI slow down for every DAG; it may even fail
      </Label>

      {/* the fix: data to storage, path through XCom */}
      <NetNode kind="storage" x={ST[0]} y={ST[1]} size={90} label="object storage" sub="data lives here" tone="success" glow={s === 4} show={s >= 4 && parts} />
      {s === 4 && <Travel key="write" path={[[W1[0], W1[1] + 55], [W1[0], ST[1]], [ST[0] - 50, ST[1]]]} label="parquet" size="xs" tone="success" absorb duration={1.4} />}
      {s === 4 && <Travel key="path" path={[[W1[0] + 55, W1[1]], [DB[0] - 55, DB[1]]]} label="path" size="xs" tone="accent" absorb delay={1.4} duration={0.8} />}
      {s === 5 && <Travel key="pullpath" path={[[DB[0] + 55, DB[1]], [W2[0] - 55, W2[1]]]} label="path" size="xs" tone="accent" absorb duration={0.8} />}
      {s === 5 && <Travel key="read" path={[[ST[0] + 50, ST[1]], [W2[0], ST[1]], [W2[0], W2[1] + 55]]} label="read data" size="xs" tone="success" absorb delay={1} duration={1.4} />}
      <Label x={500} y={430} size="sm" tone="success" wrap={700} show={s === 5} delay={2.2}>
        transform reads the path from XCom, then the data from storage
      </Label>

      <Box x={500} y={420} w={880} h={180} tone="accent" fill="soft" show={s === 6}>
        <Label y={-50} size="sm">XCom: a small value stored in the metadata DB,</Label>
        <Label y={-16} size="sm">because tasks may run on different machines</Label>
        <Label y={24} size="sm" tone="danger">big data there bloats the DB all of Airflow needs</Label>
        <Label y={60} size="sm" tone="success">write data to storage; pass the path</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Pass the path, not the data',
  steps: [
    { caption: '`extract` runs on worker 1 and `transform` on worker 2, possibly different machines. A Python variable in one task does not exist in the other.', duration: 8500 },
    { caption: '**XCom** ("cross-communication") is the bridge. `extract` returns a small value, a row count of 1520, and Airflow stores it as a row in the **metadata database**.', duration: 9500 },
    { caption: 'When `transform` starts, Airflow reads that row and hands it the value. Small values like counts, paths and flags travel well this way.', duration: 8500 },
    {
      caption: 'Now `extract` returns the whole DataFrame, five million rows. Airflow tries to store it as one row in the metadata database, the same database the scheduler and UI read for every task.',
      duration: 11500,
      checkpoint: {
        prompt: 'extract returns a 5-million-row DataFrame through XCom. Where does it end up, and what is the risk?',
        options: ['In worker 2\'s memory directly: no risk', 'As a row in the metadata DB: it bloats the DB all of Airflow depends on', 'Airflow streams it in chunks automatically'],
        answer: 1,
        explanation: 'XCom values are stored in the metadata database. A huge value slows the scheduler and UI for every DAG and may fail outright.',
      },
    },
    { caption: 'The fix: `extract` writes the DataFrame to **object storage** as a Parquet file and returns only its **path**. The XCom row holds a short string.', duration: 10000 },
    { caption: '`transform` pulls the path from XCom and reads the data straight from storage. The data never touches Airflow\'s database.', duration: 9000 },
    { caption: 'The interview answer: XCom passes small values between tasks via the metadata database, because tasks may run on different machines. Large data there bloats it and slows all of Airflow, so write data to storage and pass the path.', duration: 11000 },
  ],
  Scene,
});

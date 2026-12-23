'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data (S3 / table) ink · Lake Formation accent · analyst-eu info · finance success
 *   query engine muted · hidden / bypass danger · credentials warning
 */

const COLS = ['order_id', 'region', 'email', 'amount'];
const ROWS: (string | number)[][] = [
  [1001, 'EU', 'ana@ex.com', 30],
  [1002, 'US', 'ben@ex.com', 45],
  [1003, 'EU', 'cy@ex.com', 12],
  [1004, 'US', 'dee@ex.com', 80],
];
const W4 = [160, 120, 220, 130];
const ANALYST = [160, 120, 130];
const analystRows = ROWS.filter((r) => r[1] === 'EU').map((r) => [r[0]!, r[1]!, r[3]!]);

const AN: [number, number] = [110, 290];
const FI: [number, number] = [110, 540];
const ATH: [number, number] = [380, 415];
const LF: [number, number] = [680, 250];
const S3: [number, number] = [680, 580];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s === 2 || s === 3 || s === 7;

  return (
    <>
      <SceneTitle sub="same table, different columns and rows per user">Lake Formation</SceneTitle>

      {/* steps 0-1: the table and the grants */}
      <Table x={60} y={190} columns={COLS} colW={W4} rowH={52} rows={ROWS} label="orders  (Parquet files in S3, Glue catalog table)" highlightCols={s === 1 ? { 2: 'danger' } : {}} show={s <= 1} />
      <Box x={500} y={560} w={760} h={110} label="S3 bucket policy: read the whole file, or nothing" sub="cannot hide one column or some rows inside a file" labelSize="sm" tone="danger" show={s === 0} delay={0.8} />
      <Table
        x={60}
        y={510}
        columns={['who', 'columns', 'rows']}
        colW={[230, 400, 250]}
        label="Lake Formation grants"
        rowH={56}
        rows={[
          ['finance', 'all', 'all'],
          ['analyst-eu', 'order_id, region, amount', "region = 'EU'"],
        ]}
        highlightRows={{ 0: 'success', 1: 'info' }}
        show={s === 1}
        delay={0.4}
      />

      {/* steps 2-3 and 7: how a query is enforced */}
      <NetNode kind="user" x={AN[0]} y={AN[1]} size={84} label="analyst-eu" tone="info" show={flow} />
      <NetNode kind="user" x={FI[0]} y={FI[1]} size={84} label="finance" tone="success" show={flow && s !== 7} />
      <NetNode kind="server" x={ATH[0]} y={ATH[1]} size={96} label="Athena" sub="query engine" tone="muted" show={flow && s !== 7} />
      <Box x={LF[0]} y={LF[1]} w={250} h={90} label="Lake Formation" sub="checks the grants" tone="accent" glow={s === 2} show={flow && s !== 7} />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={96} label="S3 files" tone="ink" show={flow} />
      <Arrow from={AN} to={ATH} trim={[55, 60]} tone="info" show={flow && s !== 7} />
      <Arrow from={ATH} to={LF} trim={[60, 70]} tone="muted" bend={-0.1} show={flow && s !== 7} delay={0.3} />
      <Arrow from={ATH} to={S3} trim={[60, 60]} tone="muted" show={flow && s !== 7} delay={0.3} />
      {s === 2 && <Travel key="ask" path={[[ATH[0] + 50, ATH[1] - 40], [LF[0] - 125, LF[1] + 20]]} label="analyst-eu?" size="xs" tone="info" absorb delay={0.6} duration={1.2} />}
      {s === 2 && <Travel key="cred" path={[[LF[0] - 125, LF[1] + 40], [ATH[0] + 50, ATH[1] - 20]]} label="temp creds" size="xs" tone="warning" absorb delay={2.2} duration={1.2} />}
      {s === 2 && <Travel key="read" path={[[ATH[0] + 50, ATH[1] + 40], [S3[0] - 55, S3[1]]]} label="read files" size="xs" tone="warning" absorb delay={3.6} duration={1.2} />}
      <Label x={880} y={415} size="sm" tone="accent" wrap={210} show={s === 2} delay={4.6}>
        the engine filters before answering
      </Label>

      {/* steps 4-5: the two results */}
      <Table x={60} y={200} columns={COLS.filter((cname) => cname !== 'email')} colW={ANALYST} rowH={52} rows={analystRows} highlightCols={{ 0: 'info', 1: 'info', 2: 'info' }} label="analyst-eu runs SELECT * and gets" show={s === 4 || s === 5} />
      <Label x={700} y={280} size="sm" tone="danger" wrap={440} show={s === 4} delay={0.8}>
        no email column, no US rows: they are not in the answer at all
      </Label>
      <Table x={60} y={430} columns={COLS} colW={W4} rowH={52} rows={ROWS} highlightCols={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }} label="finance runs the same SELECT * and gets" show={s === 5} delay={0.3} />

      {/* step 6: tags */}
      <Box x={290} y={300} w={440} h={80} label="column email" sub="tag: personal data" tone="danger" show={s === 6} />
      <Box x={290} y={450} w={440} h={80} label="columns order_id, region, amount" sub="tag: not personal" labelSize="sm" tone="info" show={s === 6} delay={0.3} />
      <Box x={790} y={450} w={300} h={80} label="analysts" sub="granted by tag: not personal" tone="info" show={s === 6} delay={0.8} />
      <Arrow from={[515, 450]} to={[635, 450]} tone="info" show={s === 6} delay={1} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.6}>
        a new table with the same tags is covered automatically; every access is logged in CloudTrail
      </Label>

      {/* step 7: the bypass */}
      <Arrow from={AN} to={S3} trim={[55, 60]} dashed tone="danger" show={s === 7} delay={0.4} />
      {s === 7 && <Travel key="bypass" path={[[AN[0] + 45, AN[1] + 30], [S3[0] - 55, S3[1] - 20]]} label="direct s3:GetObject" size="xs" tone="danger" absorb delay={0.6} duration={1.6} />}
      <Label x={680} y={330} size="sm" tone="danger" wrap={460} show={s === 7} delay={2.3}>
        raw files downloaded: every column, every row. Remove direct S3 access.
      </Label>

      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        Lake Formation adds table, column and row permissions over the Glue Data Catalog. Integrated engines like Athena get temporary credentials and return only allowed data, so remove direct S3 access to keep it the only door.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One table, two views',
  steps: [
    { caption: 'An `orders` table: Parquet files in S3, described by a Glue catalog table. **S3 bucket policies** decide access per file. A user can read the whole file or nothing, so they cannot hide one column or some rows.', duration: 11500 },
    { caption: '**Lake Formation** adds grants like a database: finance may read everything; analyst-eu may read only `order_id`, `region` and `amount`, and only rows where `region = \'EU\'`. The `email` column stays hidden.', duration: 12500 },
    { caption: 'When the analyst queries through **Athena**, Athena asks Lake Formation what this user may see. Lake Formation checks the grants and hands Athena **temporary credentials** to read the files. Athena filters before answering.', duration: 13000 },
    {
      caption: 'The analyst runs `SELECT * FROM orders`, asking for every column.',
      duration: 6500,
      checkpoint: {
        prompt: 'The analyst asks for SELECT *. What comes back?',
        options: ['All four columns and all four rows', 'An access-denied error', 'Only order_id, region and amount, for EU rows only'],
        answer: 2,
        explanation: 'Lake Formation does not reject the query; the engine returns only the columns and rows the grants allow.',
      },
    },
    { caption: 'The analyst gets three columns and only the two EU rows. The `email` column and the US rows are simply not in the answer.', duration: 9000 },
    { caption: 'Finance runs the very same query on the very same files and gets all four columns and all four rows. One copy of the data, two views, decided by the grants.', duration: 10000 },
    { caption: 'Granting table by table does not scale. Instead, **tag** the data, for example mark `email` as personal, and grant analysts "not personal". New tables with those tags are covered automatically.', duration: 11500 },
    { caption: 'The catch: Lake Formation is only one door. If the analyst also has direct S3 read access through IAM, they can download the raw files and see everything. Remove direct bucket access.', duration: 11000 },
    { caption: 'The interview answer: Lake Formation gives a data lake table, column and row permissions enforced by the query engines, and it only works when it is the only way in.', duration: 9500 },
  ],
  Scene,
});

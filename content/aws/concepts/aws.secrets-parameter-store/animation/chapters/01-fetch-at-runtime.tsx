'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app info · secret store accent · database ink · KMS muted
 *   password in flight warning · rotation function success · leak / failure danger
 * Password values are illustrative.
 */

const APP: [number, number] = [150, 390];
const STORE: [number, number] = [520, 250];
const DB: [number, number] = [520, 560];
const KMS: [number, number] = [850, 250];
const ROT: [number, number] = [850, 560];

const BAD = `DB_HOST = "orders-db"
DB_PASSWORD = "Tulip-71-river"
connect(DB_HOST, DB_PASSWORD)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s >= 1 && s <= 4;
  const version = s >= 3 ? 'v2' : 'v1';
  const pw = s >= 3 ? 'Maple-08-cloud' : 'Tulip-71-river';

  return (
    <>
      <SceneTitle sub="the code knows the secret's name, never its value">Fetch secrets at runtime</SceneTitle>

      {/* step 0: the password in the code */}
      <CodeBlock code={BAD} lang="python" x={120} y={200} w={760} title="app.py" highlight={[2]} highlightTone="danger" show={s === 0} />
      <Label x={500} y={480} size="sm" tone="danger" wrap={780} show={s === 0} delay={0.8}>
        everyone with the repository can read it; it stays in history; changing it needs a new release
      </Label>

      {/* actors */}
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={100} label="app" sub="IAM role: orders" tone="info" show={diagram} />
      <Box x={STORE[0]} y={STORE[1]} w={250} h={150} tone="accent" fill="soft" glow={s === 1} show={diagram} />
      <Label x={STORE[0]} y={STORE[1] - 45} size="sm" tone="accent" weight={650} show={diagram}>Secrets Manager</Label>
      <Box x={STORE[0]} y={STORE[1] + 20} w={210} h={64} label="prod/orders/db" sub={`version ${version}`} mono labelSize="sm" tone="accent" glow={s === 3} show={diagram} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={100} label="database" sub={`password ${version}`} tone="ink" show={diagram} />
      <Box x={KMS[0]} y={KMS[1]} w={170} h={60} label="KMS key" tone="muted" show={diagram} />
      <Arrow from={[KMS[0] - 88, KMS[1]]} to={[STORE[0] + 130, STORE[1]]} tone="muted" dashed label="encrypts" labelSize="xs" show={diagram} />
      <Arrow from={[APP[0] + 55, APP[1] - 30]} to={[STORE[0] - 130, STORE[1] + 40]} tone="muted" show={diagram} />
      <Arrow from={[APP[0] + 55, APP[1] + 30]} to={[DB[0] - 55, DB[1] - 10]} tone="muted" show={diagram} />
      <Label x={150} y={530} size="xs" tone="muted" show={s === 1} delay={0.6} wrap={250}>role policy: read this one secret only</Label>

      {/* step 2: fetch at startup, then connect */}
      <Travel key={`ask${s}`} path={[[APP[0] + 55, APP[1] - 30], [STORE[0] - 130, STORE[1] + 40]]} label="GetSecretValue" size="xs" tone="info" absorb show={s === 2 || s === 4} delay={0.3} duration={1.2} />
      <Travel key={`pw${s}`} path={[[STORE[0] - 130, STORE[1] + 10], [APP[0] + 40, APP[1] - 60]]} label={pw} size="xs" tone="warning" show={s === 2 || s === 4} delay={1.7} duration={1.2} />
      <Travel key={`conn${s}`} path={[[APP[0] + 55, APP[1] + 30], [DB[0] - 55, DB[1] - 10]]} label="connect" size="xs" tone="success" absorb show={s === 2 || s === 4} delay={3.1} duration={1.6} />

      {/* step 3: rotation */}
      <NetNode kind="function" x={ROT[0]} y={ROT[1]} size={80} label="rotation function" sub="on a schedule" tone="success" glow={s === 3} show={s >= 3 && diagram} />
      <Travel key={`rdb${s}`} path={[[ROT[0] - 45, ROT[1]], [DB[0] + 55, DB[1]]]} label="set v2" size="xs" tone="success" absorb show={s === 3} delay={0.5} duration={1.2} />
      <Travel key={`rst${s}`} path={[[ROT[0] - 40, ROT[1] - 45], [STORE[0] + 100, STORE[1] + 75]]} label="save v2" size="xs" tone="success" absorb show={s === 3} delay={1.9} duration={1.2} />
      <Label x={150} y={565} size="xs" tone="danger" wrap={240} show={s === 3} delay={3}>old v1 password now fails</Label>

      {/* step 5: the two stores */}
      <Table
        x={60}
        y={190}
        colW={[330, 260, 320]}
        columns={['', 'Secrets Manager', 'Parameter Store']}
        rows={[
          ['encrypted with KMS', 'yes', 'SecureString: yes'],
          ['automatic rotation', 'built in', 'build it yourself'],
          ['other accounts', 'share, replicate', 'no'],
          ['cost', 'per secret', 'standard tier free'],
          ['best for', 'DB credentials', 'config values'],
        ]}
        rowH={64}
        highlightRows={{ 1: 'accent' }}
        show={s === 5}
        stagger={0.25}
      />

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        Code holds the secret&apos;s name; the app fetches the value at runtime with its IAM role. Rotate with Secrets Manager; keep config in Parameter Store.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fetch the password at runtime',
  steps: [
    { caption: 'A **secret** is a value that grants access, like a database password. Written in the code, everyone with the repository can read it, it lives in history forever, and changing it means a new release.', duration: 12000 },
    { caption: 'Move it to **AWS Secrets Manager**, a managed store that keeps it encrypted with a KMS key. The app gets no password, only an **IAM role** whose policy lets it read this one secret.', duration: 11500 },
    { caption: 'At startup the app calls `GetSecretValue` with the secret\'s name, gets the password back, and connects to the database. Every read is logged, and the app caches the value instead of asking on every request.', duration: 13000 },
    { caption: '**Rotation**: on a schedule, a small rotation function creates a new password, sets it on the database and saves it as version `v2` of the secret. A leaked `v1` password stops working.', duration: 12500 },
    {
      caption: 'The app\'s cached `v1` password is now rejected, so it simply fetches the secret again, gets `v2` and reconnects. No code change, no redeploy.',
      duration: 11000,
      checkpoint: {
        prompt: 'The secret was rotated to `v2`. The app still holds the cached `v1` password and its next database login fails. What should it do?',
        options: ['Ask a person to redeploy with the new password', 'Fetch the secret again and retry with v2', 'Keep retrying with v1'],
        answer: 1,
        explanation: 'The store always has the current version. Re-fetching on an authentication failure, or when the cache expires, picks up the rotated password automatically.',
      },
    },
    { caption: 'The other store is **Systems Manager Parameter Store**: a key-value store for config, whose **SecureString** values are also KMS-encrypted. It is cheap or free but has **no built-in rotation**.', duration: 12000 },
    { caption: 'The interview answer: never put secrets in code or images. Keep them in Secrets Manager or Parameter Store, encrypted with KMS, and fetch them at runtime with an IAM role. Secrets Manager adds rotation at a per-secret price.', duration: 13000 },
  ],
  Scene,
});

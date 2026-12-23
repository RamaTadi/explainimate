'use client';
import { Arrow, Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   EC2 server ink · long-lived access key warning · the role info
 *   temporary credentials success · attacker / leak danger · S3 bucket ink
 */

const SRV: [number, number] = [170, 360];
const ROLE: [number, number] = [500, 360];
const S3: [number, number] = [840, 360];
const BAD: [number, number] = [840, 600];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const keysView = s <= 1;
  const roleView = s >= 2 && s <= 5;
  const diagram = s <= 5;

  return (
    <>
      <SceneTitle sub="permissions without a permanent secret">IAM roles</SceneTitle>

      {/* actors */}
      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={120} label="EC2 server" sub="photo app" show={diagram} />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={120} label="S3 bucket" sub="photos" show={diagram} />
      <NetNode kind="user" x={BAD[0]} y={BAD[1]} size={100} label="attacker" tone="danger" show={s === 1 || s === 5} />

      {/* steps 0-1: the old way, a key pasted on the server */}
      <Box x={SRV[0]} y={560} w={260} h={70} label="access key" sub="never expires" labelSize="sm" mono tone="warning" fill="soft" tag="config.py" show={keysView} delay={s === 0 ? 0.6 : 0} />
      {s === 0 && <Travel key="k-read" path={[[SRV[0] + 70, SRV[1] - 30], [S3[0] - 70, S3[1] - 30]]} label="read + key" size="xs" tone="warning" absorb delay={1.4} duration={1.6} />}
      {s === 1 && <Travel key="leak" path={[[SRV[0] + 130, 560], [BAD[0] - 60, BAD[1]]]} label="key on GitHub" size="xs" tone="danger" absorb delay={0.5} duration={1.6} />}
      {s === 1 && <Travel key="abuse" path={[[BAD[0], BAD[1] - 60], [S3[0], S3[1] + 70]]} label="read" size="xs" tone="danger" absorb delay={2.6} duration={1.2} />}

      <Label x={BAD[0]} y={715} size="sm" tone="danger" weight={650} show={s === 1} delay={3.8}>
        still works for them
      </Label>

      {/* steps 2-5: the role */}
      <Box x={ROLE[0]} y={ROLE[1]} w={250} h={110} label="photo-reader" sub="no password, no keys" tag="IAM role" labelSize="md" tone="info" fill="soft" show={roleView} glow={s === 2} glowTone="info" />
      <Box x={ROLE[0]} y={210} w={260} h={56} label="policy: read photos" labelSize="sm" tone="info" fill="none" show={roleView} delay={s === 2 ? 0.6 : 0} />
      <Arrow from={[ROLE[0], 238]} to={[ROLE[0], 305]} tone="info" dashed show={roleView} delay={s === 2 ? 0.9 : 0} />
      <Arrow from={[SRV[0] + 70, SRV[1]]} to={[ROLE[0] - 125, ROLE[1]]} tone="info" label="attached" show={roleView} delay={s === 2 ? 1.2 : 0} />

      {/* step 3: assume -> temporary credentials come back */}
      {s === 3 && <Travel key="assume" path={[[SRV[0] + 70, SRV[1] - 30], [ROLE[0] - 125, ROLE[1] - 30]]} label="assume" size="xs" tone="info" absorb delay={0.4} duration={1.2} />}
      {s === 3 && <Travel key="creds" path={[[ROLE[0] - 125, ROLE[1] + 30], [SRV[0] + 70, SRV[1] + 30]]} label="temp key" size="xs" tone="success" absorb delay={1.9} duration={1.2} />}
      <Box x={SRV[0]} y={560} w={260} h={70} label="temporary key" sub="expires soon" labelSize="sm" mono tone="success" fill="soft" show={s >= 3 && s <= 5} delay={s === 3 ? 3.1 : 0} glow={s === 3} glowTone="success" />

      {/* step 4: the SDK uses it and refreshes it */}
      {s === 4 && <Travel key="read2" path={[[SRV[0] + 70, SRV[1] - 30], [S3[0] - 70, S3[1] - 30]]} label="read + temp key" size="xs" tone="success" absorb delay={0.4} duration={1.6} />}
      <Meter x={SRV[0] - 130} y={630} w={260} value={s === 4 ? 0.1 : 0.85} tone="success" label="time left" duration={s === 4 ? 4 : 0.6} show={s === 4} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={260} show={s === 4} delay={2.4}>
        The SDK swaps in a fresh key before this one runs out.
      </Label>

      {/* step 5: a stolen temporary key dies on its own */}
      {s === 5 && <Travel key="leak2" path={[[SRV[0] + 130, 560], [BAD[0] - 60, BAD[1]]]} label="stolen temp key" size="xs" tone="danger" absorb delay={0.4} duration={1.6} />}
      {s === 5 && <Travel key="abuse2" path={[[BAD[0], BAD[1] - 60], [S3[0], S3[1] + 70]]} label="read" size="xs" tone="danger" until={0.6} delay={2.4} duration={1.2} />}
      <Label x={BAD[0]} y={715} size="sm" tone="danger" weight={650} show={s === 5} delay={3.4}>
        denied: key expired
      </Label>

      {/* step 6: code + table */}
      <CodeBlock x={60} y={150} w={880} code={`s3 = boto3.client("s3")   # no keys in the code\ns3.get_object(Bucket="photos", Key="cat.jpg")`} highlight={[1]} highlightTone="success" show={s === 6} />
      <Table
        x={50}
        y={330}
        columns={['', 'IAM user', 'IAM role']}
        colW={[200, 320, 380]}
        rowH={64}
        rows={[
          ['who', 'one person or app', 'anyone trusted to assume it'],
          ['secret', 'password, access keys', 'none of its own'],
          ['credentials', 'long-lived', 'temporary, auto-expire'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 6}
        delay={0.6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Keys that expire',
  steps: [
    {
      caption: 'A photo app runs on an **EC2 server** (a virtual machine in AWS) and must read files from an S3 bucket. The quick fix: create **access keys**, a key ID and secret that act as a password for programs, and paste them into the config file.',
      duration: 13000,
    },
    {
      caption: 'Those keys **never expire**. The config file gets pushed to GitHub, someone copies the key, and it keeps working for them until a human notices and deletes it.',
      duration: 10500,
    },
    {
      caption: 'An **IAM role** is an identity with a permission policy but **no password and no keys** of its own. Here the role `photo-reader` may read photos, and it is attached to the server.',
      duration: 11000,
    },
    {
      caption: 'The server **assumes** the role, meaning it temporarily acts as it. AWS hands back **temporary credentials**: a key, a secret and a session token with an expiry time.',
      duration: 11000,
    },
    {
      caption: 'The app reads photos with the temporary key. The SDK (the AWS library the code calls, such as `boto3`) fetches the key by itself and swaps in a fresh one before the old one runs out.',
      duration: 12000,
    },
    {
      caption: 'Now suppose the temporary key is stolen. It worked a moment ago, but once its expiry time passes AWS rejects it. The leak **heals itself**, and nobody had to rotate anything.',
      duration: 11500,
      checkpoint: {
        prompt: 'An attacker steals the temporary key from this server. How long can they use it?',
        options: ['Forever, like an access key', 'Only until it expires, a short time', 'Not at all, temporary keys cannot be copied'],
        answer: 1,
        explanation: 'Temporary credentials are real keys and can be copied, but they carry an expiry time. After it passes, AWS rejects them.',
      },
    },
    {
      caption: 'The code holds no secret at all. The interview answer: a **user** has long-lived credentials; a **role** has none, and whoever assumes it gets temporary keys. Give servers roles, never pasted access keys.',
      duration: 12500,
    },
  ],
  Scene,
});

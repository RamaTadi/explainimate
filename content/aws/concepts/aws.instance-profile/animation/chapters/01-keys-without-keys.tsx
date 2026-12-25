'use client';
import { Arrow, Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   instance ink · IAM role and instance profile accent · S3 info
 *   credentials in flight warning · long-lived keys / leaks danger · allowed request success
 * Steps: 0 keys in code · 1 role · 2 instance profile attached · 3 code with no keys (checkpoint)
 *        4 metadata service returns temp keys · 5 expiry and refresh · 6 signed request allowed · 7 summary
 */

const BAD = `import boto3

s3 = boto3.client(
    "s3",
    aws_access_key_id="AKIA...",
    aws_secret_access_key="wJ...",
)`;
const GOOD = `import boto3

s3 = boto3.client("s3")
obj = s3.get_object(
    Bucket="reports",
    Key="q3.csv",
)`;

const IMDS: [number, number] = [330, 655];
const PROF: [number, number] = [820, 290];
const S3: [number, number] = [820, 580];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const good = s >= 3;
  const hasRole = s >= 1 && main;
  const hasProfile = s >= 2 && main;

  return (
    <>
      <SceneTitle sub="an IAM role attached to EC2, keys fetched for you">Instance profile</SceneTitle>

      <Swimlane x={50} y={140} w={570} h={590} title="EC2 instance" tone="ink" show={main} />
      <CodeBlock key={good ? 'good' : 'bad'} x={70} y={196} w={535} code={good ? GOOD : BAD} title={good ? 'app.py: no keys' : 'app.py: keys pasted in'} highlight={c.pick({ 0: [5, 6], 1: [], 3: [3], 4: [], 6: [4, 5, 6] })} highlightTone={s === 0 ? 'danger' : 'accent'} show={main} />
      <Label x={820} y={300} size="sm" tone="danger" wrap={300} show={s === 0} delay={0.6}>
        long-lived keys: leak through git, logs and backups, and never expire on their own
      </Label>

      {/* IAM side */}
      <Box x={PROF[0]} y={PROF[1]} w={300} h={230} tone="accent" dashed fill="none" tag="instance profile" show={hasProfile} />
      <Box x={PROF[0]} y={PROF[1] + 10} w={240} h={120} tone="accent" fill="soft" label="IAM role" sub="may read bucket reports" glow={s === 1} show={hasRole} />
      <Arrow from={[PROF[0] - 150, PROF[1]]} to={[625, PROF[1]]} tone="accent" label="attached" labelSize="xs" show={hasProfile} delay={0.6} />

      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={100} label="S3 bucket" sub="reports" tone={s === 6 ? 'success' : 'info'} glow={s === 6} show={main && s >= 1} />

      {/* metadata service on the instance */}
      <Box x={IMDS[0]} y={IMDS[1]} w={460} h={70} tone={s === 4 ? 'warning' : 'muted'} label="instance metadata service" labelSize="sm" show={main && s >= 4} />
      {s === 4 && <Travel key="ask" path={[[200, 565], [200, IMDS[1] - 35]]} label="keys?" size="xs" tone="warning" absorb duration={0.8} />}
      {s === 4 && <Travel key="fetch" path={[[PROF[0], PROF[1] + 70], [PROF[0] - 120, IMDS[1]], [IMDS[0] + 230, IMDS[1]]]} label="role creds" size="xs" tone="warning" absorb duration={1.4} delay={0.9} />}
      {s === 4 && <Travel key="give" path={[[440, IMDS[1] - 35], [440, 565]]} label="temp keys" size="xs" tone="warning" glow duration={0.9} delay={2.4} />}

      {/* expiry */}
      <Meter key={`exp-${s}`} x={90} y={596} w={480} value={s === 5 ? 0.15 : 1} tone="warning" label="temporary keys: time left" valueLabel={s === 5 ? 'refreshed' : 'hours'} duration={s === 5 ? 2.4 : 0.8} show={s === 5} />
      {s === 5 && <Travel key="refresh" path={[[IMDS[0] + 230, IMDS[1]], [440, 620]]} label="new keys" size="xs" tone="warning" absorb duration={0.9} delay={2.6} />}

      {/* the signed request */}
      {s === 6 && <Travel key="req" path={[[600, 380], [S3[0] - 60, S3[1]]]} label="GetObject, signed" size="xs" tone="warning" absorb duration={1.4} delay={0.4} />}
      <Label x={S3[0]} y={S3[1] + 135} size="sm" tone="success" show={s === 6} delay={1.9}>
        allowed by the role
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Instance profile = the container that attaches an IAM role to EC2. The SDK fetches the role&apos;s temporary keys from the metadata service and refreshes them. No keys in code.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Permissions with no keys in the code',
  steps: [
    { caption: 'An app on EC2 must read a file from S3. The tempting shortcut: paste **access keys** into the code. Those keys leak through git, logs and backups, and keep working until someone revokes them.', duration: 12000 },
    { caption: 'Instead, create an **IAM role** that may read the `reports` bucket. A role has no permanent keys: whoever is allowed to use it receives short-lived ones.', duration: 10500 },
    { caption: 'EC2 cannot hold a role directly. You wrap it in an **instance profile**, a small container for one role, and attach that to the instance. The console creates one for you, with the same name as the role.', duration: 12500 },
    {
      caption: 'Now the code creates its S3 client with **no keys at all**.',
      duration: 7000,
      checkpoint: {
        prompt: 'The code has no keys. Where does the SDK get credentials from?',
        options: ['A keys file you copy onto the server', 'The instance metadata service, which hands out the role\'s temporary keys', 'S3 allows any EC2 instance by default'],
        answer: 1,
        explanation: 'On EC2 the SDK asks the instance metadata service, which returns temporary credentials for the role in the attached instance profile.',
      },
    },
    { caption: 'The SDK asks the **instance metadata service**, a local address only code on this instance can reach. It returns **temporary credentials** for the role in the profile.', duration: 12000 },
    { caption: 'Those keys expire after a few hours. AWS issues fresh ones before that, and the SDK picks them up by itself. A stolen copy soon stops working, and your app never handles rotation.', duration: 12000 },
    { caption: 'The SDK signs the `GetObject` request with the temporary keys. AWS checks the role\'s policy, and the read is **allowed**.', duration: 9500 },
    { caption: 'The interview answer: an instance profile attaches an IAM role to an EC2 instance. The SDK fetches the role\'s temporary credentials from the instance metadata service and refreshes them automatically, so the code holds no long-lived keys.', duration: 12500 },
  ],
  Scene,
});

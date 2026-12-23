'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app (orders role) info · KMS and its key accent · plaintext data in flight warning
 *   ciphertext muted · storage ink · denied / thief danger · audit log success
 */

const APP: [number, number] = [140, 300];
const KMS: [number, number] = [500, 300];
const DISK: [number, number] = [860, 300];
const ROGUE: [number, number] = [860, 560];

const POLICY = `{
  "Effect": "Allow",
  "Principal": {"AWS": "role/orders"},
  "Action": ["kms:Encrypt", "kms:Decrypt"]
}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const intro = s <= 1;
  const diagram = s >= 2 && s <= 7;

  return (
    <>
      <SceneTitle sub="the key stays inside; data goes to it">KMS: encryption keys you never hold</SceneTitle>

      {/* steps 0-1: the problem */}
      <NetNode kind="storage" x={300} y={330} size={110} label="disk" tone="ink" show={intro} />
      <Box x={320} y={500} w={400} h={64} label={s === 0 ? 'alice, card ending 4242' : 'x9Kq…7fz'} mono labelSize="sm" tone={s === 0 ? 'warning' : 'muted'} show={intro} />
      <NetNode kind="user" x={760} y={330} size={100} label="thief copies the disk" tone="danger" show={s === 0} delay={0.4} />
      <Travel key={`steal${s}`} path={[[360, 330], [690, 330]]} label="readable" size="xs" tone="danger" show={s === 0} delay={1} duration={1.6} />
      <Box x={760} y={330} w={200} h={70} label="key" sub="where does it live?" tone="accent" show={s === 1} delay={0.5} />
      <Arrow from={[455, 500]} to={[655, 345]} tone="accent" dashed label="unscrambles" show={s === 1} delay={0.9} />

      {/* the actors */}
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={100} label="app" sub="role: orders" tone="info" show={diagram} />
      <Box x={KMS[0]} y={KMS[1]} w={280} h={230} tone="accent" fill="soft" show={diagram} glow={s === 2} />
      <Label x={KMS[0]} y={KMS[1] - 85} size="sm" tone="accent" weight={650} show={diagram}>AWS KMS</Label>
      <Box x={KMS[0]} y={KMS[1] - 10} w={200} h={70} label="KMS key" sub="alias/orders-key" tone="accent" show={diagram} />
      <Label x={KMS[0]} y={KMS[1] + 75} size="xs" tone="muted" wrap={240} show={diagram}>key material never leaves</Label>
      <NetNode kind="storage" x={DISK[0]} y={DISK[1]} size={100} label="stored data" sub="S3 / disk" tone="ink" show={diagram} />
      <Arrow from={[APP[0] + 55, APP[1]]} to={[KMS[0] - 145, KMS[1]]} tone="muted" show={diagram} />
      <Arrow from={[KMS[0] + 145, KMS[1]]} to={[DISK[0] - 55, DISK[1]]} tone="muted" show={diagram && s <= 4} />

      {/* step 3: encrypt */}
      <Travel key={`enc-in${s}`} path={[[APP[0] + 55, APP[1] - 20], [KMS[0] - 100, KMS[1] - 20]]} label="card 4242" size="xs" tone="warning" absorb show={s === 3} delay={0.4} duration={1.4} />
      <Travel key={`enc-out${s}`} path={[[KMS[0] + 100, KMS[1] - 20], [DISK[0] - 55, DISK[1] - 20]]} label="x9Kq…" size="xs" tone="muted" absorb show={s === 3} delay={2} duration={1.4} />
      <Label x={KMS[0]} y={KMS[1] + 150} size="sm" tone="ink" show={s === 3} delay={2}>Encrypt: plaintext in, ciphertext out</Label>

      {/* step 4: decrypt, checked against the key policy */}
      <Travel key={`dec-in${s}`} path={[[APP[0] + 55, APP[1] + 20], [KMS[0] - 100, KMS[1] + 20]]} label="x9Kq…" size="xs" tone="muted" absorb show={s === 4} delay={0.4} duration={1.4} />
      <Travel key={`dec-out${s}`} path={[[KMS[0] - 100, KMS[1] - 30], [APP[0] + 55, APP[1] - 30]]} label="card 4242" size="xs" tone="warning" show={s === 4} delay={2.4} duration={1.4} />
      <CodeBlock code={POLICY} lang="json" x={60} y={470} w={660} title="key policy (on the key)" lineNumbers={false} highlight={s === 4 ? [3] : s === 5 ? [3, 4] : []} show={s >= 4 && s <= 5} delay={0.2} />

      {/* step 5: another role is refused */}
      <NetNode kind="server" x={ROGUE[0]} y={ROGUE[1]} size={90} label="analytics" sub="role: not in policy" tone="danger" show={s === 5} />
      <Travel key={`rogue${s}`} path={[[ROGUE[0] - 50, ROGUE[1] - 50], [KMS[0] + 120, KMS[1] + 90]]} label="Decrypt?" size="xs" tone="danger" show={s === 5} delay={0.4} duration={1.4} />
      <Label x={KMS[0] + 10} y={KMS[1] + 145} size="sm" tone="danger" show={s === 5} delay={1.9}>AccessDenied: still only ciphertext</Label>

      {/* step 6: every use is logged */}
      <Table
        x={150}
        y={480}
        colW={[240, 240, 200]}
        columns={['who', 'action', 'key']}
        rows={[
          ['role/orders', 'Encrypt', 'orders-key'],
          ['role/orders', 'Decrypt', 'orders-key'],
          ['role/analytics', 'Decrypt: denied', 'orders-key'],
        ]}
        highlightRows={{ 2: 'danger' }}
        label="CloudTrail log"
        show={s === 6}
        stagger={0.3}
      />

      {/* step 7: services do it for you */}
      <NetNode kind="storage" x={330} y={560} size={90} label="S3 bucket" sub="encrypt: orders-key" tone="ink" show={s === 7} />
      <NetNode kind="storage" x={670} y={560} size={90} label="EBS volume" sub="encrypt: orders-key" tone="ink" show={s === 7} delay={0.3} />
      <Arrow from={[360, 510]} to={[KMS[0] - 60, KMS[1] + 120]} tone="accent" dashed label="calls KMS for you" show={s === 7} delay={0.8} />
      <Arrow from={[640, 510]} to={[KMS[0] + 60, KMS[1] + 120]} tone="accent" dashed show={s === 7} delay={1} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 8} delay={0.2}>
        KMS keeps the key material inside; you send data to it by key ID. The key policy says who may use the key, CloudTrail logs every use, and S3 or EBS call KMS for you.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The key never leaves KMS',
  steps: [
    { caption: 'Customer data sits on a disk in plain form. Anyone who gets a copy of that disk can read every card number. Storing data unscrambled is the risk that **encryption at rest** removes.', duration: 10000 },
    { caption: '**Encryption** scrambles data with a secret value, a **key**; only the key turns it back. But now the key is the treasure. If it sits in a config file next to the data, a thief takes both.', duration: 11000 },
    { caption: '**AWS KMS** (Key Management Service) keeps keys for you. You get a **KMS key** with an ID such as `alias/orders-key`, but its **key material**, the secret bytes, never leaves KMS in readable form.', duration: 12000 },
    { caption: 'So the data goes to the key, not the key to the data. The app sends plaintext to KMS with `Encrypt`; KMS returns **ciphertext**, scrambled bytes that are safe to store anywhere.', duration: 11500 },
    { caption: 'To read it back, the app sends the ciphertext with `Decrypt`. KMS first checks the **key policy**, a JSON policy attached to the key, which allows `role/orders`. It is allowed, so the plaintext comes back.', duration: 13000 },
    {
      caption: 'Now an `analytics` role that can read the stored data, but is **not** in the key policy, calls `Decrypt`. KMS refuses. Reading the data needs storage access **and** permission to use the key.',
      duration: 13000,
      checkpoint: {
        prompt: 'An `analytics` role can read the stored ciphertext but is not allowed by the key policy. It calls `Decrypt`. What happens?',
        options: ['KMS decrypts it, because the role can read the data', 'KMS refuses, so the role sees only ciphertext', 'KMS sends the role the key so it can decrypt locally'],
        answer: 1,
        explanation: 'The key policy decides who may use the key. Without that permission the role only ever has scrambled bytes, and KMS never hands out key material.',
      },
    },
    { caption: 'Every call to the key, allowed or denied, is recorded in **CloudTrail**, the AWS audit log: who used which key and when. That makes "who decrypted this?" an answerable question.', duration: 11000 },
    { caption: 'For data at rest you rarely call KMS yourself. Turn on encryption for an S3 bucket or an EBS volume and pick a key; the service calls KMS on every write and read, and your code does not change.', duration: 12000 },
    { caption: 'The interview answer: KMS is the managed key service whose key material never leaves it. Apps or AWS services send data to KMS by key ID, a key policy controls who may use each key, and CloudTrail logs every use.', duration: 12500 },
  ],
  Scene,
});

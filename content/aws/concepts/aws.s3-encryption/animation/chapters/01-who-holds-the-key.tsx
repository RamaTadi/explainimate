'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   uploader / reader info · S3 ink · the key and whoever holds it accent
 *   object data in flight warning · denied / lost danger
 */

const LANE_X = 40;
const LANE_W = 920;
const LANE_H = 170;
const LANE_Y = [140, 330, 520];
const CLIENT_X = 210;
const S3_X = 520;
const HOLDER_X = 800;
const mid = (i: number) => LANE_Y[i]! + 80;

const LANES = [
  { title: 'SSE-S3', holder: 'S3 itself', sub: 'S3-managed key' },
  { title: 'SSE-KMS', holder: 'KMS', sub: 'your key policy' },
  { title: 'SSE-C', holder: 'you', sub: 'sent every request' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  // which lane is in focus at each step
  const focus = c.pick({ 0: -1, 1: 0, 2: 1, 4: 2 });
  const seen = (i: number) => s >= i + 1 || s === 0;

  return (
    <>
      <SceneTitle sub="same upload, three answers to: who holds the key?">S3 server-side encryption</SceneTitle>

      {LANES.map((l, i) => (
        <Swimlane key={l.title} x={LANE_X} y={LANE_Y[i]!} w={LANE_W} h={LANE_H} title={l.title} tone={focus === i ? 'accent' : 'ink'} active={focus === i} dim={lanes && focus !== -1 && focus !== i} show={lanes && seen(i)} />
      ))}
      {LANES.map((l, i) => (
        <NetNode key={`c${i}`} kind="client" x={CLIENT_X} y={mid(i)} size={76} label={i === 1 && s === 3 ? 'reader' : 'uploader'} tone={i === 1 && s === 3 ? 'danger' : 'info'} show={lanes && seen(i)} />
      ))}
      {LANES.map((l, i) => (
        <NetNode key={`s${i}`} kind="storage" x={S3_X} y={mid(i)} size={76} label="S3" tone="ink" show={lanes && seen(i)} />
      ))}
      {LANES.map((l, i) => (
        <Arrow key={`a${i}`} from={[CLIENT_X + 45, mid(i)]} to={[S3_X - 45, mid(i)]} tone="muted" show={lanes && seen(i)} />
      ))}

      {/* key holders */}
      <Box x={HOLDER_X} y={mid(0)} w={200} h={70} label="key: S3" sub={LANES[0]!.sub} tone="accent" glow={s === 1} show={lanes && seen(0)} delay={s === 1 ? 0.8 : 0} />
      <Box x={HOLDER_X} y={mid(1)} w={200} h={70} label="key: KMS" sub={LANES[1]!.sub} tone="accent" glow={s === 2} show={lanes && seen(1)} delay={s === 2 ? 0.8 : 0} />
      <Arrow from={[S3_X + 45, mid(1)]} to={[HOLDER_X - 105, mid(1)]} tone="accent" dashed show={lanes && seen(1)} delay={s === 2 ? 1 : 0} />
      <Box x={CLIENT_X + 150} y={mid(2) - 35} w={110} h={44} label="key" labelSize="sm" tone="accent" glow={s === 4} show={lanes && seen(2)} />
      <Label x={HOLDER_X} y={mid(2)} size="sm" tone={s === 4 ? 'danger' : 'muted'} wrap={220} show={lanes && seen(2)} delay={s === 4 ? 2.6 : 0}>S3 keeps no copy of the key</Label>

      {/* uploads travelling in each lane */}
      <Travel key={`u0-${s}`} path={[[CLIENT_X + 45, mid(0) - 18], [S3_X - 45, mid(0) - 18]]} label="data" size="xs" tone="warning" absorb show={s === 1} delay={0.3} duration={1.2} />
      <Travel key={`u1-${s}`} path={[[CLIENT_X + 45, mid(1) - 18], [S3_X - 45, mid(1) - 18]]} label="data" size="xs" tone="warning" absorb show={s === 2} delay={0.3} duration={1.2} />
      <Travel key={`k1-${s}`} path={[[S3_X + 45, mid(1) - 18], [HOLDER_X - 105, mid(1) - 18]]} label="use key?" size="xs" tone="accent" absorb show={s === 2} delay={1.6} duration={1.2} />
      <Travel key={`u2-${s}`} path={[[CLIENT_X + 45, mid(2) - 18], [S3_X - 45, mid(2) - 18]]} label="data + key" size="xs" tone="warning" absorb show={s === 4} delay={0.3} duration={1.4} />

      {/* step 3: reader with s3:GetObject but no kms:Decrypt */}
      <Travel key={`r1-${s}`} path={[[CLIENT_X + 45, mid(1) + 18], [S3_X - 45, mid(1) + 18]]} label="GetObject" size="xs" tone="info" absorb show={s === 3} delay={0.3} duration={1.2} />
      <Travel key={`r2-${s}`} path={[[S3_X + 45, mid(1) + 18], [HOLDER_X - 105, mid(1) + 18]]} label="Decrypt?" size="xs" tone="danger" absorb show={s === 3} delay={1.6} duration={1.2} />
      <Label x={720} y={mid(1) + 62} size="sm" tone="danger" show={s === 3} delay={2.8}>AccessDenied: no kms:Decrypt</Label>

      {/* step 5: summary */}
      <Table
        x={60}
        y={200}
        colW={[160, 190, 300, 230]}
        columns={['type', 'key held by', 'reader needs', 'audit']}
        rows={[
          ['SSE-S3', 'S3', 's3:GetObject', 'no key log'],
          ['SSE-KMS', 'KMS (you)', 'GetObject + Decrypt', 'CloudTrail'],
          ['SSE-C', 'you', 'GetObject + key', 'yours to build'],
        ]}
        rowH={70}
        highlightRows={{ 1: 'accent' }}
        show={s === 5}
        stagger={0.3}
      />
      <Label x={500} y={560} size="sm" tone="ink" wrap={820} show={s === 5} delay={1.2}>
        Default: SSE-S3. Sensitive data: SSE-KMS. Key must never be with AWS: SSE-C or encrypt before upload.
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        All three encrypt on the server. They differ in who holds the key: S3, a KMS key you control, or you.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who holds the key?',
  steps: [
    { caption: 'S3 can encrypt every object as it stores it: **server-side encryption (SSE)**. You upload plain data; S3 scrambles it on the way to disk. There are three kinds, and they differ in one thing: **who holds the key**.', duration: 12000 },
    { caption: '**SSE-S3**: S3 creates and manages the key itself. No setup, no extra cost, and it is the default. But anyone allowed to read the object gets plain data, so it guards against stolen disks, not wrong permissions.', duration: 13000 },
    { caption: '**SSE-KMS**: S3 asks KMS to protect the object with a KMS key **you** chose. You control that key\'s policy and rotation, and every use of it is logged in CloudTrail.', duration: 11500 },
    {
      caption: 'A reader has `s3:GetObject` on the bucket but no `kms:Decrypt` on the key. S3 cannot unlock the object for them, so the read is denied. Reading needs **both** permissions.',
      duration: 12500,
      checkpoint: {
        prompt: 'An object is stored with SSE-KMS. A reader has `s3:GetObject` but no `kms:Decrypt` on the key. What do they get?',
        options: ['The plain object', 'The scrambled bytes', 'An access denied error'],
        answer: 2,
        explanation: 'S3 must use the KMS key on the reader\'s behalf, and KMS refuses. The request fails with access denied, so a bucket permission mistake alone does not leak the data.',
      },
    },
    { caption: '**SSE-C**: you send your own key with every upload and download, over HTTPS. S3 encrypts with it and then forgets it. Lose the key and the object can never be read again.', duration: 11500 },
    { caption: 'Side by side: SSE-S3 is the zero-effort default; **SSE-KMS** adds control, a second permission and an audit trail, which is the usual choice for sensitive data; SSE-C keeps the key entirely with you.', duration: 12500 },
    { caption: 'The interview answer: all three encrypt on the server and differ only in who holds the key. SSE-S3 is managed by S3; SSE-KMS uses a KMS key you control, needs kms:Decrypt and is logged; SSE-C uses a key you send each time.', duration: 13000 },
  ],
  Scene,
});

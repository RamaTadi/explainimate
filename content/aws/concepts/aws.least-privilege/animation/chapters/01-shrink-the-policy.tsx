'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   permission granted but unused warning · permission the app uses success
 *   attacker / bug danger · permission not granted faint · the app's role accent
 */

const BROAD = `{"Effect": "Allow",
 "Action": "s3:*",
 "Resource": "*"}`;
const NARROW = `{"Effect": "Allow",
 "Action": "s3:GetObject",
 "Resource":
   "arn:aws:s3:::reports/*"}`;

const BUCKETS = ['reports', 'backups', 'customers'];
const ACTIONS = ['read', 'write', 'delete'];
const GX = 610; // first column center
const GY = 300; // first row center
const CW = 130;
const RH = 90;
const cx = (a: number) => GX + a * CW;
const cy = (b: number) => GY + b * RH;
const APP: [number, number] = [180, 560];
const BAD: [number, number] = [400, 630];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const narrow = s >= 3;
  const grid = s <= 4;

  const cellTone = (b: number, a: number): Tone => {
    const used = b === 0 && a === 0;
    if (s === 2 && b === 2 && a === 2) return 'danger';
    if (narrow) return used ? 'success' : 'faint';
    if (s >= 1 && used) return 'success';
    return 'warning';
  };

  return (
    <>
      <SceneTitle sub="only what the job needs">Least privilege</SceneTitle>

      <CodeBlock key={narrow ? 'n' : 'b'} x={40} y={150} w={470} lang="json" code={narrow ? NARROW : BROAD} title="app role policy" highlight={s === 0 ? [2, 3] : s === 3 ? [2, 3, 4] : []} highlightTone={narrow ? 'success' : 'warning'} show={grid} />

      {/* the permission grid: what this role can do */}
      <Label x={GX + CW} y={175} size="sm" tone="muted" show={grid}>
        what the role may do
      </Label>
      {ACTIONS.map((a, i) => (
        <Label key={a} x={cx(i)} y={225} size="xs" tone="muted" mono show={grid}>
          {a}
        </Label>
      ))}
      {BUCKETS.map((b, bi) =>
        ACTIONS.map((a, ai) => (
          <Box key={`${b}-${a}`} x={cx(ai)} y={cy(bi)} w={118} h={74} label={ai === 0 ? b : ''} labelSize="xs" mono tone={cellTone(bi, ai)} fill={cellTone(bi, ai) === 'faint' ? 'none' : 'soft'} dashed={cellTone(bi, ai) === 'faint'} delay={s === 0 ? 0.3 + (bi * 3 + ai) * 0.08 : 0} glow={(s === 4 && bi === 0 && ai === 0) || (s === 2 && bi === 2 && ai === 2)} glowTone={s === 2 ? 'danger' : 'success'} show={grid} />
        )),
      )}
      <Label x={GX + CW} y={cy(2) + 70} size="xs" tone="muted" show={grid}>
        bucket (rows) × action (columns)
      </Label>

      {/* the app */}
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={100} label="report app" tone="accent" show={grid && s >= 1} />
      {(s === 1 || s === 4) && <Travel key={`use-${s}`} path={[[APP[0] + 55, APP[1] - 20], [cx(0) - 65, cy(0)]]} label="read report" size="xs" tone="success" absorb delay={0.5} duration={1.6} />}
      <Label x={APP[0]} y={440} size="sm" tone="muted" wrap={300} show={s === 1} delay={2.2}>
        uses 1 of 9 permissions
      </Label>

      {/* step 2: leak / bug uses an unused permission */}
      <NetNode kind="user" x={BAD[0]} y={BAD[1]} size={80} label="leaked key" tone="danger" show={s === 2 || s === 4} />
      {(s === 2 || s === 4) && (
        <Travel key={`bad-${s}`} path={[[BAD[0] + 45, BAD[1]], [cx(2), BAD[1]], [cx(2), cy(2) + 40]]} label="delete" size="xs" tone="danger" until={s === 4 ? 0.8 : 1} absorb={s === 2} delay={s === 4 ? 2.4 : 0.5} duration={1.6} />
      )}
      <Label x={cx(2) + 10} y={cy(2) - 56} size="xs" tone="danger" weight={650} show={s === 2} delay={2.2}>
        allowed!
      </Label>
      <Label x={cx(1)} y={BAD[1] + 45} size="sm" tone="danger" weight={650} show={s === 4} delay={3.8}>
        denied
      </Label>
      <Label x={APP[0]} y={440} size="sm" tone="success" weight={650} show={s === 4} delay={2.2}>
        still works
      </Label>

      {/* step 6: summary */}
      <Table
        x={60}
        y={190}
        columns={['', 's3:* on *', 'GetObject on reports']}
        colW={[260, 280, 340]}
        rowH={68}
        rows={[
          ['app works?', 'yes', 'yes'],
          ['leak can delete?', 'everything', 'nothing'],
          ['blast radius', 'every bucket', 'one bucket, read only'],
        ]}
        highlightCols={{ 1: 'warning', 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Every permission you grant is one an attacker or a bug can use.
      </Label>
      {s === 5 && (
        <>
          <Box x={500} y={250} w={760} h={70} label="1. find what the app really calls" labelSize="sm" tone="ink" fill="surface" />
          <Box x={500} y={340} w={760} h={70} label="2. grant just those actions on just those resources" labelSize="sm" tone="success" fill="soft" delay={0.6} />
          <Box x={500} y={430} w={760} h={70} label='3. on a real "access denied", add that one permission' labelSize="sm" tone="ink" fill="surface" delay={1.2} />
          <Box x={500} y={520} w={760} h={70} label="4. review again later: needs drift" labelSize="sm" tone="ink" fill="surface" delay={1.8} />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Shrink the policy',
  steps: [
    {
      caption: 'A report app needs to read files from the `reports` bucket. To get it working fast, its role gets `s3:*` on `*`: **every** S3 action on **every** resource. The grid shows what the role may now do: all of it.',
      duration: 12500,
    },
    {
      caption: 'The app only ever does one thing: read from `reports`. One square out of nine is used. The other eight are open doors that nothing needs.',
      duration: 9500,
    },
    {
      caption: 'Then the app\'s key leaks, or a bug sends a delete to the wrong bucket. AWS checks the policy, finds `s3:*`, and **allows** deleting files in `customers`. The damage reaches as far as the permissions do.',
      duration: 12000,
    },
    {
      caption: '**Least privilege**: grant only what the job needs. The policy shrinks to `s3:GetObject` (read a file) on `reports/*`, every file in that one bucket. Eight squares go dark.',
      duration: 11500,
    },
    {
      caption: 'The app reads its report exactly as before. The leaked key tries the same delete and is now **denied**, because nothing allows it. Same app, far smaller **blast radius** (how much one failure can damage).',
      duration: 12500,
      checkpoint: {
        prompt: 'After the policy shrinks to GetObject on reports/*, the app reads a report and the leaked key tries to delete a file in customers. What happens?',
        options: ['Both are denied', 'The read works, the delete is denied', 'Both still work'],
        answer: 1,
        explanation: 'The read matches the one Allow left. The delete matches nothing, so it gets an implicit deny.',
      },
    },
    {
      caption: 'How to find the minimum: check what the app really calls, grant just that, and add a permission only when a legitimate call fails. Review again later. The cost is some effort and testing; a missed action breaks a feature.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: least privilege means only the actions and resources an identity needs. The app works the same, but a leaked key or a bug can do far less harm.',
      duration: 10000,
    },
  ],
  Scene,
});

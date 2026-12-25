'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   root key warning · attacker danger · the safe (locked away) info
 *   limited daily key accent · door that opens success · door that stays shut faint
 */

const DOORS = ['S3 files', 'EC2 servers', 'IAM users', 'billing', 'close account'];
const DOOR_Y = 520;
const doorX = (i: number) => 140 + i * 180;
const KEY: [number, number] = [170, 270];
const SAFE: [number, number] = [500, 270];
const DAILY: [number, number] = [830, 270];
const DAILY_OPENS = [0, 1];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const doorsView = s <= 2 || s === 4;

  const doorTone = (i: number): Tone => {
    if (s === 0 || s === 2) return 'success';
    if (s === 1) return 'danger';
    if (s === 4) return DAILY_OPENS.includes(i) ? 'success' : 'faint';
    return 'faint';
  };

  return (
    <>
      <SceneTitle sub="one key that opens every door">The root user</SceneTitle>

      {/* the doors of the account */}
      {DOORS.map((d, i) => (
        <Box key={d} x={doorX(i)} y={DOOR_Y} w={168} h={84} label={d} labelSize="sm" tone={doorTone(i)} fill="soft" show={doorsView} delay={s === 0 ? 0.3 + i * 0.25 : 0} />
      ))}
      <Label x={500} y={DOOR_Y - 80} size="sm" tone="muted" show={doorsView}>
        everything in the AWS account
      </Label>

      {/* the root key */}
      <Box x={KEY[0]} y={KEY[1]} w={260} h={90} label="root user" sub="email + password" labelSize="md" tone="warning" fill="soft" glow={s === 0} glowTone="warning" show={s <= 2} />
      {s === 0 && DOORS.map((d, i) => <Travel key={`open-${d}`} path={[[KEY[0], KEY[1] + 50], [doorX(i), DOOR_Y - 45]]} label="key" size="xs" tone="warning" absorb delay={1.6 + i * 0.3} duration={1} />)}

      {/* step 1: the password leaks */}
      <NetNode kind="user" x={DAILY[0]} y={DAILY[1]} size={100} label="attacker" tone="danger" show={s === 1 || s === 2} />
      {s === 1 && <Travel key="leak" path={[[KEY[0] + 130, KEY[1]], [DAILY[0] - 60, DAILY[1]]]} label="stolen password" size="xs" tone="danger" absorb delay={0.4} duration={1.6} />}
      <Label x={500} y={680} size="sm" tone="danger" weight={650} wrap={860} show={s === 1} delay={2.2}>
        Whoever holds the root password owns the whole account.
      </Label>

      {/* step 2: a policy cannot fence root in */}
      <Box x={SAFE[0]} y={SAFE[1]} w={220} h={70} label="IAM policy" sub='Deny "*"' labelSize="sm" mono tone="info" fill="none" show={s === 2} />
      {s === 2 && <Travel key="fence" path={[[SAFE[0] - 110, SAFE[1]], [KEY[0] + 135, KEY[1]]]} label="limit root?" size="xs" tone="info" until={0.6} delay={0.4} duration={1.2} />}
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 2} delay={1.8}>
        IAM policies do not apply to root: every door stays open.
      </Label>

      {/* step 3: lock it away */}
      <Box x={SAFE[0]} y={380} w={440} h={300} label="" tone="info" fill="soft" dashed show={s === 3} tag="locked away" />
      {s === 3 && <Travel key="lock" path={[[KEY[0], KEY[1]], [SAFE[0], 290]]} label="root user" size="sm" tone="warning" delay={0.3} duration={1.4} />}
      <Label x={SAFE[0]} y={360} size="sm" tone="ink" show={s === 3} delay={1.8}>
        ✓ MFA turned on
      </Label>
      <Label x={SAFE[0]} y={420} size="sm" tone="ink" show={s === 3} delay={2.3}>
        ✓ no access keys
      </Label>
      <Label x={SAFE[0]} y={480} size="sm" tone="ink" show={s === 3} delay={2.8}>
        ✓ only for rare account tasks
      </Label>
      <Label x={SAFE[0]} y={600} size="sm" tone="muted" wrap={760} show={s === 3} delay={3.3}>
        MFA: a second proof, such as a code from your phone.
      </Label>

      {/* step 4: the daily key */}
      <Box x={SAFE[0]} y={260} w={200} h={70} label="root user" sub="in the safe" labelSize="sm" tone="info" fill="none" dashed show={s === 4} />
      <Box x={DAILY[0]} y={DAILY[1]} w={240} h={90} label="anna-dev" sub="IAM user: limited policy" labelSize="md" tone="accent" fill="soft" glow={s === 4} show={s === 4} />
      {s === 4 && DAILY_OPENS.map((i) => <Travel key={`daily-${i}`} path={[[DAILY[0], DAILY[1] + 50], [doorX(i), DOOR_Y - 45]]} label="key" size="xs" tone="accent" absorb delay={0.8 + i * 0.4} duration={1.4} />)}
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 4} delay={2.4}>
        A leaked daily key reaches only two doors, and it can be revoked.
      </Label>

      {/* step 5: summary */}
      <Table
        x={50}
        y={190}
        columns={['', 'root user', 'IAM user or role']}
        colW={[240, 290, 370]}
        rowH={68}
        rows={[
          ['power', 'everything', 'what its policy allows'],
          ['limited by IAM?', 'no', 'yes'],
          ['used for', 'rare account tasks', 'all daily work'],
          ['protect with', 'MFA, no keys, safe', 'least privilege'],
        ]}
        highlightCols={{ 1: 'warning', 2: 'accent' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'The master key',
  steps: [
    {
      caption: 'Opening an AWS account creates the **root user**: you sign in with the sign-up email and password. Root is a master key. It opens every door in the account, including billing and closing the account.',
      duration: 12000,
    },
    {
      caption: 'Now imagine the root password leaks, perhaps through a reused password or a phishing email. The attacker holds the master key and every door opens for them too.',
      duration: 10500,
    },
    {
      caption: 'Can you limit root by attaching a policy that denies everything? No. **IAM policies do not apply to the root user**, so there is no way to fence it in after the fact.',
      duration: 11000,
      checkpoint: {
        prompt: 'The root password has leaked. Can you attach an IAM policy that stops root from deleting your servers?',
        options: ['Yes, a Deny policy blocks it', 'No, IAM policies cannot restrict root', 'Only if the policy is attached to the servers'],
        answer: 1,
        explanation: 'Root sits above IAM permission policies. The only defences are keeping its credentials safe (MFA, strong password) and changing them if they leak.',
      },
    },
    {
      caption: 'So the master key goes into a safe. Turn on **MFA** (multi-factor authentication: a second proof such as a code from your phone), create **no access keys** for root, and use it only for the rare tasks that need it.',
      duration: 12500,
    },
    {
      caption: 'Daily work uses a separate IAM identity with a **limited** key. Anna\'s key opens only S3 and EC2. If it leaks, the damage stops at two doors, and an admin can delete or shrink it.',
      duration: 11500,
    },
    {
      caption: 'The interview answer: root has unlimited power and cannot be restricted by policies. Protect it with MFA and no access keys, keep it for rare account tasks, and do all daily work as IAM users or roles with limited permissions.',
      duration: 12000,
    },
  ],
  Scene,
});

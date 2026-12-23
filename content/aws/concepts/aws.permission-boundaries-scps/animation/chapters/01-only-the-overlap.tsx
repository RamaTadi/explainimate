'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   identity policy (grants) info · permission boundary (one role's ceiling) warning
 *   SCP (account-wide ceiling) success · allowed action accent · blocked action danger
 * Actions and regions are illustrative.
 */

type Rect = { x1: number; y1: number; x2: number; y2: number };
const SCP: Rect = { x1: 70, y1: 170, x2: 610, y2: 640 };
const BOUND: Rect = { x1: 290, y1: 220, x2: 820, y2: 560 };
const IDP: Rect = { x1: 410, y1: 290, x2: 950, y2: 690 };
const box = (r: Rect) => ({ x: (r.x1 + r.x2) / 2, y: (r.y1 + r.y2) / 2, w: r.x2 - r.x1, h: r.y2 - r.y1 });

type Chip = { id: string; x: number; y: number; idp: boolean; bound: boolean; scp: boolean };
const CHIPS: Chip[] = [
  { id: 's3:GetObject', x: 515, y: 425, idp: true, bound: true, scp: true },
  { id: 'iam:CreateUser', x: 715, y: 360, idp: true, bound: true, scp: false },
  { id: 'dynamodb:Query', x: 515, y: 605, idp: true, bound: false, scp: true },
  { id: 'ec2:*', x: 830, y: 630, idp: true, bound: false, scp: false },
  { id: 'sqs:SendMessage', x: 300, y: 330, idp: false, bound: true, scp: true },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const venn = s <= 3;
  const showScp = s >= 1 && venn;
  const showBound = s >= 2 && venn;

  const chipState = (k: Chip): { tone: Tone; opacity: number } => {
    if (s === 0) return k.idp ? { tone: 'info', opacity: 1 } : { tone: 'info', opacity: 0 };
    const blocked = !k.idp || !k.scp || (s >= 2 && !k.bound);
    if (s >= 3) return k.idp && k.scp && k.bound ? { tone: 'accent', opacity: 1 } : { tone: 'danger', opacity: 0.4 };
    return blocked ? { tone: 'danger', opacity: 0.45 } : { tone: 'info', opacity: 1 };
  };

  return (
    <>
      <SceneTitle sub="policies grant; SCPs and boundaries only cap">SCPs and permission boundaries</SceneTitle>

      {/* the three sets */}
      <Box {...box(SCP)} tone="success" fill="none" strokeWidth="bold" show={showScp} />
      <Label x={SCP.x1 + 20} y={SCP.y1 + 28} size="sm" tone="success" anchor="start" weight={650} show={showScp}>SCP: account ceiling</Label>
      <Box {...box(BOUND)} tone="warning" fill="none" strokeWidth="bold" dashed show={showBound} />
      <Label x={BOUND.x2 - 20} y={BOUND.y1 + 28} size="sm" tone="warning" anchor="end" weight={650} show={showBound}>boundary: role ceiling</Label>
      <Box {...box(IDP)} tone="info" fill="none" strokeWidth="bold" show={venn} />
      <Label x={IDP.x2 - 20} y={IDP.y2 - 24} size="sm" tone="info" anchor="end" weight={650} show={venn}>identity policy: grants</Label>

      {/* the overlap */}
      <Box x={515} y={425} w={200} h={270} tone="accent" fill="soft" opacity={0.6} glow show={s === 3} />

      {CHIPS.map((k) => {
        const st = chipState(k);
        return (
          <Box key={k.id} x={k.x} y={k.y} w={190} h={44} label={k.id} mono labelSize="xs" tone={st.tone} glow={s === 3 && st.tone === 'accent'} opacity={st.opacity} show={venn && (k.idp || s >= 1)} delay={k.idp ? 0 : 0.6} />
        );
      })}
      <Label x={240} y={380} size="xs" tone="muted" show={s === 1} delay={1}>inside, but nothing grants it</Label>

      {/* step 4: delegation with a boundary */}
      <NetNode kind="user" x={160} y={330} size={90} label="developer" sub="may create roles" tone="info" show={s === 4} />
      <Arrow from={[215, 330]} to={[455, 330]} tone="muted" label="creates" show={s === 4} delay={0.4} />
      <NetNode kind="function" x={520} y={330} size={90} label="role for a Lambda" sub="policy: AdministratorAccess" tone="info" show={s === 4} delay={0.6} />
      <Box x={520} y={370} w={380} h={230} tone="warning" fill="none" dashed show={s === 4} delay={1.2} />
      <Label x={520} y={225} size="sm" tone="warning" show={s === 4} delay={1.2}>boundary required</Label>
      <Label x={845} y={370} size="sm" tone="accent" wrap={250} show={s === 4} delay={1.8}>can never exceed the boundary: no privilege escalation</Label>

      {/* step 5: SCP guardrail across accounts */}
      <Box x={500} y={240} w={300} h={64} label="organization" tone="success" show={s === 5} />
      {[0, 1, 2].map((i) => (
        <Box key={`acct${i}`} x={200 + i * 300} y={430} w={230} h={90} label={`account ${i + 1}`} sub="admins included" tone="ink" show={s === 5} delay={0.3 + i * 0.2} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={`ga${i}`} from={[500, 275]} to={[200 + i * 300, 383]} tone="success" show={s === 5} delay={0.8} />
      ))}
      <Label x={500} y={570} size="sm" tone="success" wrap={760} show={s === 5} delay={1.2}>SCP: Deny cloudtrail:StopLogging, applies in every account</Label>

      {/* step 6: comparison */}
      <Table
        x={60}
        y={210}
        colW={[250, 240, 140, 250]}
        columns={['', 'attached to', 'grants?', 'caps']}
        rows={[
          ['identity policy', 'user / role', 'yes', '-'],
          ['boundary', 'one user / role', 'no', 'that identity'],
          ['SCP', 'account / OU', 'no', 'whole account'],
        ]}
        rowH={70}
        show={s === 6}
        stagger={0.3}
      />
      <Label x={500} y={560} size="sm" wrap={820} show={s === 6} delay={1}>allowed = identity ∩ boundary ∩ SCP, and any explicit Deny wins</Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Identity policies grant; SCPs cap whole accounts and boundaries cap one role. Only the overlap of all three is allowed.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Only the overlap is allowed',
  steps: [
    { caption: 'A role\'s **identity policy**, the IAM policy attached to it, grants four actions. You might expect the role can do all four. Two more kinds of policy can say otherwise.', duration: 10000 },
    { caption: 'A **service control policy (SCP)**, set in AWS Organizations, is a ceiling for every identity in the account. `iam:CreateUser` and `ec2:*` fall outside it, so they are blocked. `sqs:SendMessage` is inside, but nothing grants it: a ceiling never grants.', duration: 15000 },
    { caption: 'A **permission boundary** is a policy attached to this one role as its ceiling. `dynamodb:Query` is outside the boundary, so it is blocked too, even though the SCP and the identity policy both allow it.', duration: 13000 },
    {
      caption: 'Only actions in **all three** survive: here just `s3:GetObject`. Effective permission is the **overlap** of identity policy, boundary and SCP, and an explicit `Deny` anywhere still wins.',
      duration: 13500,
      notes: 'This is the rule for identity-based access. Resource-based policies (for example a bucket policy) add their own evaluation step, covered in the policy evaluation concept.',
      checkpoint: {
        prompt: 'Which of these actions can the role actually perform?',
        options: ['All four the identity policy grants', 's3:GetObject only', 's3:GetObject and sqs:SendMessage'],
        answer: 1,
        explanation: 'An action needs a grant and must be inside both ceilings. Only s3:GetObject is in all three; sqs:SendMessage is inside the ceilings but never granted.',
      },
    },
    { caption: 'Why boundaries exist: **safe delegation**. Developers may create roles for their Lambda functions only if they attach your boundary. Even if they give the role admin rights, it can never exceed the boundary, so nobody escalates their own power.', duration: 14500 },
    { caption: 'Why SCPs exist: **guardrails for whole accounts**. One SCP on the organization, such as "deny stopping CloudTrail", holds in every member account, even for the admins inside them, who cannot remove it.', duration: 13000 },
    { caption: 'Side by side: identity policies grant; boundaries and SCPs only cap, one for a single user or role, the other for entire accounts. "My policy allows it but I get AccessDenied" usually means a ceiling.', duration: 12500 },
    { caption: 'The interview answer: identity policies grant, SCPs cap every identity in an account, permission boundaries cap one role. A request succeeds only if all three allow it and no explicit deny matches.', duration: 12500 },
  ],
  Scene,
});

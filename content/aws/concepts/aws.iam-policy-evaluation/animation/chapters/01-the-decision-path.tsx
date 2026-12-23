'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   gate 1 explicit deny danger · gate 2 ceiling (boundary) warning · gate 3 grant (Allow) info
 *   request in flight accent · final allow success · implicit deny faint
 */

const FY = 440; // flow row
const START_X = 70;
const GATES = [
  { x: 220, label: 'explicit Deny?', sub: 'in any policy', tone: 'danger' as Tone },
  { x: 460, label: 'ceiling allows?', sub: 'boundary, SCP', tone: 'warning' as Tone },
  { x: 700, label: 'any Allow?', sub: 'identity or resource', tone: 'info' as Tone },
];
const ALLOW_X = 905;
const DENY_Y = 610;

// request -> the gate it stops at (3 = passes all)
type Req = { action: string; stop: 0 | 1 | 2 | 3; why: string };
const REQS: Record<number, Req> = {
  1: { action: 's3:GetObject', stop: 3, why: 'allowed' },
  2: { action: 's3:DeleteBucket', stop: 0, why: 'explicit deny' },
  3: { action: 'ec2:RunInstances', stop: 1, why: 'above the ceiling' },
  4: { action: 'dynamodb:GetItem', stop: 2, why: 'implicit deny' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const r = REQS[s];
  const flow = s <= 4;

  // path through the gates, then out to the verdict
  const path = (stop: number): [number, number][] => {
    const pts: [number, number][] = [[START_X, FY]];
    if (stop === 3) return [...pts, [ALLOW_X - 70, FY]];
    return [...pts, [GATES[stop]!.x, FY], [GATES[stop]!.x, DENY_Y - 30]];
  };

  return (
    <>
      <SceneTitle sub="deny first, then ceilings, then grants">How AWS decides a request</SceneTitle>

      {/* the role's policies */}
      <Box x={280} y={205} w={430} h={84} label="identity policy" sub="Allow s3:*, ec2:*   Deny s3:DeleteBucket" labelSize="sm" tone="info" fill="soft" show={flow} />
      <Box x={735} y={205} w={400} h={84} label="permissions boundary" sub="Allow s3:*, dynamodb:*   (ceiling)" labelSize="sm" tone="warning" fill="soft" show={flow} delay={s === 0 ? 0.6 : 0} />

      {/* the flowchart */}
      <Label x={START_X} y={FY - 46} size="xs" tone="muted" show={flow}>
        start: deny
      </Label>
      {GATES.map((g, i) => (
        <Box key={g.label} x={g.x} y={FY} w={200} h={96} label={g.label} sub={g.sub} labelSize="sm" tone={g.tone} fill="soft" glow={r ? r.stop === i : false} glowTone={g.tone} show={flow} delay={s === 0 ? 1 + i * 0.4 : 0} />
      ))}
      {GATES.map((g, i) => (
        <Arrow key={`next-${g.label}`} from={[g.x + 100, FY]} to={[i < 2 ? GATES[i + 1]!.x - 100 : ALLOW_X - 70, FY]} tone="muted" label={i === 0 ? 'no' : 'yes'} labelSize="xs" show={flow} delay={s === 0 ? 1.2 + i * 0.4 : 0} />
      ))}
      {GATES.map((g, i) => (
        <Arrow key={`out-${g.label}`} from={[g.x, FY + 48]} to={[g.x, DENY_Y - 30]} tone="muted" label={i === 0 ? 'yes' : 'no'} labelSize="xs" show={flow} delay={s === 0 ? 1.4 + i * 0.4 : 0} />
      ))}
      {GATES.map((g, i) => (
        <Box key={`deny-${g.label}`} x={g.x} y={DENY_Y} w={180} h={56} label={i === 2 ? 'implicit DENY' : 'DENY'} labelSize="sm" tone={r && r.stop === i ? 'danger' : 'faint'} fill={r && r.stop === i ? 'soft' : 'none'} show={flow} delay={s === 0 ? 1.6 + i * 0.4 : 0} />
      ))}
      <Box x={ALLOW_X} y={FY} w={140} h={70} label="ALLOW" labelSize="sm" tone={r && r.stop === 3 ? 'success' : 'faint'} fill={r && r.stop === 3 ? 'soft' : 'none'} glow={r?.stop === 3} glowTone="success" show={flow} />

      {/* the request walking the path */}
      {r && <Box key={`rq-${s}`} x={START_X + 90} y={330} w={260} h={50} label={r.action} labelSize="sm" mono tone="accent" fill="none" tag="request" />}
      {r && <Travel key={`go-${s}`} path={path(r.stop)} label={r.action.split(':')[0]} size="xs" tone="accent" absorb delay={0.6} duration={r.stop === 3 ? 2.6 : 1.2 + r.stop * 0.8} />}
      {r && (
        <Label key={`why-${s}`} x={500} y={700} size="sm" tone={r.stop === 3 ? 'success' : 'danger'} weight={650} delay={r.stop === 3 ? 3.4 : 2 + r.stop * 0.8}>
          {`${r.action}: ${r.why}`}
        </Label>
      )}

      {/* step 5: effective permissions */}
      <Table
        x={55}
        y={180}
        columns={['action', 'identity grants?', 'boundary allows?', 'result']}
        colW={[260, 230, 230, 170]}
        rowH={64}
        rows={[
          ['s3', 'yes', 'yes', 'allowed'],
          ['ec2', 'yes', 'no', 'denied'],
          ['dynamodb', 'no', 'yes', 'denied'],
          ['s3:DeleteBucket', 'Deny', 'yes', 'denied'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning', 2: 'faint', 3: 'danger' }}
        show={s === 5}
      />
      <Label x={500} y={560} size="sm" tone="ink" wrap={860} show={s === 5} delay={0.8}>
        Effective permissions = what is granted AND under every ceiling, minus any Deny.
      </Label>

      {/* step 6: the rule */}
      {s === 6 &&
        ['1. start at deny', '2. any explicit Deny wins', '3. every ceiling must allow', '4. something must grant it'].map((t, i) => (
          <Box key={t} x={500} y={220 + i * 95} w={620} h={70} label={t} labelSize="md" tone={(['faint', 'danger', 'warning', 'info'] as Tone[])[i]} fill="soft" delay={0.3 + i * 0.5} />
        ))}
    </>
  );
}

export default defineChapter({
  title: 'The decision path',
  steps: [
    {
      caption: 'A developer role has two policies. Its **identity policy** grants S3 and EC2 and denies deleting buckets. Its **permissions boundary** is a ceiling: the most the role may ever do, here S3 and DynamoDB. A boundary grants nothing by itself. Every request walks the same path, starting at deny.',
      duration: 15000,
    },
    {
      caption: '`s3:GetObject` (read a file). No Deny matches. The boundary allows S3. The identity policy grants it. It reaches **ALLOW**.',
      duration: 10000,
    },
    {
      caption: '`s3:DeleteBucket`. The first check finds an **explicit Deny** in the identity policy, and the request stops right there. The broad `s3:*` Allow never gets a say: **a Deny always wins**.',
      duration: 11500,
    },
    {
      caption: '`ec2:RunInstances` (start a server). No Deny. The identity policy grants EC2, but the boundary ceiling only covers S3 and DynamoDB, so the request is **denied at the ceiling**.',
      duration: 11500,
      checkpoint: {
        prompt: 'The identity policy allows ec2:*, the boundary allows only s3:* and dynamodb:*. Is ec2:RunInstances allowed?',
        options: ['Yes: the identity policy allows it', 'No: it is above the boundary ceiling', 'Only if no Deny matches'],
        answer: 1,
        explanation: 'A permissions boundary caps what the role can do. An Allow outside the boundary has no effect.',
      },
    },
    {
      caption: '`dynamodb:GetItem` (read a database item). No Deny, and the boundary allows DynamoDB. But nothing **grants** it: the identity policy never mentions DynamoDB. A ceiling is not a grant, so this is an **implicit deny**.',
      duration: 13000,
    },
    {
      caption: 'Put together, the role\'s **effective permissions** are the overlap: granted by a policy **and** under every ceiling, minus any explicit Deny. Here that is S3 only, without deleting buckets.',
      duration: 11500,
    },
    {
      caption: 'The interview answer: start at deny; an explicit Deny anywhere wins; every ceiling (permissions boundary, or an SCP, the organization-level ceiling for a whole account) must allow it; then an identity or resource policy must grant it. Debug "access denied" in the same order.',
      duration: 14000,
      notes: 'Simplified to the checks that matter for reasoning. Real evaluation also includes session policies (another ceiling) and a few special cases, such as resource-based policies that name a user directly, and cross-account requests needing both accounts to allow.',
    },
  ],
  Scene,
});

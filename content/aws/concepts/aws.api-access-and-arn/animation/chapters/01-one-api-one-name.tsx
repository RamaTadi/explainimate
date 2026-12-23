'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, textWidth, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the three doors ink · the AWS API info · the service muted · requests in flight warning
 *   the ARN part being explained accent · an empty part faint
 */

const DOORS = [
  { k: 'console', name: 'Console', sub: 'the website', y: 240 },
  { k: 'cli', name: 'CLI', sub: 'terminal commands', y: 380 },
  { k: 'sdk', name: 'SDK', sub: 'code, e.g. boto3', y: 520 },
];
const API: Point = [530, 380];
const SVC: Point = [850, 380];

type Part = { v: string; role: string };
const ARNS: Record<string, Part[]> = {
  ddb: [
    { v: 'arn', role: 'prefix' },
    { v: 'aws', role: 'partition' },
    { v: 'dynamodb', role: 'service' },
    { v: 'ap-south-1', role: 'Region' },
    { v: '123456789012', role: 'account ID' },
    { v: 'table/orders', role: 'resource' },
  ],
  iam: [
    { v: 'arn', role: 'prefix' },
    { v: 'aws', role: 'partition' },
    { v: 'iam', role: 'service' },
    { v: '', role: 'no Region' },
    { v: '123456789012', role: 'account ID' },
    { v: 'user/alice', role: 'resource' },
  ],
  s3: [
    { v: 'arn', role: 'prefix' },
    { v: 'aws', role: 'partition' },
    { v: 's3', role: 'service' },
    { v: '', role: 'no Region' },
    { v: '', role: 'no account' },
    { v: 'photos-bucket', role: 'resource' },
  ],
};
const GAP = 20;
const layout = (parts: Part[]) => {
  const ws = parts.map((p) => Math.max(p.v ? 90 : 116, textWidth(p.v, 'xs', true) + 24));
  const total = ws.reduce((a, b) => a + b, 0) + GAP * (parts.length - 1);
  let x = 500 - total / 2;
  return ws.map((w) => {
    const cx = x + w / 2;
    x += w + GAP;
    return { cx, w };
  });
};

const POLICY = `{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::photos-bucket/*"
}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const doors = s <= 2;
  const which = c.pick<string | null>({ 0: null, 3: 'ddb', 4: 'iam', 5: 's3', 6: null });
  const parts = which ? ARNS[which]! : [];
  const pos = layout(parts);
  const focus = c.pick<number[]>({ 3: [2, 3, 4], 4: [3], 5: [3, 4] });

  return (
    <>
      <SceneTitle sub={s <= 2 ? 'three doors, one API' : s <= 5 ? 'ARN: Amazon Resource Name' : s === 6 ? 'where ARNs are used' : 'the interview answer'}>
        Console, CLI, SDK and ARNs
      </SceneTitle>

      {/* steps 0-2: doors */}
      {DOORS.map((d, i) => (
        <Box key={d.k} x={160} y={d.y} w={220} h={90} label={d.name} sub={d.sub} tone="ink" show={doors && s < 2} delay={s === 0 ? 0.3 + i * 0.3 : 0} />
      ))}
      <Box x={API[0]} y={API[1]} w={260} h={300} tone="info" fill="soft" show={doors && s < 2} delay={s === 0 ? 1.2 : 0} />
      <Label x={API[0]} y={API[1] - 110} size="md" weight={650} tone="info" show={doors && s < 2} delay={s === 0 ? 1.2 : 0}>
        AWS API
      </Label>
      {['1. check signature', '2. check permissions', '3. do the action'].map((t, i) => (
        <Label key={t} x={API[0]} y={API[1] - 40 + i * 60} size="sm" tone={s === 1 ? 'ink' : 'muted'} show={doors && s < 2} delay={s === 0 ? 1.4 + i * 0.2 : 0.6 + i * 0.5}>
          {t}
        </Label>
      ))}
      <NetNode kind="storage" x={SVC[0]} y={SVC[1]} size={100} label="S3" tone="muted" show={doors && s < 2} delay={s === 0 ? 1.8 : 0} />
      {DOORS.map((d) => (
        <Arrow key={`a-${d.k}`} from={[272, d.y]} to={[API[0] - 132, API[1]]} tone="faint" show={doors && s < 2} />
      ))}
      <Arrow from={[API[0] + 132, API[1]]} to={[SVC[0] - 56, SVC[1]]} tone="faint" show={doors && s < 2} />
      {s === 1 &&
        DOORS.map((d, i) => <Travel key={`t-${d.k}`} path={[[272, d.y], [API[0] - 132, API[1]]]} label="signed request" delay={0.3 + i * 0.4} duration={1.2} absorb />)}
      {s === 1 && <Travel key="t-svc" path={[[API[0] + 132, API[1]], [SVC[0] - 56, SVC[1]]]} label="ListBuckets" tone="info" delay={2.4} duration={1} absorb />}

      {/* step 2: same call */}
      <CodeBlock x={110} y={230} w={780} code={'aws s3 ls                            # CLI\nboto3.client("s3").list_buckets()   # Python SDK'} highlight={[1, 2]} show={s === 2} />
      <Label x={500} y={420} size="md" weight={650} tone="info" show={s === 2} delay={0.8}>
        both send the same API call: ListBuckets
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 2} delay={1.2}>
        same signature check, same permissions, same result; the Console clicks send it too
      </Label>

      {/* steps 3-5: ARN parts */}
      {parts.map((p, i) => {
        const { cx, w } = pos[i]!;
        const empty = p.v === '';
        const hot = focus.includes(i);
        return (
          <g key={`part-${i}`}>
            <Box x={cx} y={330} w={w} h={60} label={empty ? '(empty)' : p.v} mono labelSize="xs" tone={empty ? 'faint' : hot ? 'accent' : 'ink'} fill={hot && !empty ? 'soft' : 'surface'} dashed={empty} glow={hot && !empty} delay={s === 3 ? 0.2 + i * 0.25 : 0} />
            <Label x={cx} y={i % 2 ? 424 : 392} size="xs" tone={hot ? 'accent' : 'faint'} delay={s === 3 ? 0.3 + i * 0.25 : 0}>
              {p.role}
            </Label>
            {i > 0 && (
              <Label x={cx - w / 2 - GAP / 2} y={330} size="sm" mono tone="muted">
                :
              </Label>
            )}
          </g>
        );
      })}
      <Label x={500} y={560} size="sm" tone="ink" wrap={860} show={s === 3} delay={1.8}>
        the DynamoDB table "orders", in Mumbai, in account 123456789012
      </Label>
      <Label x={500} y={560} size="sm" tone="accent" wrap={860} show={s === 4} delay={0.8}>
        an IAM user: the Region part is empty
      </Label>
      <Label x={500} y={560} size="sm" tone="accent" wrap={860} show={s === 5} delay={0.8}>
        an S3 bucket: bucket names are unique across all of AWS, so no Region and no account
      </Label>

      {/* step 6: used in permissions */}
      <CodeBlock x={110} y={210} w={780} code={POLICY} highlight={[4]} lang="json" title="one permission rule (a policy statement)" show={s === 6} />
      <Label x={500} y={530} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.8}>
        permission rules name the exact resources by ARN; logs and errors show ARNs too
      </Label>

      {/* step 7: summary */}
      <Box x={500} y={300} w={800} h={100} tone="info" fill="soft" label="Console · CLI · SDK" sub="three doors to one signed HTTPS API" show={s >= 7} />
      <Box x={500} y={450} w={800} h={100} tone="accent" fill="soft" label="arn:partition:service:region:account:resource" mono labelSize="sm" sub="empty parts for global or globally named resources" show={s >= 7} delay={0.4} />
    </>
  );
}

export default defineChapter({
  title: 'One API, one name per resource',
  steps: [
    { caption: 'There are three ways to work with AWS: the **Console** (the website), the **CLI** (command line interface, typed in a terminal) and the **SDKs** (software development kits, libraries your code uses, such as boto3 for Python).', duration: 11500 },
    { caption: 'All three send the same kind of thing: a request to the AWS **API**, **signed** with your credentials. AWS checks the signature, checks your permissions, then does the action.', duration: 10500 },
    { caption: 'So `aws s3 ls` and `boto3.client("s3").list_buckets()` are the same API call, `ListBuckets`. Clicking in the Console sends it for you. Same checks, same result.', duration: 10000 },
    { caption: 'Every resource has an **ARN** (Amazon Resource Name), its unique name across all of AWS. It is parts joined by colons: `arn`, the partition, the **service**, the **Region**, the **account ID**, then the resource itself.', duration: 12000 },
    {
      caption: 'An IAM user\'s ARN: `arn:aws:iam::123456789012:user/alice`. Two colons in a row: the **Region** part is empty, because IAM is global.',
      duration: 10000,
      checkpoint: {
        prompt: 'An IAM user\'s ARN is about to appear. Which part do you expect to be empty, and why?',
        options: ['The account ID, because users belong to no account', 'The Region, because IAM is global', 'The service, because IAM is built in'],
        answer: 1,
        explanation: 'IAM is a global service, so its ARNs leave the Region part empty; the account is still there.',
      },
    },
    { caption: 'An S3 bucket: `arn:aws:s3:::photos-bucket`. Both the Region and the account are empty, because bucket names are unique across all of AWS.', duration: 9500 },
    { caption: 'You will use ARNs in **permission rules**: this rule allows reading every object in `photos-bucket`, named by its ARN. Logs and error messages show ARNs too.', duration: 10000 },
    { caption: 'The interview answer: the Console, CLI and SDKs all call one signed HTTPS API, so they share the same permission checks. An ARN names a resource as `arn:partition:service:region:account:resource`, with parts left empty where they do not apply.', duration: 12500 },
  ],
  Scene,
});

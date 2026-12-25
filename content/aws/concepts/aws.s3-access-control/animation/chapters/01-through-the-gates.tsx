'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   requesters ink · the bucket info · gates muted, lit accent when deciding
 *   the request in flight warning · allowed success · denied danger
 * Account numbers and names are illustrative.
 */

const Y = 340;
const START = 195;
const END = 800;
const GATES = [
  { k: 'bpa', x: 335, text: 'Block Public Access' },
  { k: 'deny', x: 505, text: 'any explicit Deny?' },
  { k: 'allow', x: 675, text: 'an Allow in IAM or bucket policy?' },
];
const stopAt = (gx: number) => (gx - 100 - START) / (END - START);
const PATH: Point[] = [[START, Y + 82], [END, Y + 82]];

const POLICY = `{"Effect": "Allow",
 "Principal": {"AWS":
    "arn:aws:iam::222233334444:role/partner"},
 "Action": "s3:GetObject",
 "Resource": "arn:aws:s3:::reports/*"}`;

type Scenario = { who: string; sub: string; stop?: string; result: string; ok: boolean };
const SCEN: Record<number, Scenario> = {
  0: { who: 'anyone online', sub: 'no credentials', stop: 'allow', result: '403: no Allow', ok: false },
  2: { who: 'app role', sub: 'same account', result: '200 OK', ok: true },
  3: { who: 'partner role', sub: 'other account', result: '200 OK', ok: true },
  4: { who: 'anyone online', sub: 'no credentials', stop: 'bpa', result: '403: blocked', ok: false },
  5: { who: 'app role', sub: 'plain HTTP', stop: 'deny', result: '403: Deny wins', ok: false },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 5;
  const sc = SCEN[s];
  const gate = sc?.stop ? GATES.find((g) => g.k === sc.stop) : undefined;
  const until = gate ? stopAt(gate.x) : 1;
  const runAt = 0.6;
  const runDur = 2.2;

  const gateTone = (k: string): Tone => {
    if (s === 1) return 'accent';
    if (!sc) return 'muted';
    if (sc.stop === k) return 'danger';
    if (sc.ok) return 'success';
    return 'muted';
  };

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'private by default', 1: 'the layers', 2: 'your own app', 3: 'another account', 4: 'a public grant', 5: 'explicit deny', 6: 'rules of thumb' })}>S3 access control</SceneTitle>

      <NetNode key={`who-${s}`} kind={sc?.sub === 'no credentials' ? 'user' : 'client'} x={95} y={Y} size={80} label={sc?.who ?? 'request'} sub={sc?.sub} show={flow} />
      <NetNode kind="storage" x={880} y={Y} size={90} label="bucket" sub="reports" tone="info" show={flow} glow={!!sc?.ok} />

      {GATES.map((g, i) => (
        <g key={g.k}>
          <Box x={g.x} y={Y} w={150} h={220} tone={gateTone(g.k)} fill="soft" show={flow} delay={s === 1 ? 0.3 + i * 0.5 : 0} glow={sc?.stop === g.k} glowTone="danger" />
          <Label x={g.x} y={Y - 25} size="sm" weight={600} wrap={130} show={flow} delay={s === 1 ? 0.4 + i * 0.5 : 0}>
            {g.text}
          </Label>
        </g>
      ))}

      {sc && <Travel key={`req-${s}`} path={PATH} until={until} label="GET" delay={runAt} duration={runDur} absorb={sc.ok} />}
      {sc && (
        <Label key={`res-${s}`} x={sc.ok ? 880 : gate!.x} y={Y + 135} size="sm" weight={650} tone={sc.ok ? 'success' : 'danger'} show={flow} delay={runAt + runDur * until + 0.2}>
          {sc.result}
        </Label>
      )}

      <Label x={500} y={570} size="sm" tone="muted" wrap={880} show={s === 1} delay={1.8}>
        ACLs, the older per-object grants, are disabled on new buckets. Keep them off and use policies.
      </Label>
      <Label x={500} y={570} size="sm" tone="success" wrap={880} show={s === 2} delay={2.8}>
        Same account: the role's IAM policy allows s3:GetObject on reports/*. One Allow is enough.
      </Label>
      <CodeBlock x={40} y={510} w={920} lineH={38} code={POLICY} lang="json" lineNumbers={false} highlight={[2, 3]} show={s === 3} />
      <Label x={500} y={570} size="sm" tone="danger" wrap={880} show={s === 4} delay={0.4}>
        Someone adds a bucket policy with Principal "*" (everyone). Block Public Access overrides it.
      </Label>
      <Label x={500} y={570} size="sm" tone="danger" wrap={880} show={s === 5} delay={0.4}>
        Bucket policy: Deny any request not sent over HTTPS. The role's Allow does not matter.
      </Label>

      <Table
        x={70}
        y={180}
        columns={['do this', 'because']}
        colW={[380, 480]}
        rowH={78}
        rows={[
          ['keep BPA on', 'no grant can go public'],
          ['keep ACLs disabled', 'one place to read: policies'],
          ['narrow actions, prefixes', 'least privilege'],
          ['public site? CloudFront', 'bucket stays private'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 6}
      />

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        Private by default. Deny wins, an Allow is required, and Block Public Access trumps public grants.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Through the gates',
  steps: [
    { caption: 'A new bucket is **private by default**. An anonymous request from the internet finds no policy that allows it, so S3 answers **403 Access Denied**.', duration: 10000 },
    { caption: 'Every request passes the same checks. **Block Public Access** (BPA) overrides anything that would make data public. Then any explicit **Deny** wins. Finally the request needs an **Allow** from an IAM policy or the **bucket policy**.', duration: 13000 },
    { caption: 'Your app\'s role, in the same account, has an IAM policy allowing `s3:GetObject` on `reports/*`. No deny, one allow: **200 OK**.', duration: 10000 },
    { caption: 'A partner account needs read access. The **bucket policy** names the partner\'s role as the **principal**. Across accounts both sides must allow: this bucket policy and the partner\'s own IAM policy.', duration: 12000 },
    {
      caption: 'Someone adds a bucket policy granting read to everyone, `Principal: "*"`. With Block Public Access on, that public grant is overridden, and the anonymous request still gets **403**.',
      duration: 12000,
      checkpoint: {
        prompt: 'A bucket policy now allows `s3:GetObject` for Principal `"*"`, but Block Public Access is on. Does an anonymous read succeed?',
        options: ['Yes, the policy allows everyone', 'No, Block Public Access overrides public grants', 'Only for objects uploaded after the policy'],
        answer: 1,
        explanation: 'Block Public Access sits above policies and ACLs and stops any grant that would make the data public.',
      },
    },
    { caption: 'A guardrail: the bucket policy **denies** any request not sent over HTTPS. The app role sends plain HTTP and is refused, even though its IAM policy allows it. An explicit deny always wins.', duration: 12000 },
    { caption: 'Rules of thumb: keep BPA on, keep ACLs (the older per-object grants) disabled, grant narrow actions on narrow prefixes, and serve public sites through CloudFront from a private bucket.', duration: 11000 },
    { caption: 'The interview answer: buckets are private by default. IAM policies grant your own roles, bucket policies admit other accounts, an explicit deny always wins, ACLs stay disabled, and Block Public Access overrides anything public.', duration: 11000 },
  ],
  Scene,
});

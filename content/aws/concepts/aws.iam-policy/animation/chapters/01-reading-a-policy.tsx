'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, codeLineY, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the request in flight accent · Allow / allowed success · explicit Deny danger
 *   implicit deny (nothing matched) muted · statement parts info
 */

const POLICY = `{"Statement": [
 {"Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::photos/*"},
 {"Effect": "Deny",
  "Action": "s3:DeleteObject",
  "Resource": "arn:aws:s3:::photos/*"}
]}`;

const CX = 40;
const CY = 150;
const LH = 44;
const ly = (n: number) => codeLineY(CY, n, LH);
const EDGE = 680; // right edge of the code block
const RX = 845; // the request / verdict column
const REQ_Y = 200;
const VERDICT_Y = 560;

const REQUESTS: Record<number, { label: string; lines: number[]; tone: Tone; verdict: string; sub: string }> = {
  2: { label: 's3:GetObject', lines: [2, 3, 4], tone: 'success', verdict: 'ALLOW', sub: 'matched statement 1' },
  3: { label: 's3:DeleteObject', lines: [5, 6, 7], tone: 'danger', verdict: 'explicit DENY', sub: 'matched statement 2' },
  4: { label: 's3:PutObject', lines: [], tone: 'muted', verdict: 'implicit DENY', sub: 'nothing matched' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const req = REQUESTS[s];
  const policyView = s <= 4;

  return (
    <>
      <SceneTitle sub="Effect, Action, Resource">Reading an IAM policy</SceneTitle>

      <CodeBlock
        x={CX}
        y={CY}
        w={650}
        lineH={LH}
        lang="json"
        code={POLICY}
        title="policy attached to user anna"
        highlight={s === 1 ? [2, 3, 4] : req ? req.lines : []}
        highlightTone={s === 1 ? 'info' : req?.tone ?? 'accent'}
        focus={s >= 1 && s <= 3}
        show={policyView}
      />

      {/* step 0: the policy belongs to an identity */}
      <NetNode kind="user" x={RX} y={330} size={110} label="anna" sub="IAM user" show={s === 0} />
      <Label x={RX} y={530} size="sm" tone="muted" wrap={260} show={s === 0} delay={0.6}>
        Every request anna makes is checked against this document.
      </Label>

      {/* step 1: the three parts */}
      <Box x={RX} y={ly(2) + 44} w={270} h={60} label="Effect" sub="Allow or Deny" labelSize="sm" tone="info" fill="soft" show={s === 1} delay={0.2} />
      <Box x={RX} y={ly(3) + 90} w={270} h={60} label="Action" sub="which API calls" labelSize="sm" tone="info" fill="soft" show={s === 1} delay={0.8} />
      <Box x={RX} y={ly(4) + 136} w={270} h={60} label="Resource" sub="which things (by ARN)" labelSize="sm" tone="info" fill="soft" show={s === 1} delay={1.4} />

      {/* steps 2-4: a request is matched against the statements */}
      {req && (
        <>
          <Box key={`req-${s}`} x={RX} y={REQ_Y} w={270} h={70} label={req.label} sub="photos/cat.jpg" labelSize="sm" mono tone="accent" fill="soft" tag="request" />
          {req.lines.length > 0 ? (
            <Travel key={`t-${s}`} path={[[RX - 135, REQ_Y + 40], [EDGE + 10, ly(req.lines[1]!)]]} label="match?" size="xs" tone="accent" delay={0.5} duration={1.3} />
          ) : (
            <Travel key={`t-${s}`} path={[[RX - 135, REQ_Y + 40], [EDGE + 10, ly(1)], [EDGE + 10, ly(8)]]} label="match?" size="xs" tone="accent" delay={0.5} duration={2.6} />
          )}
          <Box key={`v-${s}`} x={RX} y={VERDICT_Y} w={270} h={84} label={req.verdict} sub={req.sub} labelSize="md" tone={req.tone} fill="soft" glow glowTone={req.tone} delay={req.lines.length ? 2.1 : 3.4} />
        </>
      )}

      {/* step 5: implicit vs explicit, then a broad Allow arrives */}
      <Box x={270} y={330} w={380} h={120} label="implicit deny" sub="PutObject: nobody allowed it" labelSize="md" tone="muted" fill="soft" show={s === 5} />
      <Box x={730} y={330} w={380} h={120} label="explicit deny" sub="DeleteObject: a Deny matched" labelSize="md" tone="danger" fill="soft" show={s === 5} />
      <Box x={500} y={180} w={440} h={56} label='second policy: Allow "s3:*"' labelSize="sm" mono tone="success" fill="none" show={s === 5} delay={0.4} />
      {s === 5 && <Travel key="allow-a" path={[[420, 210], [270, 270]]} label="Allow" size="xs" tone="success" absorb delay={1.2} duration={1} />}
      {s === 5 && <Travel key="allow-b" path={[[580, 210], [730, 270]]} label="Allow" size="xs" tone="success" absorb delay={1.2} duration={1} />}
      <Label x={270} y={460} size="sm" tone="success" weight={650} show={s === 5} delay={2.4}>
        now allowed
      </Label>
      <Label x={730} y={460} size="sm" tone="danger" weight={650} show={s === 5} delay={2.4}>
        still denied
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s === 5} delay={3}>
        An Allow fills a gap. It can never cancel a Deny.
      </Label>

      {/* step 6: the summary */}
      <Table
        x={80}
        y={200}
        columns={['request matches…', 'result']}
        colW={[400, 440]}
        rowH={72}
        rows={[
          ['an Allow statement', 'allowed'],
          ['a Deny statement', 'explicit deny (always wins)'],
          ['no statement', 'implicit deny (default)'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger', 2: 'faint' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Reading a policy',
  steps: [
    {
      caption: 'An **IAM policy** is a JSON document attached to a user, group or role. AWS checks it on every request that identity makes. This one is attached to the user anna.',
      duration: 9000,
    },
    {
      caption: 'Each **statement** has three parts. **Effect** is Allow or Deny. **Action** names the API calls, like `s3:GetObject` (read a file from S3). **Resource** names the things, by their ARN (Amazon Resource Name), the unique address of a resource.',
      duration: 13000,
    },
    {
      caption: 'Anna reads `photos/cat.jpg`. AWS looks for a statement whose action and resource match the request. Statement 1 matches and says Allow, so the request is **allowed**.',
      duration: 10000,
    },
    {
      caption: 'Anna tries to delete the same photo. Statement 2 matches `s3:DeleteObject` and says Deny: an **explicit deny**. The request is blocked.',
      duration: 9500,
    },
    {
      caption: 'Anna uploads a new photo with `s3:PutObject`. AWS scans every statement and none mentions that action. With nothing to allow it, the request is still denied: an **implicit deny**. Everything starts denied.',
      duration: 12000,
      checkpoint: {
        prompt: 'Anna calls `s3:PutObject` on photos/cat.jpg. No statement mentions PutObject. What happens?',
        options: ['Allowed: nothing forbids it', 'Denied: nothing allows it', 'AWS returns an invalid-policy error'],
        answer: 1,
        explanation: 'IAM starts from deny. A request is allowed only if some statement explicitly allows it; with no match it gets an implicit deny.',
      },
    },
    {
      caption: 'The two denies are different. Attach a second policy that allows `s3:*`, every S3 action. The implicit deny is lifted, because the gap is now filled. The explicit deny stays: **a Deny always beats an Allow**.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: a policy is statements of Effect, Action and Resource. Requests start denied, an Allow grants access, and a matching explicit Deny wins over every Allow. Grant with Allow; use Deny for guardrails.',
      duration: 11000,
    },
  ],
  Scene,
});

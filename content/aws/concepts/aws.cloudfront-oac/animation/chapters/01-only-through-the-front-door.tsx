'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   viewer ink · stranger / attacker danger · CloudFront edge accent · S3 bucket info
 *   request in flight warning · allowed file success · denied danger
 */

const U: Point = [110, 290];
const X: Point = [120, 590];
const W: Point = [310, 290];
const E: Point = [520, 290];
const B: Point = [860, 440];
const viewerToEdge: Point[] = [[U[0] + 42, U[1] - 10], [E[0] - 50, E[1] - 10]];
const edgeToViewer: Point[] = [[E[0] - 50, E[1] + 14], [U[0] + 120, U[1] + 14]];
const edgeToBucket: Point[] = [[E[0] + 50, E[1] - 10], [B[0] - 14, E[1] - 10], [B[0] - 14, B[1] - 50]];
const bucketToEdge: Point[] = [[B[0] + 14, B[1] - 50], [B[0] + 14, E[1] + 14], [E[0] + 50, E[1] + 14]];
const direct: Point[] = [[X[0] + 42, X[1]], [B[0], X[1]], [B[0], B[1] + 50]];
const directBack: Point[] = [[B[0] - 30, B[1] + 50], [B[0] - 30, X[1] - 30], [X[0] + 150, X[1] - 30]];

const POLICY = `"Principal": { "Service": "cloudfront.amazonaws.com" },
"Action": "s3:GetObject",
"Resource": "arn:aws:s3:::my-site/*",
"Condition": { "StringEquals": {
  "AWS:SourceArn": "…distribution/EDFDVBD6EXAMPLE" }}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const priv = s >= 1;
  const oac = s >= 3;
  const showX = s <= 2 || s === 4;
  const waf = s >= 6;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'a public bucket has a back door' : s <= 4 ? 'OAC: origin access control' : s === 5 ? 'HTTPS for viewers' : 'WAF: filter at the edge'}>Private bucket behind CloudFront</SceneTitle>

      <NetNode kind="user" x={U[0]} y={U[1]} size={76} label="viewer" show={s <= 6} />
      <NetNode kind="user" x={X[0]} y={X[1]} size={76} label={s >= 6 ? 'attacker' : 'stranger'} tone="danger" show={showX || s === 6} />
      <NetNode kind="cache" x={E[0]} y={E[1]} size={92} label="CloudFront" sub={oac ? 'signs requests (OAC)' : undefined} tone="accent" show={s <= 6} glow={s === 3} />
      <NetNode kind="storage" x={B[0]} y={B[1]} size={96} label="S3 bucket" tone="info" show={s <= 6} />
      <Box key={`lock-${priv}`} x={B[0]} y={B[1] + 110} w={270} h={36} label={priv ? 'private · no public access' : 'public'} labelSize="xs" tone={priv ? 'success' : 'danger'} fill="soft" show={s <= 6 && s !== 3} delay={s === 1 ? 0.3 : 0} />

      {/* step 0: the back door is open */}
      {s === 0 && <Travel key="d0" path={direct} label="GET logo.png" w={170} tone="warning" delay={0.3} duration={1.6} absorb />}
      {s === 0 && <Travel key="d0b" path={directBack} label="200 OK" tone="success" delay={2.1} duration={1.2} />}
      <Label x={500} y={680} size="sm" tone="danger" wrap={560} show={s === 0} delay={2.6}>
        skips the CDN: no cache, no filtering, no HTTPS rules
      </Label>

      {/* step 1: private, direct is denied */}
      {s === 1 && <Travel key="d1" path={direct} label="GET logo.png" w={170} tone="warning" delay={0.6} duration={1.6} absorb />}
      {s === 1 && <Travel key="d1b" path={directBack} label="403 Denied" w={150} tone="danger" delay={2.4} duration={1.2} />}

      {/* step 2: CloudFront is denied too */}
      {s === 2 && <Travel key="v2" path={viewerToEdge} label="logo.png?" delay={0.2} duration={0.8} absorb />}
      {s === 2 && <Travel key="e2" path={edgeToBucket} label="GET (anonymous)" w={200} tone="warning" delay={1.1} duration={1.3} absorb />}
      {s === 2 && <Travel key="e2b" path={bucketToEdge} label="403 Denied" w={150} tone="danger" delay={2.6} duration={1.3} absorb />}
      <Label x={E[0] + 70} y={E[1] - 90} anchor="start" size="sm" weight={650} tone="danger" show={s === 2} delay={3.9}>
        403: CloudFront denied too
      </Label>

      {/* step 3: OAC + bucket policy */}
      <CodeBlock x={30} y={470} w={730} lang="json" code={POLICY} lineH={36} size="xs" highlight={[1, 5]} title="bucket policy (one statement)" show={s === 3} delay={0.4} />

      {/* step 4: through CloudFront allowed, direct denied */}
      {s === 4 && <Travel key="v4" path={viewerToEdge} label="logo.png?" delay={0.2} duration={0.8} absorb />}
      {s === 4 && <Travel key="e4" path={edgeToBucket} label="GET, signed" w={170} tone="warning" delay={1.1} duration={1.3} absorb />}
      {s === 4 && <Travel key="e4b" path={bucketToEdge} label="200 OK" tone="success" delay={2.6} duration={1.3} absorb />}
      {s === 4 && <Travel key="v4b" path={edgeToViewer} label="logo.png" tone="success" delay={4} duration={0.8} />}
      {s === 4 && <Travel key="d4" path={direct} label="GET logo.png" w={170} tone="warning" delay={1.4} duration={1.6} absorb />}
      {s === 4 && <Travel key="d4b" path={directBack} label="403 Denied" w={150} tone="danger" delay={3.2} duration={1.2} />}

      {/* step 5: HTTPS */}
      {s === 5 && <Travel key="h1" path={viewerToEdge} label="http://" tone="warning" delay={0.2} duration={0.8} absorb />}
      {s === 5 && <Travel key="h2" path={edgeToViewer} label="→ use https://" w={180} tone="accent" delay={1.2} duration={0.8} absorb />}
      {s === 5 && <Travel key="h3" path={viewerToEdge} label="https://" tone="success" delay={2.3} duration={0.8} absorb />}
      <Label x={(U[0] + E[0]) / 2} y={U[1] - 80} size="sm" tone="success" show={s === 5} delay={2.6}>
        certificate from ACM
      </Label>
      <Label x={700} y={E[1] - 50} size="sm" tone="success" show={s === 5} delay={2.6}>
        HTTPS to S3 too
      </Label>

      {/* step 6: WAF */}
      <Box x={W[0]} y={W[1]} w={90} h={150} label="WAF" sub="rules" tone="warning" fill="soft" show={waf && s <= 6} delay={0.2} />
      {s === 6 && <Travel key="w1" path={[[U[0] + 42, U[1]], [W[0] - 45, W[1]]]} label="normal" tone="warning" delay={0.6} duration={0.6} absorb />}
      {s === 6 && <Travel key="w1b" path={[[W[0] + 45, W[1]], [E[0] - 50, E[1]]]} label="passes" tone="success" delay={1.3} duration={0.6} absorb />}
      {s === 6 && <Travel key="w2" path={[[X[0] + 42, X[1]], [W[0], X[1]], [W[0], W[1] + 125]]} label="' OR 1=1 --" w={160} tone="danger" delay={1.8} duration={1.2} />}
      <Label x={W[0] + 70} y={W[1] + 175} anchor="start" size="sm" weight={650} tone="danger" show={s === 6} delay={3.1}>
        blocked at the edge
      </Label>

      {/* step 7: summary */}
      <Label x={500} y={300} size="md" weight={650} wrap={880} show={s === 7}>
        private bucket + OAC + bucket policy for one distribution
      </Label>
      <Label x={500} y={400} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.4}>
        Direct S3 requests are denied; viewers use HTTPS; a WAF on the distribution stops bad requests near the attacker.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Only through the front door',
  steps: [
    { caption: 'If the bucket is **public**, anyone can skip CloudFront and download straight from S3. They bypass the cache, any filtering and your HTTPS rules, and you pay S3\'s transfer bill.', duration: 10500 },
    { caption: 'First, keep **Block Public Access** on, so the bucket is **private**. A direct request now gets `403 Access Denied`.', duration: 8500 },
    { caption: 'But CloudFront\'s own fetch is denied too. To the bucket, CloudFront is just another stranger asking for a file.', duration: 8500 },
    { caption: 'Turn on **OAC** (origin access control): CloudFront now **signs** each request to S3. The bucket policy allows `s3:GetObject` to the CloudFront service **only** when the request comes from **your** distribution\'s ARN.', duration: 13000 },
    {
      caption: 'Now a viewer\'s request through CloudFront is signed and **allowed**. A request straight to the bucket\'s URL is **denied**. There is one front door.',
      duration: 11000,
      checkpoint: {
        prompt: 'With OAC and that bucket policy in place, someone requests the file directly from the S3 URL. What happens?',
        options: ['It is served, the file exists', '403 Access Denied', 'It is redirected through CloudFront'],
        answer: 1,
        explanation: 'The bucket is private and its policy only allows signed requests from your distribution, so a direct request is denied.',
      },
    },
    { caption: 'The front door also enforces **HTTPS**: plain `http://` requests are redirected to `https://`, using a certificate for your domain from **ACM** (AWS Certificate Manager). CloudFront talks to S3 over HTTPS too.', duration: 12000 },
    { caption: 'Attach a **WAF** (web application firewall) to the distribution. Its rules run at the edge: a normal request passes, while one that looks like SQL injection is **blocked** before it ever reaches your origin.', duration: 12000 },
    { caption: 'The interview answer: keep the bucket private, attach an **OAC** so CloudFront signs its requests, and allow only that distribution in the bucket policy. Direct access is denied, viewers use HTTPS, and WAF filters at the edge.', duration: 12000 },
  ],
  Scene,
});

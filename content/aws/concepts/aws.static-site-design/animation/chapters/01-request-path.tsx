'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser ink · Route 53 (DNS) info · CloudFront edge accent · S3 bucket success
 *   request in flight warning · denied danger
 */

const USER: Point = [110, 430];
const DNS: Point = [330, 240];
const EDGE: Point = [560, 430];
const S3: Point = [860, 430];
const STRANGER: Point = [400, 650];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const path = s <= 7;
  const cached = s >= 4 || (s === 3);
  const fileName = s >= 6 ? 'app.v2.js' : 'index.html';

  return (
    <>
      <SceneTitle sub="no servers: storage, a CDN and DNS">A static website on AWS</SceneTitle>

      {/* actors */}
      <NetNode kind="client" x={USER[0]} y={USER[1]} size={90} label="browser" tone="ink" show={path} />
      <NetNode kind="server" x={DNS[0]} y={DNS[1]} size={84} label="Route 53" sub="DNS" tone="info" show={path && s >= 1} glow={s === 1} />
      <NetNode kind="cache" x={EDGE[0]} y={EDGE[1]} size={96} label="CloudFront edge" sub="near the user" tone="accent" show={path && s >= 2} glow={s === 4} />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={96} label="S3 bucket" sub="private" tone="success" show={path} glow={s === 3} />

      {/* step 0: the files and the locked bucket */}
      <Box x={S3[0]} y={S3[1] - 130} w={190} h={110} tone="success" fill="soft" show={path && s <= 1} />
      <Label x={S3[0]} y={S3[1] - 160} size="xs" mono show={path && s <= 1}>index.html</Label>
      <Label x={S3[0]} y={S3[1] - 130} size="xs" mono show={path && s <= 1}>app.js</Label>
      <Label x={S3[0]} y={S3[1] - 100} size="xs" mono show={path && s <= 1}>logo.png</Label>
      <Label x={S3[0] - 20} y={S3[1] + 140} size="xs" tone="danger" weight={650} show={path && s === 0} delay={0.8}>
        public access blocked
      </Label>

      {/* step 1: DNS lookup */}
      <Arrow from={[USER[0] + 40, USER[1] - 50]} to={[DNS[0] - 46, DNS[1] + 20]} tone="faint" dashed head="none" show={path && s >= 1} />
      {s === 1 && <Travel key="q" path={[[USER[0] + 40, USER[1] - 50], [DNS[0] - 46, DNS[1] + 20]]} label="example.com?" tone="warning" delay={0.3} duration={1} absorb />}
      {s === 1 && <Travel key="a" path={[[DNS[0] - 46, DNS[1] + 34], [USER[0] + 50, USER[1] - 40]]} label="→ CloudFront" tone="info" delay={1.6} duration={1} absorb />}
      <Label x={DNS[0] - 60} y={DNS[1] - 10} size="xs" tone="info" anchor="end" wrap={230} show={path && s >= 1} delay={s === 1 ? 2.4 : 0}>
        alias record: example.com → the CloudFront address
      </Label>

      {/* request lines */}
      <Arrow from={[USER[0] + 50, USER[1]]} to={[EDGE[0] - 54, EDGE[1]]} tone="faint" head="none" show={path && s >= 2} />
      <Arrow from={[EDGE[0] + 54, EDGE[1]]} to={[S3[0] - 54, S3[1]]} tone="faint" head="none" show={path && s >= 3} />

      {/* step 2: miss at the edge */}
      {s === 2 && <Travel key="r2" path={[[USER[0] + 50, USER[1]], [EDGE[0] - 54, EDGE[1]]]} label="GET /" tone="warning" delay={0.3} duration={1} absorb />}
      <Label x={EDGE[0]} y={EDGE[1] - 80} size="sm" tone="danger" weight={650} show={s === 2} delay={1.4}>
        not cached yet
      </Label>
      <Label x={(USER[0] + EDGE[0]) / 2} y={USER[1] + 30} size="xs" tone="muted" show={path && s >= 2} delay={s === 2 ? 0.6 : 0}>
        HTTPS
      </Label>

      {/* step 3: edge fetches from the bucket through origin access control */}
      {s === 3 && <Travel key="f" path={[[EDGE[0] + 54, EDGE[1] - 10], [S3[0] - 54, S3[1] - 10]]} label="signed: OAC" tone="accent" delay={0.3} duration={1.1} absorb />}
      {s === 3 && <Travel key="b" path={[[S3[0] - 54, S3[1] + 12], [EDGE[0] + 54, EDGE[1] + 12]]} label="index.html" tone="success" delay={1.6} duration={1.1} absorb />}
      {s === 3 && <Travel key="u" path={[[EDGE[0] - 54, EDGE[1] + 12], [USER[0] + 50, USER[1] + 12]]} label="index.html" tone="success" delay={2.8} duration={1} absorb />}
      <Box key={`held-${fileName}`} x={EDGE[0]} y={EDGE[1] - 90} w={170} h={36} label={s === 6 ? 'old app.js' : 'index.html'} labelSize="xs" mono tone={s === 6 ? 'danger' : 'success'} fill="soft" show={path && cached} delay={s === 3 ? 2.7 : 0} />
      <Label x={760} y={600} size="xs" tone="muted" wrap={300} show={s >= 3 && s <= 5} delay={s === 3 ? 0.6 : 0}>
        bucket policy: only this CloudFront may read
      </Label>

      {/* step 4: next user, a hit */}
      {s === 4 && <Travel key="r4" path={[[USER[0] + 50, USER[1]], [EDGE[0] - 54, EDGE[1]]]} label="GET /" tone="warning" delay={0.3} duration={0.8} absorb />}
      {s === 4 && <Travel key="h4" path={[[EDGE[0] - 54, EDGE[1] + 12], [USER[0] + 50, USER[1] + 12]]} label="index.html" tone="success" delay={1.3} duration={0.8} absorb />}
      <Label x={EDGE[0]} y={EDGE[1] - 140} size="sm" tone="success" weight={650} show={s === 4} delay={1}>
        hit: S3 not touched
      </Label>

      {/* step 5: someone tries the bucket directly */}
      <NetNode kind="user" x={STRANGER[0]} y={STRANGER[1]} size={70} label="direct to S3" tone="ink" show={s === 5} />
      {s === 5 && <Travel key="x" path={[[STRANGER[0] + 40, STRANGER[1] - 20], [S3[0] - 40, S3[1] + 50]]} label="GET bucket URL" tone="warning" delay={0.3} duration={1.2} absorb />}
      <Label x={760} y={672} size="md" tone="danger" weight={650} show={s === 5} delay={1.6}>
        403 Access Denied
      </Label>

      {/* step 6: deploys */}
      <Label x={EDGE[0] + 100} y={EDGE[1] - 90} size="xs" tone="danger" anchor="start" wrap={250} show={s === 6} delay={0.6}>
        edges may still hold the old copy
      </Label>
      <CodeBlock x={80} y={560} w={840} code={'aws s3 sync ./build s3://example-site\naws cloudfront create-invalidation \\\n    --distribution-id E123 --paths "/*"'} highlight={[2, 3]} show={s === 6} delay={0.4} />

      {/* summary */}
      <Label x={500} y={630} size="md" weight={650} wrap={860} show={s >= 7}>
        Route 53 → CloudFront → private S3
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.4}>
        no servers to run · fast everywhere · scales by itself · pay per use
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Following one request',
  steps: [
    {
      caption: 'A **static site** is plain files (HTML pages, JavaScript, images) that are the same for every visitor. They live in an **S3 bucket**, AWS file storage. The bucket stays **private**: nobody on the internet can read it directly.',
      duration: 11500,
    },
    {
      caption: 'A visitor types example.com. The browser asks **Route 53**, AWS\'s DNS service (the internet\'s name-to-address lookup). An **alias record** answers with the address of the CloudFront distribution.',
      duration: 11500,
    },
    {
      caption: 'The browser connects over HTTPS to the nearest **CloudFront edge**, a cache server close to the user. The HTTPS certificate is attached to CloudFront. This edge has not stored the page yet.',
      duration: 11000,
    },
    {
      caption: 'The edge fetches the file from S3, signing the request with **origin access control** (OAC). The bucket policy allows reads only from this CloudFront distribution. The edge keeps a copy and returns the page.',
      duration: 13000,
    },
    {
      caption: 'The next visitor nearby gets the copy straight from the edge: a **cache hit**. It is fast, and S3 is not touched.',
      duration: 8500,
    },
    {
      caption: 'Someone tries to skip CloudFront and read the bucket URL directly.',
      duration: 9000,
      checkpoint: {
        prompt: 'Someone requests the file straight from the S3 bucket URL. What happens?',
        options: ['They get the file, it is a public website', 'Access denied: only CloudFront may read the bucket', 'S3 redirects them to CloudFront'],
        answer: 1,
        explanation: 'The bucket blocks public access and its policy allows reads only from the CloudFront distribution via origin access control, so every visitor must come through CloudFront.',
      },
    },
    {
      caption: 'To deploy, upload the new files to S3. Edges may still serve old copies until they expire, so you **invalidate** (tell CloudFront to drop) the changed paths, or give changed files new names.',
      duration: 12000,
    },
    {
      caption: 'The interview answer: files in a private S3 bucket, served worldwide through CloudFront with HTTPS, read via origin access control, and a Route 53 alias record for the domain. No servers to run, fast everywhere, and you pay per use.',
      duration: 12000,
    },
  ],
  Scene,
});

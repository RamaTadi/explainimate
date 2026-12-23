'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser info · website endpoint accent · bucket objects ink · requests warning
 *   a served page success · refused / not found danger · CloudFront info
 * Bucket name and files are illustrative.
 */

const BROWSER: Point = [100, 330];
const EP: Point = [390, 330];
const TX = 620;
const TY = 210;
const ROW = 50;
const KEYS = ['index.html', 'about/index.html', 'app.js', '404.html'];
const rowY = (i: number) => TY + ROW * (i + 1) + ROW / 2;

type Req = { path: string; row: number; result: string; tone: Tone };
const REQ: Record<number, Req> = {
  2: { path: 'GET /', row: -1, result: '403 Forbidden', tone: 'danger' },
  4: { path: 'GET /', row: 0, result: '200: index.html', tone: 'success' },
  5: { path: 'GET /missing', row: 3, result: '404: 404.html', tone: 'danger' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const hosting = s >= 1 && diagram;
  const pub = s >= 3 && diagram;
  const req = REQ[s];
  const cdn = s === 6;

  return (
    <>
      <SceneTitle sub="a bucket of files served straight to browsers">S3 static website</SceneTitle>

      <NetNode kind="client" x={BROWSER[0]} y={BROWSER[1]} size={80} tone="info" label="browser" show={diagram && !cdn} />
      <Table
        columns={['objects in bucket my-site']}
        rows={KEYS.map((k) => [k])}
        x={TX}
        y={TY}
        colW={[340]}
        rowH={ROW}
        label={pub ? 'bucket: public read' : 'bucket: private'}
        highlightRows={req && req.row >= 0 ? { [req.row]: req.tone } : {}}
        show={diagram}
      />

      <Box x={EP[0]} y={EP[1]} w={220} h={90} tone="accent" label="website endpoint" sub="http://…s3-website…" labelSize="sm" glow={s === 1} glowTone="accent" show={hosting} />
      <Arrow from={[EP[0] + 110, EP[1]]} to={[TX - 10, EP[1]]} tone="muted" show={hosting} />
      <Box x={EP[0]} y={520} w={420} h={110} fill="soft" tone="accent" show={hosting && !pub} />
      <Label x={EP[0]} y={500} size="sm" mono show={hosting && !pub}>
        index document: index.html
      </Label>
      <Label x={EP[0]} y={540} size="sm" mono show={hosting && !pub}>
        error document: 404.html
      </Label>

      {/* step 3: the policy */}
      <CodeBlock
        lang="json"
        code={'{ "Effect": "Allow",\n  "Principal": "*",\n  "Action": "s3:GetObject",\n  "Resource": "arn:aws:s3:::my-site/*" }'}
        x={40}
        y={470}
        w={600}
        lineNumbers={false}
        highlight={s === 3 ? [2, 3] : []}
        title="bucket policy"
        show={pub && !cdn}
      />

      {/* requests */}
      {req && <Travel key={`q${s}`} path={[[BROWSER[0] + 45, BROWSER[1] - 15], [EP[0] - 110, EP[1] - 15]]} label={req.path} size="xs" tone="warning" absorb delay={0.4} duration={1.2} />}
      {req && req.row >= 0 && <Travel key={`l${s}`} path={[[EP[0] + 110, EP[1]], [TX - 10, rowY(req.row)]]} label={req.row === 0 ? 'index.html' : 'no object'} size="xs" tone={req.row === 0 ? 'success' : 'danger'} absorb delay={1.7} duration={1.2} />}
      {req && <Travel key={`r${s}`} path={[[EP[0] - 110, EP[1] + 20], [BROWSER[0] + 45, BROWSER[1] + 20]]} label={req.result} size="xs" tone={req.tone} glow delay={req.row >= 0 ? 3.2 : 1.8} duration={1.2} />}
      <Label x={EP[0]} y={EP[1] - 80} size="sm" tone="danger" show={s === 2} delay={1.8} wrap={360}>
        visitors are anonymous; the bucket is private
      </Label>
      <Label x={EP[0]} y={EP[1] - 90} size="sm" tone="success" mono show={s === 4} delay={1.8}>
        {'/ → index.html\n/about/ → about/index.html'}
      </Label>

      {/* step 6: CloudFront in front */}
      <NetNode kind="user" x={60} y={EP[1]} size={60} tone="info" label="visitor" show={cdn} />
      <NetNode kind="cloud" x={180} y={EP[1]} size={64} tone="info" label="CloudFront" show={cdn} delay={0.3} />
      <Arrow from={[90, EP[1]]} to={[148, EP[1]]} tone="info" label="https" labelSize="xs" show={cdn} delay={0.6} />
      <Arrow from={[212, EP[1]]} to={[EP[0] - 110, EP[1]]} tone="muted" show={cdn} delay={0.8} />
      <Label x={300} y={520} size="sm" wrap={520} show={cdn} delay={1.2}>
        HTTPS, your own domain and caching near users; the bucket can stay private
      </Label>
      <Label x={300} y={620} size="sm" tone="muted" wrap={520} show={cdn} delay={1.8}>
        still files only: no server-side code, no database
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 7} delay={0.2}>
        Turn on website hosting, set index and error documents, and allow public s3:GetObject. S3 serves files only, over HTTP; put CloudFront in front for HTTPS and a custom domain.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A bucket as a website',
  steps: [
    { caption: 'A website that is only files: HTML, CSS, JavaScript, images. Nothing runs on a server, so the site is **static**. Could the bucket itself serve them, with no server at all?', duration: 10000 },
    { caption: 'Turn on **static website hosting**. Name the **index document**, `index.html`, and the **error document**, `404.html`. S3 gives the bucket a **website endpoint**, an HTTP address containing `s3-website`.', duration: 12000 },
    {
      caption: 'A browser asks for `/`. The bucket is still **private**, the S3 default, and website visitors are anonymous. So S3 answers **403 Forbidden**.',
      duration: 10500,
      checkpoint: {
        prompt: 'Website hosting is on, but the bucket is still private. A browser requests `/`. What comes back?',
        options: ['the index.html page', '403 Forbidden', '404 Not Found'],
        answer: 1,
        explanation: 'Website requests carry no credentials, so a private bucket refuses them: 403 Forbidden.',
      },
    },
    { caption: 'Make the files public: turn off Block Public Access for this bucket and add a **bucket policy** allowing `s3:GetObject` to everyone (`"Principal": "*"`) on every object in `my-site`.', duration: 12000 },
    { caption: 'Ask again. `/` names no file, so the endpoint fills in the index document and returns `index.html`. A folder-like path works the same way: `/about/` returns `about/index.html`.', duration: 11500 },
    { caption: 'A request for `/missing` matches no object. S3 returns your error document, `404.html`, with a "not found" status, instead of a bare error.', duration: 9500 },
    { caption: 'Limits: the endpoint is **HTTP only** with a long AWS name, and nothing server-side runs. Real sites put **CloudFront**, AWS\'s content delivery network, in front for HTTPS, a custom domain and caching.', duration: 12500 },
    { caption: 'The interview answer: enable static website hosting on a bucket, set the index and error documents, and allow public `s3:GetObject` with a bucket policy. S3 serves files only, over HTTP; put CloudFront in front for HTTPS and a custom domain.', duration: 12500 },
  ],
  Scene,
});

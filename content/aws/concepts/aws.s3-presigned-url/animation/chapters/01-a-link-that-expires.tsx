'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your server ink · user info · S3 bucket (private) success · the signed link accent
 *   requests warning · file delivered success · refused danger
 * Times, names and the signature value are illustrative.
 */

const SERVER: Point = [120, 250];
const USER: Point = [120, 590];
const S3: Point = [860, 590];
const URL_Y = 420;
const PARTS = [
  { x: 335, w: 230, text: 'reports/q3.pdf', note: 'which object' },
  { x: 535, w: 150, text: 'Expires=300', note: 'valid 5 min' },
  { x: 715, w: 190, text: 'Credential=…', note: 'who signed' },
  { x: 885, w: 130, text: 'Sig=9e2c…', note: 'proof' },
];

type Try = { at: string; label: string; ok: boolean; result: string };
const TRIES: Record<number, Try> = {
  0: { at: '', label: 'GET q3.pdf', ok: false, result: '403 private' },
  3: { at: 't = 2 min', label: 'GET signed URL', ok: true, result: 'q3.pdf' },
  4: { at: 't = 3 min', label: 'key → salaries.pdf', ok: false, result: '403 bad signature' },
  5: { at: 't = 6 min', label: 'GET signed URL', ok: false, result: '403 expired' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const tr = TRIES[s];
  const linkOn = s >= 2 && diagram;
  const tone: Tone = tr?.ok ? 'success' : 'danger';

  return (
    <>
      <SceneTitle sub="a signed link to one private object, with an expiry">Presigned URLs</SceneTitle>

      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={80} label="your server" show={diagram && s >= 1} />
      <NetNode kind="user" x={USER[0]} y={USER[1]} size={80} tone="info" label="user" sub="no AWS account" show={diagram} />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={90} tone="success" label="bucket: private" sub="reports/q3.pdf" show={diagram} />

      {/* step 1: the code */}
      <CodeBlock
        code={'url = s3.generate_presigned_url(\n    "get_object",\n    Params={"Bucket": "reports", "Key": "q3.pdf"},\n    ExpiresIn=300)'}
        x={200}
        y={190}
        w={790}
        lineNumbers={false}
        highlight={s === 1 ? [4] : []}
        show={s === 1}
      />
      <Label x={595} y={430} size="sm" tone="muted" show={s === 1} delay={1.2} wrap={700}>
        computed on your server with its secret key: no call to AWS
      </Label>

      {/* the link, part by part */}
      {PARTS.map((p, i) => (
        <Box key={`p${i}`} x={p.x} y={URL_Y} w={p.w - 8} h={56} tone="accent" fill={s === 4 && i === 0 ? 'soft' : 'surface'} label={s >= 4 && s === 4 && i === 0 ? 'salaries.pdf' : p.text} mono labelSize="xs" show={linkOn} delay={s === 2 ? 0.3 + i * 0.4 : 0} />
      ))}
      {PARTS.map((p, i) => (
        <Label key={`n${i}`} x={p.x} y={URL_Y - 50} size="xs" tone="muted" show={s === 2} delay={0.5 + i * 0.4}>
          {p.note}
        </Label>
      ))}
      <Label x={610} y={URL_Y + 60} size="sm" tone="accent" show={s === 2} delay={2.4} wrap={680}>
        the signature is computed from every part; the secret key itself is never in the link
      </Label>
      {s === 2 && <Travel key="hand" path={[[SERVER[0], SERVER[1] + 60], [USER[0], USER[1] - 60]]} label="link" size="xs" tone="accent" absorb delay={3} duration={1.4} />}

      {/* the clock */}
      <Label x={500} y={230} size="lg" mono tone={s === 5 ? 'danger' : 'ink'} show={!!tr?.at} key={`t${s}`}>
        {tr?.at ?? ''}
      </Label>
      <Label x={500} y={275} size="sm" tone="muted" show={!!tr?.at}>
        link created at t = 0, expires at t = 5 min
      </Label>

      {/* attempts */}
      {tr && <Travel key={`q${s}`} path={[[USER[0] + 45, USER[1] - 10], [S3[0] - 50, S3[1] - 10]]} label={tr.label} size="xs" tone="warning" absorb delay={0.5} duration={1.8} />}
      {tr && <Travel key={`r${s}`} path={[[S3[0] - 50, S3[1] + 30], [USER[0] + 45, USER[1] + 30]]} label={tr.result} size="xs" tone={tone} glow delay={2.6} duration={1.8} />}
      <Label x={490} y={680} size="sm" tone={tone} show={!!tr && s >= 3} delay={2.6} wrap={500}>
        {s === 3 ? 'signature matches and time is left: file returned' : s === 4 ? 'an edited link no longer matches its signature' : s === 5 ? 'past the expiry: refused, though the link is unchanged' : ''}
      </Label>

      {/* step 6: uploads */}
      {s === 6 && <Travel key="up" path={[[USER[0] + 45, USER[1] - 10], [S3[0] - 50, S3[1] - 10]]} label="PUT photo.jpg (signed)" size="xs" tone="warning" absorb delay={0.6} duration={2.2} />}
      <Label x={490} y={680} size="sm" tone="success" show={s === 6} delay={2.8} wrap={560}>
        presigned upload: the file goes straight to S3, not through your server
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 7} delay={0.2}>
        A presigned URL is signed with your server&apos;s credentials and grants access to one object until it expires. S3 checks the signature and the time on every request, and the bucket stays private.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A link that expires',
  steps: [
    { caption: 'A user needs the report `q3.pdf`, but the bucket is **private**. Their browser has no AWS credentials, so S3 answers **403**. You don\'t want to make the whole bucket public.', duration: 10500 },
    { caption: 'Your server has AWS credentials allowed to read the file. It calls `generate_presigned_url` with an expiry of **300 seconds**. This runs on the server itself; it doesn\'t even call AWS.', duration: 11000 },
    { caption: 'The result is an ordinary link carrying the object, the expiry, who signed it and a **signature**: a code computed from all those parts with the server\'s secret key. The server hands the link to the user.', duration: 13000 },
    { caption: 'Two minutes later the user opens the link. S3 recomputes the signature from the request, gets the same value, sees time is left, and returns the file. No AWS account needed.', duration: 11500 },
    { caption: 'A curious user edits the key to `salaries.pdf`. The signature was computed for `q3.pdf`, so it no longer matches and S3 answers **403**. Nothing in the link can be changed.', duration: 11500 },
    {
      caption: 'At minute six the unchanged link is tried again. It expired at minute five, so S3 answers **403**. The bucket was private the whole time.',
      duration: 10500,
      checkpoint: {
        prompt: 'The link was made with `ExpiresIn=300`. The user opens the same, unchanged link 6 minutes later. What happens?',
        options: ['The file downloads', '403: the request has expired', 'S3 makes a fresh link'],
        answer: 1,
        explanation: 'S3 checks the expiry on every request. After 300 seconds the signed link is refused.',
      },
    },
    { caption: 'Uploads work the same way. A presigned `put_object` link lets the browser upload a photo **straight to S3**, so big files never pass through your servers.', duration: 10000 },
    { caption: 'The interview answer: a presigned URL is signed with your server\'s credentials and grants access to one object until an expiry. S3 verifies the signature and the time on each request, so the bucket stays private and old links stop working.', duration: 12500 },
  ],
  Scene,
});

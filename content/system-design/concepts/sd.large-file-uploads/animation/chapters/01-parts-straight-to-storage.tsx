'use client';
import { Arrow, Cells, Label, Meter, NetNode, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the user's app ink · our API server info · object storage success
 *   file data in flight warning · the presigned URL accent · failures danger
 * 5 GB / 500 MB = 10 parts (illustrative part size).
 */

const APP: [number, number] = [150, 330];
const API: [number, number] = [500, 210];
const STORE: [number, number] = [850, 330];
const PX = 110;
const PY = 640;
const CELL = 64;
const GAP = 14;
const px = (i: number) => cellX(PX, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const naive = s <= 1;
  const parts = s >= 3 && s <= 5;

  const partTone = (i: number): Tone | undefined => {
    if (s === 3) return i < 6 ? 'success' : i < 9 ? 'warning' : undefined;
    if (s === 4) return i === 6 ? 'danger' : 'success';
    if (s === 5) return 'success';
    return undefined;
  };
  const highlight: Record<number, Tone> = {};
  for (let i = 0; i < 10; i++) {
    const t = partTone(i);
    if (t) highlight[i] = t;
  }

  return (
    <>
      <SceneTitle sub="a 5 GB video, uploaded reliably">Large file uploads</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={100} label="user's app" tone="ink" show={s <= 5} />
      <NetNode kind="server" x={API[0]} y={API[1]} size={90} label="API server" tone={s === 1 ? 'danger' : 'info'} glow={s === 1} show={s <= 5} />
      <NetNode kind="storage" x={STORE[0]} y={STORE[1]} size={100} label="object storage" tone="success" glow={s === 5} show={s <= 5} />

      {/* steps 0-1: one big request through the API server */}
      <Arrow from={[APP[0] + 55, APP[1] - 20]} to={[API[0] - 50, API[1] + 10]} tone="warning" show={naive} />
      <Arrow from={[API[0] + 50, API[1] + 10]} to={[STORE[0] - 55, STORE[1] - 20]} tone="warning" show={naive} />
      {s === 0 && <Travel key="blob" path={[[APP[0] + 55, APP[1] - 20], [API[0] - 50, API[1] + 10]]} label="5 GB" tone="warning" delay={0.3} duration={2.4} />}
      <Meter x={330} y={470} w={340} value={c.pick({ 0: 0.9, 2: 0 })} tone={s === 1 ? 'danger' : 'warning'} label="one request" valueLabel={s === 1 ? 'dropped at 90%' : 'uploading…'} duration={3} show={naive} />
      <Label x={500} y={560} size="sm" tone="danger" wrap={720} show={s === 1} delay={0.4}>
        Start again from 0%. And the API server spent minutes just passing bytes along.
      </Label>

      {/* step 2: ask for a presigned URL */}
      {s === 2 && <Travel key="ask" path={[[APP[0] + 55, APP[1] - 30], [API[0] - 50, API[1]]]} label="upload video.mp4?" size="xs" tone="ink" absorb delay={0.2} duration={1} />}
      {s === 2 && <Travel key="url" path={[[API[0] - 50, API[1] + 30], [APP[0] + 55, APP[1] - 5]]} label="presigned URL" size="xs" tone="accent" glow delay={1.6} duration={1.1} />}
      <Label x={500} y={480} size="sm" tone="accent" wrap={760} show={s === 2} delay={2.6}>
        A link signed with the server's key: it allows uploading this one file, for 15 minutes. No secret keys leave the server.
      </Label>

      {/* steps 3-5: parts go straight to storage */}
      <Cells values={Array.from({ length: 10 }, (_, i) => `p${i + 1}`)} x={PX} y={PY} cell={CELL} gap={GAP} highlight={highlight} indices={false} label="video.mp4 cut into 10 parts of 500 MB" show={parts} />
      <Arrow from={[APP[0] + 60, APP[1] + 20]} to={[STORE[0] - 60, STORE[1] + 20]} tone="accent" label="direct, with the presigned URL" show={parts} />
      {s === 3 &&
        [0, 1, 2].map((i) => (
          <Travel key={`p${i}`} path={[[APP[0] + 60, APP[1] + 20 + (i - 1) * 26], [STORE[0] - 60, STORE[1] + 20 + (i - 1) * 26]]} label={`p${7 + i}`} size="xs" tone="warning" delay={0.3 + i * 0.25} duration={1.6} absorb />
        ))}
      <Label x={470} y={470} size="sm" tone="muted" show={s === 3} delay={0.6}>
        3 parts at a time, in parallel
      </Label>
      {s === 4 && <Travel key="retry" path={[[px(6), PY - 40], [STORE[0], 560], [STORE[0], STORE[1] + 55]]} label="retry p7" size="xs" tone="warning" delay={1.2} duration={1.4} absorb />}
      <Label x={470} y={470} size="sm" tone="danger" wrap={600} show={s === 4} delay={0.4}>
        Only p7 failed. Storage already has the other nine, so only p7 is sent again.
      </Label>
      {s === 5 && <Travel key="done" path={[[APP[0] + 60, APP[1] + 20], [STORE[0] - 60, STORE[1] + 20]]} label="complete" size="xs" tone="ink" delay={0.2} duration={1.1} absorb />}
      {s === 5 && <Travel key="notify" path={[[STORE[0] - 30, STORE[1] - 55], [API[0] + 50, API[1] + 15]]} label="uploaded" size="xs" tone="success" delay={1.8} duration={1} absorb />}
      <Label x={470} y={470} size="sm" tone="success" wrap={600} show={s === 5} delay={1.2}>
        Storage joins the parts into one file and tells the API server, which records it.
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'one request via API', 'presigned + multipart']}
        colW={[270, 300, 320]}
        rowH={72}
        rows={[
          ['API server load', 'streams all 5 GB', 'one tiny request'],
          ['drop at 90%', 'start from zero', 'retry one part'],
          ['speed', 'one long stream', 'parts in parallel'],
          ['credentials', 'stay on server', 'short-lived link'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={430} size="md" wrap={840} show={s === 7} delay={0.2}>
        Don't stream big files through the API. Hand out a short-lived presigned URL, upload parts straight to storage in parallel, retry only failed parts, then complete.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Parts straight to storage',
  steps: [
    { caption: 'The simple way: the app sends the whole 5 GB video to our **API server** in one request, and the server forwards it to **object storage**, a service built for huge files.', duration: 10000 },
    { caption: 'At 90% the phone switches networks and the connection drops. One request means one chance: the upload starts again from zero. Meanwhile the API server spent minutes just passing bytes along.', duration: 11500 },
    { caption: 'Better: the app asks the API server for permission. The server checks the user and returns a **presigned URL**: a link signed with the server\'s key that allows uploading this one file, for a short time.', duration: 12000 },
    { caption: 'The app cuts the video into 10 parts of 500 MB and uploads them **directly to storage** with that URL, several at a time. This is a **multipart upload**. The API server is not in the data path at all.', duration: 12000 },
    {
      caption: 'Part 7 fails. Storage remembers which parts arrived, so only part 7 is sent again. After a crash, the app can ask which parts are done and **resume** from there.',
      duration: 11000,
      checkpoint: {
        prompt: 'Nine parts have uploaded, and part 7 fails. What has to be sent again?',
        options: ['The whole 5 GB file', 'Part 7 only', 'Parts 7 to 10'],
        answer: 1,
        explanation: 'Each part is uploaded and acknowledged on its own, and storage keeps the ones that arrived. Only the failed part is retried.',
      },
    },
    { caption: 'When every part is in, the app sends **complete**. Storage joins the parts into one file and notifies the API server, which records the video and starts processing it.', duration: 10500 },
    { caption: 'Compared: the API server handles one tiny request instead of 5 GB, a drop costs one part instead of everything, parts upload in parallel, and the client only ever gets a short-lived link.', duration: 11500 },
    { caption: 'The interview answer: I hand out a short-lived presigned URL, the client uploads straight to object storage as a multipart upload in parallel, retries only failed parts, and a final complete call joins them.', duration: 11000 },
  ],
  Scene,
});

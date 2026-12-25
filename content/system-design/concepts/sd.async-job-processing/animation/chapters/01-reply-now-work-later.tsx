'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user and web server ink · the job queue info · the worker accent
 *   job messages in flight warning · a slow blocked request danger · a finished job success
 * The ten-minute encode time is illustrative.
 */

const USER: [number, number] = [100, 250];
const WEB: [number, number] = [340, 250];
const QUEUE: [number, number] = [600, 250];
const WORKER: [number, number] = [870, 250];

const STATUS: Record<number, string> = { 1: 'queued', 2: 'processing', 3: 'processing', 4: 'done' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s >= 1 && s <= 5;
  const status = STATUS[s] ?? 'done';
  const rows = s === 5 ? [['42', 'cat.mp4', 'done'], ['43', 'dog.mp4', 'processing'], ['44', 'trip.mp4', 'queued']] : [['42', 'cat.mp4', status]];
  const rowTone = (st: string) => (st === 'done' ? 'success' : st === 'processing' ? 'accent' : 'info');

  return (
    <>
      <SceneTitle sub="reply at once, do the slow part in the background">Background jobs</SceneTitle>

      <NetNode kind="user" x={USER[0]} y={USER[1]} label="user" size={96} show={s <= 5} />
      <NetNode kind="server" x={WEB[0]} y={WEB[1]} label="web server" size={96} tone={s === 0 ? 'danger' : 'ink'} glow={s === 0} show={s <= 5} />

      {/* step 0: the slow work done inside the request */}
      {s === 0 && <Travel key="up0" path={[[USER[0] + 55, USER[1]], [WEB[0] - 55, WEB[1]]]} label="upload" size="xs" tone="warning" absorb duration={0.9} />}
      <Meter x={200} y={420} w={600} h={22} value={0.85} tone="danger" label="encoding inside the request" valueLabel="10 min" duration={7} delay={1} show={s === 0} />
      <Label x={500} y={520} size="sm" tone="danger" wrap={820} show={s === 0} delay={3}>
        the user stares at a spinner, the request may time out, and this server is busy the whole time
      </Label>

      {/* the async version */}
      <Box x={QUEUE[0]} y={QUEUE[1]} w={180} h={84} label="job queue" tone="info" fill="soft" show={flow} />
      <NetNode kind="cpu" x={WORKER[0]} y={WORKER[1]} label="worker" size={96} tone="accent" active={s >= 2 && s <= 3} show={flow} />
      <Arrow from={[WEB[0] + 52, WEB[1]]} to={[QUEUE[0] - 92, QUEUE[1]]} tone="info" show={flow} />
      <Arrow from={[QUEUE[0] + 92, QUEUE[1]]} to={[WORKER[0] - 52, WORKER[1]]} tone="info" show={flow} />

      {s === 1 && <Travel key="up1" path={[[USER[0] + 55, USER[1]], [WEB[0] - 55, WEB[1]]]} label="upload" size="xs" tone="warning" absorb duration={0.8} />}
      {s === 1 && <Travel key="job" path={[[WEB[0] + 55, WEB[1]], [QUEUE[0], QUEUE[1] - 4]]} label="job 42" size="xs" tone="warning" absorb delay={1} duration={0.9} />}
      {s === 1 && <Travel key="reply" path={[[WEB[0] - 55, WEB[1] + 30], [USER[0] + 55, USER[1] + 30]]} label="202: processing" size="xs" tone="success" absorb delay={2.2} duration={0.9} />}
      <Label x={USER[0] + 120} y={USER[1] - 95} size="xs" tone="success" show={s === 1} delay={3}>
        reply in well under a second
      </Label>

      {s === 2 && <Travel key="pull" path={[[QUEUE[0], QUEUE[1]], [WORKER[0] - 55, WORKER[1]]]} label="job 42" size="xs" tone="warning" absorb duration={0.9} />}
      <Meter x={770} y={385} w={200} h={18} value={c.pick({ 2: 0.4, 3: 0.7, 4: 1 })} tone={s >= 4 ? 'success' : 'accent'} label="encoding" duration={3} delay={s === 2 ? 1 : 0} show={s >= 2 && s <= 4} />

      {/* polling the job status */}
      {s === 3 && <Travel key="poll" path={[[USER[0], USER[1] + 60], [USER[0], 476], [240, 476]]} label="GET /jobs/42" size="xs" tone="muted" absorb duration={1} />}
      {s === 4 && <Travel key="poll2" path={[[USER[0], USER[1] + 60], [USER[0], 476], [240, 476]]} label="GET /jobs/42" size="xs" tone="muted" absorb delay={1.4} duration={1} />}
      <Table
        x={250}
        y={450}
        columns={['job_id', 'video', 'status']}
        colW={[150, 200, 220]}
        rowH={52}
        rows={rows}
        rowKeys={rows.map((r) => r[0]!)}
        highlightRows={Object.fromEntries(rows.map((r, i) => [i, rowTone(r[2]!)]))}
        show={flow}
        delay={s === 1 ? 1.4 : 0}
      />
      <Label x={500} y={640} size="sm" tone="success" wrap={860} show={s === 4} delay={1.2}>
        the worker marks it done and saves the result; the next poll (or a notification) tells the user
      </Label>

      {['worker 2', 'worker 3'].map((w, i) => (
        <Box key={w} x={900} y={500 + i * 70} w={150} h={54} label={w} labelSize="sm" tone="accent" fill="soft" show={s === 5} delay={0.4 + i * 0.3} />
      ))}
      <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 5} delay={0.4}>
        a burst just lengthens the queue; a crashed worker's job is handed out again
      </Label>

      <Table
        x={60}
        y={180}
        columns={['web server', 'worker']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['save input, record job', 'pull job from queue'],
          ['enqueue job id', 'do the slow work'],
          ['reply 202 + job id', 'update status, store result'],
        ]}
        show={s >= 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.2}>
        The request path stays fast; the slow work scales separately, behind the queue.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Reply now, work later',
  steps: [
    { caption: 'A user uploads a video that needs about ten minutes of encoding (illustrative). If the web server encodes it **inside the request**, the user waits on a spinner, the request may time out, and the server is tied up the whole time.', duration: 12000 },
    { caption: 'The background-job version: the server saves the file, records **job 42** as queued, puts a small message with the job id on a **job queue**, and replies at once with **202 Accepted** (meaning "received, not finished yet").', duration: 13000 },
    { caption: 'A separate process, a **worker**, pulls job 42 off the queue, marks it processing and starts encoding. The web server is already free to answer other users.', duration: 10500 },
    {
      caption: 'While the worker encodes, the user\'s app asks `GET /jobs/42`. The status row says **processing**, so the app shows a progress message instead of a frozen page.',
      duration: 11000,
      checkpoint: {
        prompt: 'The worker is halfway through encoding. The app calls GET /jobs/42. What comes back?',
        options: ['The finished video', 'status: processing', 'The request waits until encoding ends'],
        answer: 1,
        explanation: 'The status endpoint just reads the job row, which the worker keeps up to date, so it answers immediately.',
      },
    },
    { caption: 'Encoding ends. The worker stores the result and sets the status to **done**. The next poll, or a push notification, tells the user the video is ready.', duration: 10500 },
    { caption: 'Two more wins. A burst of uploads just makes the queue longer; add workers to drain it. If a worker crashes mid-job, the job was never acknowledged, so the queue hands it to another worker: jobs must be safe to run twice.', duration: 13000 },
    { caption: 'The interview answer: for long tasks, reply immediately with a job id, put the work on a queue, let workers process it in the background and update a status the client can poll or be notified about.', duration: 11000 },
  ],
  Scene,
});

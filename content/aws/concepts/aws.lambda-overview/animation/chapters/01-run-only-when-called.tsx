'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the EC2 server and its bill ink / muted when idle · Lambda functions and their runs accent
 *   events (requests) in flight warning · the execution role success · limits danger
 * Request times, counts and bill shapes are illustrative; Lambda run widths are exaggerated to be visible.
 */

const CODE = `import json

def handler(event, context):
    name = event.get("name", "world")
    return {"statusCode": 200,
            "body": json.dumps({"hello": name})}`;

const CALLS = [2, 7.5, 9, 13, 18.5, 21];
const EC2_LANE: Lane = {
  id: 'ec2',
  label: 'EC2',
  segments: [{ start: 0, end: 24, tone: 'muted', label: 'running and billed all day' }],
};
const LAMBDA_LANE: Lane = {
  id: 'lambda',
  label: 'Lambda',
  segments: CALLS.map((h) => ({ start: h, end: h + 0.35, tone: 'accent' as const })),
};
const TL = { x: 60, y: 300, w: 880, labelW: 150 };
const hx = (h: number) => TL.x + TL.labelW + (h / 24) * (TL.w - TL.labelW);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const timeline = s === 0 || s === 2 || s === 4;

  return (
    <>
      <SceneTitle sub="code that runs only when an event calls it">AWS Lambda</SceneTitle>

      {/* the day: EC2 vs Lambda */}
      <Timeline lanes={s === 0 ? [EC2_LANE] : [EC2_LANE, LAMBDA_LANE]} x={TL.x} y={TL.y} w={TL.w} laneH={90} domain={[0, 24]} ticks={[0, 6, 12, 18, 24]} tickFormat={(v) => `${v}h`} labelW={TL.labelW} show={timeline} />
      {timeline && CALLS.map((h, k) => (
        <Travel key={`ev${s}${k}`} path={[[hx(h), 220], [hx(h), s === 0 ? TL.y + 20 : TL.y + 110]]} size="xs" tone="warning" label="req" delay={0.3 + k * 0.35} duration={0.8} absorb />
      ))}
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.4}>
        a small API: a few requests a day, the server idle in between
      </Label>
      <Label x={500} y={610} size="sm" tone="accent" wrap={820} show={s === 2} delay={1.4}>
        Lambda runs only during each request and is billed per millisecond of it
      </Label>
      <Box x={290} y={600} w={400} h={70} label="EC2 bill: every hour of the day" labelSize="sm" tone="ink" fill="soft" show={s === 4} delay={0.4} />
      <Box x={710} y={600} w={400} h={70} label="Lambda bill: 6 short runs" labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={0.8} />

      {/* step 1: what you upload */}
      <CodeBlock x={60} y={170} w={600} code={CODE} lineH={40} highlight={[3]} show={s === 1} />
      <Box x={820} y={240} w={250} h={60} label="memory: 512 MB" sub="more memory, more CPU" labelSize="xs" tone="ink" show={s === 1} delay={0.6} />
      <Box x={820} y={340} w={250} h={60} label="execution role" sub="what it may touch" labelSize="xs" tone="success" fill="soft" show={s === 1} delay={1} />
      <Label x={500} y={520} size="sm" wrap={860} show={s === 1} delay={1.4}>
        you upload a handler and its code; no server to start, patch or size
      </Label>

      {/* step 3: a burst runs many copies */}
      <NetNode kind="user" x={170} y={420} size={80} tone="warning" label="100 requests at once" show={s === 3} />
      {[0, 1, 2, 3, 4].map((k) => (
        <NetNode key={`f${k}`} kind="function" x={620} y={210 + k * 110} size={74} tone="accent" label={k === 4 ? '… 100 copies' : undefined} show={s === 3} delay={0.8 + k * 0.2} />
      ))}
      {s === 3 && [0, 1, 2, 3, 4].map((k) => (
        <Travel key={`b${k}`} path={[[215, 420], [580, 210 + k * 110]]} size="xs" tone="warning" delay={0.3 + k * 0.15} duration={1} absorb />
      ))}
      <Label x={830} y={420} size="sm" tone="accent" wrap={260} show={s === 3} delay={1.8}>
        one request per copy, side by side: concurrency
      </Label>

      {/* step 5: permissions */}
      <NetNode kind="function" x={200} y={420} size={90} tone="accent" label="function" show={s === 5} />
      <Box x={500} y={420} w={260} h={70} label="execution role" sub="s3:GetObject on photos" labelSize="sm" tone="success" fill="soft" show={s === 5} delay={0.4} />
      <NetNode kind="storage" x={820} y={420} size={90} tone="ink" label="S3 bucket: photos" show={s === 5} delay={0.8} />
      {s === 5 && <Travel key="perm" path={[[250, 420], [370, 420], [630, 420], [770, 420]]} label="read photo" size="xs" tone="success" delay={1.2} duration={1.6} absorb />}
      <Label x={500} y={600} size="sm" wrap={820} show={s === 5} delay={1.6}>
        the role gives short-lived credentials: no access keys in the code
      </Label>

      {/* step 6: limits and EC2 vs Lambda */}
      <Label x={270} y={210} size="md" tone="accent" show={s === 6}>
        Lambda
      </Label>
      <Label x={730} y={210} size="md" tone="ink" show={s === 6}>
        EC2
      </Label>
      {['event-driven, spiky, quiet', 'max 15 minutes per call', 'stateless; cold starts'].map((t, i) => (
        <Box key={`l${i}`} x={270} y={300 + i * 100} w={420} h={76} label={t} labelSize="sm" tone={i === 0 ? 'accent' : 'danger'} fill="soft" show={s === 6} delay={i * 0.3} />
      ))}
      {['long-running processes', 'steady heavy traffic', 'full control of the machine'].map((t, i) => (
        <Box key={`e${i}`} x={730} y={300 + i * 100} w={420} h={76} label={t} labelSize="sm" tone="ink" fill="soft" show={s === 6} delay={1 + i * 0.3} />
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Lambda runs your function only when called, scales by running copies in parallel, and bills per request and per millisecond; idle is free.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Run only when called',
  steps: [
    { caption: 'A small API gets a handful of requests a day. On **EC2** a server runs all day to answer them, and you pay for every hour it runs, although it is idle almost all the time.', duration: 12000 },
    { caption: 'With **Lambda** you upload just a **function**: a handler that receives an `event` and returns a result. You choose a memory size and an **execution role**, an IAM role saying what the function may access.', duration: 13000 },
    { caption: 'Each request is an **event** that invokes the function. AWS prepares an **execution environment**, a small sandbox with your code, runs the handler, and keeps it for reuse. Between requests nothing runs.', duration: 13000 },
    { caption: 'A burst: 100 requests at the same moment. Lambda runs 100 copies side by side, each handling one request. This is **concurrency**, and you configured no servers to get it.', duration: 11500 },
    {
      caption: 'Billing: Lambda charges per request plus run time in **milliseconds** times the memory you chose. EC2 charges for every second the instance runs, busy or idle.',
      duration: 12000,
      checkpoint: {
        prompt: 'No requests arrive for six hours. What does Lambda charge for compute in that time?',
        options: ['The same as a small EC2 instance', 'Nothing: it bills only while the function runs', 'A fixed hourly fee per function'],
        answer: 1,
        explanation: 'Lambda bills per request and per millisecond of run time, so a quiet function costs nothing for compute.',
      },
    },
    { caption: 'Permissions come from the execution role. The function reads a photo from S3 with short-lived credentials the role provides, so no access keys live in the code.', duration: 11000 },
    { caption: 'Limits shape the choice. A call runs **15 minutes** at most, functions must be **stateless** because environments come and go, and a new environment starts slower, a **cold start**. Long-running or steady heavy work often suits EC2.', duration: 14000 },
    { caption: 'The interview answer: Lambda runs your function only when an event calls it, scales by running more copies in parallel, and bills per request and per millisecond of run time times memory, with nothing for idle time. Calls are capped at 15 minutes.', duration: 13000 },
  ],
  Scene,
});

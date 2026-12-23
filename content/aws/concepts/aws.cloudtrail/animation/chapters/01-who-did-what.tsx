'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   people and tools ink · AWS API muted · CloudTrail accent · the API call in flight warning
 *   the deleted bucket danger · long-term storage info · CloudWatch (for comparison) success
 * The event, role name, time and IP are illustrative (IP from a documentation range).
 */

const API: [number, number] = [420, 400];
const BUCKET: [number, number] = [700, 300];
const TRAIL: [number, number] = [700, 520];
const SOURCES: { kind: 'user' | 'client' | 'function'; label: string; y: number }[] = [
  { kind: 'user', label: 'console', y: 250 },
  { kind: 'client', label: 'CLI', y: 400 },
  { kind: 'function', label: 'SDK code', y: 550 },
];
const EVENT = 'eventTime: 2026-12-20T03:12:44Z\neventName: DeleteBucket\nuserIdentity: role/deploy-bot\nsourceIPAddress: 203.0.113.7\nbucketName: prod-invoices';
const LOOKUP = 'ct = boto3.client("cloudtrail")\nct.lookup_events(LookupAttributes=[\n  {"AttributeKey": "EventName",\n   "AttributeValue": "DeleteBucket"}])';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s >= 1 && s <= 3;

  return (
    <>
      <SceneTitle sub="every API call: who, what, when, from where">CloudTrail</SceneTitle>

      {/* hook */}
      <NetNode kind="storage" x={500} y={360} size={120} tone="danger" label="prod-invoices" sub="bucket deleted at night" glow show={s === 0} />
      <Label x={500} y={540} size="lg" tone="danger" show={s === 0} delay={0.8}>
        Who deleted it?
      </Label>

      {/* every action is an API call */}
      {SOURCES.map((src) => (
        <NetNode key={src.label} kind={src.kind} x={110} y={src.y} size={70} label={src.label} show={flow} />
      ))}
      {SOURCES.map((src) => (
        <Arrow key={`a${src.label}`} from={[150, src.y]} to={[API[0] - 55, API[1]]} tone="muted" show={flow} />
      ))}
      <NetNode kind="cloud" x={API[0]} y={API[1]} size={96} label="AWS API" show={flow} />
      <NetNode kind="storage" x={BUCKET[0]} y={BUCKET[1]} size={80} label="prod-invoices" tone={s >= 1 ? 'danger' : 'ink'} show={flow} />
      <Arrow from={[API[0] + 55, API[1] - 20]} to={[BUCKET[0] - 50, BUCKET[1]]} tone="muted" show={flow} />
      {s === 1 && <Travel key="call" path={[[150, SOURCES[2]!.y], [API[0], API[1]], [BUCKET[0] - 50, BUCKET[1]]]} label="DeleteBucket" size="xs" tone="warning" glow duration={2.4} delay={0.4} />}

      {/* CloudTrail records it */}
      <NetNode kind="queue" x={TRAIL[0]} y={TRAIL[1]} size={84} tone="accent" label="CloudTrail" glow={s === 2} show={s >= 2 && flow} />
      <Arrow from={[API[0] + 55, API[1] + 20]} to={[TRAIL[0] - 50, TRAIL[1]]} tone="accent" show={s >= 2 && flow} />
      {s === 2 && <Travel key="ev" path={[[API[0] + 55, API[1] + 20], [TRAIL[0] - 50, TRAIL[1]]]} label="event" size="xs" tone="accent" absorb delay={0.3} duration={1.2} />}
      <Label x={880} y={TRAIL[1]} size="xs" tone="accent" show={s === 2} delay={1.2} wrap={200}>
        who · what · when · where · result
      </Label>

      {/* where events are kept */}
      <Box x={880} y={450} w={200} h={70} label="event history" sub="last 90 days" labelSize="xs" tone="accent" fill="soft" show={s === 3} delay={0.3} />
      <NetNode kind="storage" x={880} y={610} size={70} tone="info" label="trail → S3" sub="long-term" show={s === 3} delay={0.8} />
      <Arrow from={[TRAIL[0] + 45, TRAIL[1] - 15]} to={[780, 450]} tone="accent" show={s === 3} delay={0.3} />
      <Arrow from={[TRAIL[0] + 45, TRAIL[1] + 15]} to={[840, 610]} tone="info" show={s === 3} delay={0.8} />

      {/* the event itself and the lookup */}
      <CodeBlock x={40} y={170} w={600} lang="text" lineNumbers={false} size="xs" lineH={36} title="one CloudTrail event" code={EVENT} highlight={s === 5 ? [2, 3, 4] : []} show={s === 4 || s === 5} />
      <CodeBlock x={40} y={440} w={600} size="xs" lineH={36} code={LOOKUP} highlight={[4]} show={s === 5} />
      <Label x={820} y={360} size="sm" tone="danger" show={s === 5} delay={1} wrap={300}>
        the role deploy-bot, at 03:12, from 203.0.113.7
      </Label>

      {/* comparison */}
      <Swimlane x={40} y={170} w={450} h={470} title="CloudWatch" sub="how is it performing?" tone="success" show={s === 6} />
      <Swimlane x={510} y={170} w={450} h={470} title="CloudTrail" sub="who did what?" tone="accent" active show={s === 6} />
      <Table x={60} y={290} colW={[410]} rowH={56} columns={['watches']} rows={[['metrics: CPU, latency'], ['app logs'], ['alarms on health']]} show={s === 6} delay={0.3} />
      <Table x={530} y={290} colW={[410]} rowH={56} columns={['records']} rows={[['every AWS API call'], ['identity, time, source IP'], ['security audits']]} show={s === 6} delay={0.6} />

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        CloudTrail records every API call: who, what, when, from where, result. 90 days of management events by default; a trail keeps them in S3. CloudWatch = performance; CloudTrail = who did what.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who did what, and when',
  steps: [
    { caption: 'Monday morning: the production bucket `prod-invoices` is gone, deleted overnight. Nobody admits to it. Where would you even look?', duration: 9000 },
    { caption: 'Every action in AWS is an **API call**. Clicking in the console, typing a CLI command and running code with an SDK all send the same kind of request, here `DeleteBucket`.', duration: 11000 },
    { caption: 'Because every action goes through the API, **CloudTrail** can record each one as an **event**: who made it, what it was, when, from where, and whether it worked.', duration: 11000 },
    { caption: 'Calls that create, change or delete resources are kept automatically in the **event history** for 90 days. A **trail** copies events to an S3 bucket for as long as you need.', duration: 11500 },
    {
      caption: 'Here is the event for our deleted bucket. Two monitoring services come to mind: CloudWatch and CloudTrail.',
      duration: 9000,
      checkpoint: {
        prompt: 'Which service answers "who deleted this bucket"?',
        options: ['CloudWatch, from the bucket\'s metrics', 'CloudTrail, from the recorded API call', 'Neither, AWS does not record this'],
        answer: 1,
        explanation: 'CloudWatch tracks how things perform. CloudTrail records each API call with the identity that made it.',
      },
    },
    { caption: 'Look up events named `DeleteBucket`. The event shows the identity: the role `deploy-bot`, at 03:12, from IP 203.0.113.7. Now you know which automation to fix.', duration: 12000 },
    { caption: '**CloudWatch** watches how things **perform**: metrics, application logs, alarms. **CloudTrail** records **who did what** to the account. Keep the trail in a separate, locked account so an intruder cannot erase it.', duration: 13000 },
    { caption: 'The interview answer: CloudTrail records every AWS API call as an event with who, what, when, from where and the result. Recent management events are kept by default; a trail stores them in S3. CloudWatch is performance, CloudTrail is audit.', duration: 13500 },
  ],
  Scene,
});

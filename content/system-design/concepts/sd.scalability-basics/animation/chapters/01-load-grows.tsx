'use client';
import { Label, LineChart, Meter, NetNode, SceneTitle, Swimlane, Split, defineChapter, useLessonClock, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   load ink · system A (fixed capacity) danger · system B (adds capacity) success · servers ink
 * All numbers are illustrative: each server handles about 300 requests/second,
 * response time = 50 ms / (1 - utilisation), and B keeps each server under 40% busy.
 */

const CAP = 300;
const TS = Array.from({ length: 41 }, (_, i) => i / 4);
const load = (t: number) => 100 + 18 * t;
const serversB = (t: number) => Math.ceil(load(t) / 120);
const latA = (t: number) => 50 / (1 - load(t) / CAP);
const latB = (t: number) => 50 / (1 - load(t) / (serversB(t) * CAP));
const upTo = (f: (t: number) => number, until: number) => TS.filter((t) => t <= until).map((t) => [t, f(t)] as const);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const charts = s <= 4;
  const tLoad = c.pick<number>({ 0: 0, 1: 10 });
  const tA = c.pick<number>({ 0: 0, 2: 10 });
  const tB = c.pick<number>({ 0: 0, 4: 10 });
  const tNow = c.pick<number>({ 0: 0, 1: 10 });
  const nB = s >= 4 ? serversB(tNow) : 1;

  const loadSeries: Series[] = [{ id: 'load', points: upTo(load, Math.max(tLoad, 0.01)), tone: 'ink', label: 'load' }];
  const latSeries: Series[] = [
    ...(tA > 0 ? [{ id: 'a', points: upTo(latA, tA), tone: 'danger' as const, label: 'A' }] : []),
    ...(tB > 0 ? [{ id: 'b', points: upTo(latB, tB), tone: 'success' as const, label: 'B' }] : []),
  ];

  return (
    <>
      <SceneTitle sub="more load, same speed, by adding resources">What scalability means</SceneTitle>

      {/* system A: one fixed server */}
      <Swimlane x={40} y={150} w={400} h={250} title="system A: fixed capacity" tone="danger" active={s === 2 || s === 3} show={charts} />
      <NetNode kind="server" x={140} y={275} size={90} tone="ink" glow={s === 3} show={charts} />
      <Meter x={220} y={265} w={190} value={s >= 2 ? load(10) / CAP : load(0) / CAP} tone={s >= 2 ? 'danger' : 'ink'} label="busy" valueLabel={s >= 2 ? '93%' : '33%'} duration={2.5} show={charts} />
      <Label x={315} y={340} size="xs" tone="danger" show={s === 3} delay={0.4}>
        requests queue up
      </Label>

      {/* system B: adds servers */}
      <Swimlane x={40} y={430} w={400} h={260} title="system B: adds capacity" tone="success" active={s === 4} show={charts && s >= 4} />
      {[0, 1, 2].map((i) => (
        <NetNode key={i} kind="server" x={110 + i * 110} y={560} size={80} tone="ink" show={charts && s >= 4 && i < nB} delay={0.6 + i * 1} />
      ))}
      <Label x={240} y={655} size="xs" tone="success" show={charts && s >= 4} delay={3}>
        each server stays under 40% busy
      </Label>

      {/* the charts */}
      <LineChart x={520} y={180} w={400} h={170} xDomain={[0, 10]} yDomain={[0, 320]} xLabel="time" yLabel="load (requests/s)" series={loadSeries} show={charts} />
      <LineChart x={520} y={470} w={400} h={190} xDomain={[0, 10]} yDomain={[0, 800]} xLabel="time" yLabel="response time (ms)" series={latSeries} show={charts && s >= 2} />

      {/* step 5: performance vs scalability */}
      <Split
        x={40}
        y={150}
        w={920}
        h={480}
        leftTitle="performance problem"
        rightTitle="scalability problem"
        leftTone="warning"
        rightTone="danger"
        show={s === 5}
        left={
          <>
            <NetNode kind="user" x={224} y={170} size={80} tone="info" />
            <Label x={224} y={310} size="sm" wrap={380}>
              slow even for one user
            </Label>
            <Label x={224} y={390} size="xs" tone="muted" wrap={380}>
              fix: make the work faster (a better query)
            </Label>
          </>
        }
        right={
          <>
            {[0, 1, 2, 3, 4].map((i) => (
              <NetNode key={i} kind="user" x={84 + i * 70} y={170} size={60} tone="info" />
            ))}
            <Label x={224} y={310} size="sm" wrap={380}>
              fast for one, slow for many
            </Label>
            <Label x={224} y={390} size="xs" tone="muted" wrap={380}>
              fix: add capacity, or remove what blocks adding it
            </Label>
          </>
        }
      />

      <Label x={500} y={200} size="md" wrap={820} show={s === 6} delay={0.2}>
        Two ways to add capacity
      </Label>
      <NetNode kind="server" x={270} y={420} size={170} label="a bigger machine" tone="ink" show={s === 6} delay={0.5} />
      {[0, 1, 2].map((i) => (
        <NetNode key={`m${i}`} kind="server" x={610 + i * 120} y={420} size={90} label={i === 1 ? 'more machines' : undefined} tone="ink" show={s === 6} delay={1 + i * 0.3} />
      ))}
      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Scalability: handle growing load by adding resources, while response time stays acceptable and cost grows in step.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Load grows',
  steps: [
    { caption: 'An online shop runs on one server. **Load**, the work arriving, is measured here in requests per second. Today the server is a third busy and every page is quick.', duration: 10000 },
    { caption: 'The shop gets popular. Over time the load climbs from 100 to almost 300 requests per second. (All numbers in this lesson are illustrative.)', duration: 9500 },
    { caption: '**System A** keeps its one server. Response time barely moves at first, then **shoots up** as the server approaches its limit.', duration: 10000 },
    { caption: 'Why so sharp? When the server is busy almost all the time, new requests must **queue**, waiting for a free moment. The fuller it gets, the longer the line. Past the limit, requests time out.', duration: 12500 },
    {
      caption: '**System B** adds servers as load grows, so each one stays under 40% busy. Its response time stays **roughly flat**. That is a **scalable** system: more load, same speed, cost rising in step.',
      duration: 13000,
      checkpoint: {
        prompt: 'Load nearly triples. System B adds servers so each stays lightly busy. What happens to its response time?',
        options: ['It shoots up like system A', 'It stays roughly flat', 'It drops to zero'],
        answer: 1,
        explanation: 'Capacity grows with the load, so no server gets close to its limit and requests do not queue. Response time stays about the same.',
      },
    },
    { caption: 'Do not confuse it with **performance**. A performance problem is slow even for one user: fix the work. A scalability problem is fast for one user but slow for many: add capacity.', duration: 12500 },
    { caption: 'So scaling means adding capacity. There are two basic ways: a bigger machine, or more machines. That choice is the next concept.', duration: 8500 },
    { caption: 'The interview answer: scalability is handling growing load by adding resources, while response time stays acceptable and cost grows in step. Performance is fast for one user; scalability is staying fast as users pile up.', duration: 11500 },
  ],
  Scene,
});

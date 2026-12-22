'use client';
import { Counter, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer info · consumers success · queue depth warning, overflowing danger
 *   "slow down" signal muted · shed (rejected) requests danger
 * Rates and the limit are illustrative: 100 in / 60 out per second, limit 1,000.
 */

const PROD: Point = [120, 330];
const CONS: Point = [870, 300];
const MX = 260;
const MW = 480;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 7;
  const inRate = c.pick({ 0: 60, 1: 100, 5: 60, 6: 100 });
  const outRate = s === 7 ? 120 : 60;
  const depth = c.pick<number>({ 0: 0.04, 1: 0.6, 2: 0.6, 3: 1, 4: 0.83, 7: 0.1 });
  const meterTone: Tone = s === 3 ? 'danger' : 'warning';
  const depthText = c.pick({ 0: '≈ 0', 1: '2,400 after 1 min', 3: 'keeps growing', 4: 'full at the limit', 7: 'draining' });

  return (
    <>
      <SceneTitle sub="producers faster than consumers">Backpressure and load shedding</SceneTitle>

      <NetNode kind="server" x={PROD[0]} y={PROD[1]} size={90} label="producer" sub={`${inRate} msg/s`} tone="info" glow={s === 5} show={main} />
      <NetNode kind="function" x={CONS[0]} y={CONS[1]} size={84} label={s === 7 ? 'consumers ×2' : 'consumer'} sub={`${outRate} msg/s`} tone="success" glow={s === 7} show={main} />

      <Meter x={MX} y={322} w={MW} h={26} value={depth} tone={meterTone} label="queue depth" valueLabel={depthText} duration={s === 1 || s === 3 ? 3 : 1.2} delay={0.4} show={main} />
      <Label x={MX + MW * 0.83} y={380} size="xs" tone="danger" show={s >= 4 && s <= 6}>
        ▲ limit
      </Label>

      {s <= 1 && <Travel key={`in${s}`} path={[[PROD[0] + 50, 290], [MX, 290]]} label="msg" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      {s <= 1 && <Travel key={`out${s}`} path={[[MX + MW, 290], [CONS[0] - 50, 290]]} label="msg" size="xs" tone="warning" absorb delay={1} duration={0.8} />}

      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.6}>
        60 in, 60 out: queue depth, the number of messages waiting, stays near zero
      </Label>
      <Counter x={500} y={480} value={40} size="lg" tone="danger" format={(v) => `a new message waits ${Math.round(v)} s`} show={s === 1 || s === 2} delay={2.4} />
      <Label x={500} y={545} size="sm" tone="muted" wrap={860} show={s === 1 || s === 2} delay={3}>
        +40 every second; wait = depth ÷ consumer rate = 2,400 ÷ 60
      </Label>
      <Label x={500} y={480} size="sm" tone="danger" weight={650} wrap={860} show={s === 3} delay={1.8}>
        a bigger queue only delays the failure: waits grow, memory runs out, the queue crashes
      </Label>
      <Label x={500} y={480} size="sm" tone="warning" wrap={860} show={s === 4} delay={0.6}>
        so give the queue a limit, and decide what happens when it is full
      </Label>

      {/* step 5: backpressure */}
      {s === 5 && <Travel key="slow" path={[[MX, 380], [PROD[0] + 50, 380]]} label="full: wait" size="xs" tone="muted" absorb delay={0.3} duration={1} />}
      <Label x={500} y={480} size="sm" tone="info" weight={650} wrap={860} show={s === 5} delay={1.4}>
        backpressure: the producer blocks or gets &quot;429 Too Many Requests&quot; and slows to 60/s
      </Label>

      {/* step 6: load shedding */}
      {s === 6 && [0, 1, 2].map((k) => <Travel key={`shed${k}`} path={[[PROD[0] + 40, 370], [PROD[0] + 120, 450]]} label="503" size="xs" tone="danger" absorb delay={0.5 + k * 0.5} duration={0.7} />)}
      <Label x={560} y={480} size="sm" tone="danger" weight={650} wrap={700} show={s === 6} delay={1.4}>
        load shedding: reject the excess fast, least important first
      </Label>
      <Label x={560} y={540} size="sm" tone="muted" wrap={700} show={s === 6} delay={2}>
        e.g. drop analytics events, keep payments
      </Label>

      {/* step 7: more consumers */}
      <Label x={500} y={480} size="sm" tone="success" wrap={860} show={s === 7} delay={1}>
        if the consumers are the bottleneck, adding one drains the backlog
      </Label>

      <Table
        x={60}
        y={170}
        columns={['response', 'what happens', 'cost']}
        colW={[250, 320, 310]}
        rowH={66}
        rows={[
          ['unbounded queue', 'waits grow, then crash', 'hides the problem'],
          ['backpressure', 'producer slows down', 'callers wait'],
          ['load shedding', 'excess rejected fast', 'some requests fail'],
          ['more consumers', 'backlog drains', 'only if they are the limit'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'info', 2: 'warning', 3: 'success' }}
        show={s === 8}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 9} delay={0.2}>
        If producers outpace consumers, queue depth and waiting time grow without limit. Bound the queue, then push back on producers, shed the least important load, or add consumers.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When the queue grows',
  steps: [
    { caption: 'A producer adds 60 messages a second and the consumer finishes 60 a second (illustrative rates). **Queue depth**, the number of messages waiting, stays near zero.', duration: 9500 },
    { caption: 'Traffic rises: 100 in, still 60 out. Depth grows by 40 every second, 2,400 after a minute. A new message now waits behind all of them: 2,400 ÷ 60 = **40 seconds**.', duration: 12500 },
    {
      caption: 'The team suggests giving the queue more memory so it can hold more messages.',
      duration: 8000,
      checkpoint: {
        prompt: 'Does a bigger queue fix a producer that is faster than the consumer?',
        options: ['Yes, nothing is lost any more', 'No, it only delays the failure', 'Yes, if memory is cheap'],
        answer: 1,
        explanation: 'Depth still grows by 40 a second. Waits get longer and longer until the queue runs out of space anyway.',
      },
    },
    { caption: 'A bigger queue only **delays** the failure. Depth keeps climbing, every message waits longer, and finally memory runs out and the queue fails, taking the waiting work with it.', duration: 11500 },
    { caption: 'So **bound** the queue: give it a limit, here 1,000 messages (illustrative). The real question is what happens when it is full. There are three answers.', duration: 9500 },
    { caption: '**Backpressure**: a full queue pushes back on the producer. It blocks, or gets "429 Too Many Requests", and slows to the consumer\'s pace. The pressure moves back toward the source, which may pass it on to its own callers.', duration: 13000 },
    { caption: '**Load shedding**: when full, reject the excess quickly, for example with "503 Service Unavailable", instead of queueing it forever. Shed the least important work first, such as analytics events, and keep payments.', duration: 13000 },
    { caption: '**Add consumers**: if the consumers are the bottleneck, a second one doubles the outflow to 120 a second and the backlog drains. This fails if they all wait on the same overloaded database.', duration: 11500 },
    { caption: 'Side by side: an unbounded queue hides the problem until it crashes; backpressure makes callers wait; shedding fails some requests fast; more consumers help only when they are the bottleneck.', duration: 11500 },
    { caption: 'The interview answer: if producers outpace consumers, queue depth and latency grow without limit. Bound the queue, then apply backpressure, shed the least important load, or add consumers where that is the bottleneck.', duration: 11500 },
  ],
  Scene,
});

'use client';
import { Arrow, BarChart, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · service info · a failed attempt danger · a successful attempt success
 *   retry load above capacity danger · retry load within capacity success · the capacity line warning
 * Simulated: 1,000 clients fail at t = 0, the service is down for 3 s, then handles 250 requests per second.
 * Bars are retries arriving in each second (computed in a small simulation; illustrative).
 */

const FIXED = [1000, 1000, 1000, 750, 500, 0, 0, 0, 0];
const EXPO = [1000, 0, 1000, 0, 0, 0, 750, 0, 0];
const JITTER = [554, 433, 433, 115, 148, 169, 186, 104, 24];
const CAP = 250;
const CH = { x: 70, y: 300, w: 780, h: 300 };
const capY = CH.y + CH.h - (CAP / 1000) * CH.h;

const CODE = `for attempt in range(5):
    try:
        return call_service()
    except TransientError:            # timeout, 503, 429
        backoff = min(30, 2 ** attempt)  # 1, 2, 4, 8, 16
        time.sleep(backoff * random.uniform(0.5, 1.5))
raise GaveUp()`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const series = c.pick<number[]>({ 1: FIXED, 2: EXPO, 3: JITTER });
  const chart = s >= 1 && s <= 3;
  const tone = (v: number): Tone => (v > CAP ? 'danger' : 'success');
  const sub = c.pick<string>({ 1: 'fixed: retry every 1 s', 2: 'exponential: wait 1, 2, 4 s', 3: 'exponential + jitter' });

  return (
    <>
      <SceneTitle sub="wait longer each time, and not all at once">Retries, backoff and jitter</SceneTitle>

      {/* step 0: one client, one blip */}
      <Box x={170} y={330} w={170} h={70} label="client" tone="ink" fill="surface" show={s === 0} />
      <NetNode kind="server" x={800} y={330} label="service" size={100} tone="info" show={s === 0} />
      {s === 0 && <Travel key="a1" path={[[260, 315], [745, 315]]} label="try 1" size="xs" tone="warning" absorb duration={1} delay={0.2} />}
      {s === 0 && <Travel key="r1" path={[[745, 345], [260, 345]]} label="503 busy" size="xs" tone="danger" absorb duration={1} delay={1.3} />}
      {s === 0 && <Travel key="a2" path={[[260, 315], [745, 315]]} label="try 2" size="xs" tone="warning" absorb duration={1} delay={3.6} />}
      {s === 0 && <Travel key="r2" path={[[745, 345], [260, 345]]} label="200 OK" size="xs" tone="success" absorb duration={1} delay={4.7} />}
      <Label x={500} y={470} size="sm" tone="muted" show={s === 0} delay={2.4}>
        wait a moment…
      </Label>
      <Label x={500} y={560} size="sm" tone="success" wrap={820} show={s === 0} delay={5.6}>
        a brief, passing (transient) failure: the retry succeeds
      </Label>

      {/* steps 1-3: 1,000 clients after a 3-second outage */}
      <Label x={CH.x} y={200} size="sm" anchor="start" weight={650} tone="ink" show={chart}>
        {sub}
      </Label>
      <Label x={CH.x} y={238} size="xs" anchor="start" tone="faint" show={chart}>
        retries arriving per second, 1,000 clients (simulated)
      </Label>
      <BarChart key={`bars${s}`} x={CH.x} y={CH.y} w={CH.w} h={CH.h} max={1000} bars={series.map((v, i) => ({ label: `${i + 1} s`, value: v, tone: tone(v) }))} format={(v) => (v === 0 ? '' : String(v))} show={chart} />
      <Arrow from={[CH.x, capY]} to={[CH.x + CH.w, capY]} head="none" dashed tone="warning" show={chart} />
      <Label x={CH.x + CH.w + 12} y={capY} size="xs" anchor="start" tone="warning" show={chart}>
        {'service\ncapacity'}
      </Label>
      <Label x={500} y={690} size="sm" tone="danger" wrap={880} show={s === 1} delay={1}>
        retry storm: the retries alone are 4× what the service can handle, so it cannot recover
      </Label>
      <Label x={500} y={690} size="sm" tone="danger" wrap={880} show={s === 2} delay={1}>
        fewer retries, but everyone still waits the same time: synchronized spikes
      </Label>
      <Label x={500} y={690} size="sm" tone="success" wrap={880} show={s === 3} delay={1}>
        random jitter spreads the retries out, mostly under what the service can handle
      </Label>

      <Table
        x={40}
        y={170}
        columns={['rule', 'why']}
        colW={[430, 490]}
        rowH={66}
        rows={[
          ['retry transient errors only', 'a 400 bad request fails again'],
          ['only if safe to repeat', 'or send an idempotency key'],
          ['cap attempts and wait', 'then fail clearly'],
          ['retry at one layer only', '3 layers × 3 tries = 27 calls'],
        ]}
        show={s === 4}
      />

      <CodeBlock x={40} y={190} w={920} code={CODE} highlight={c.pick({ 5: [5, 6] })} show={s >= 5} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        2 ** attempt doubles the wait; the random factor is the jitter
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Spread the retries',
  steps: [
    { caption: 'Many failures are **transient**: a brief network blip or a busy server. The client waits a moment and **retries**, and the second try succeeds. Retrying turns a small hiccup into no error at all.', duration: 11500 },
    { caption: 'Now the service is down for 3 seconds and 1,000 clients fail at the same moment. Each retries **every second**. The retries alone are four times what the service can handle, so it keeps failing. This is a **retry storm**.', duration: 13000 },
    {
      caption: '**Exponential backoff** doubles the wait after each failure: 1 s, then 2 s, then 4 s. Far fewer retries, but every client still waits exactly the same time, so they arrive together in spikes.',
      duration: 12500,
      checkpoint: {
        prompt: '1,000 clients failed at the same instant and each waits exactly 1 s, then 2 s, then 4 s. How do their retries arrive?',
        options: ['Spread evenly over time', 'All together, in spikes', 'They never retry'],
        answer: 1,
        explanation: 'Same start time plus same waits means same retry times. Backoff alone reduces the number of retries but keeps them synchronized.',
      },
    },
    { caption: 'Add **jitter**: each client multiplies its wait by a random factor. Retries now arrive spread out over time, mostly under what the service can handle, and it recovers.', duration: 11500 },
    { caption: 'The rules: retry only transient errors (timeouts, "busy", "too many requests"), only calls that are **safe to repeat**, cap attempts and wait time, and retry at one layer only, because retries at every layer multiply.', duration: 13000 },
    { caption: 'In code: catch only transient errors, double the wait each attempt with `2 ** attempt`, cap it, multiply by a random factor, and give up after a few attempts with a clear error.', duration: 11000 },
    { caption: 'The interview answer: retry transient failures with exponential backoff, so waits grow 1, 2, 4 s, plus random jitter so clients do not retry in lockstep. Cap the attempts, retry only idempotent calls, and retry in one layer, or retries become a storm.', duration: 13000 },
  ],
  Scene,
});

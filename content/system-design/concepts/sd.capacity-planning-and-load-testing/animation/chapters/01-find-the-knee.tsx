'use client';
import { Label, LineChart, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the load-test tool and its traffic warning · the server under test ink
 *   the calm part of the curve info · the knee danger · the latency target success
 *   the planned per-server load accent
 * Curve is illustrative, shaped like a simple queue: p99 = 50 / (1 - rate/1000) ms,
 * so 750 req/s -> 200 ms, 900 -> 500, 950 -> 1000 (python3).
 * Plan: 4,000 / 500 = 8 servers, + 1 spare = 9.
 */

const lat = (r: number) => Math.round(50 / (1 - r / 1000));
const CALM: [number, number][] = [0, 100, 200, 300, 400, 500, 600].map((r) => [r, lat(r)]);
const KNEE: [number, number][] = [600, 650, 700, 750, 800, 850, 900, 950].map((r) => [r, lat(r)]);
const CH = { x: 130, y: 200, w: 540, h: 400 };
const X_MAX = 1000;
const Y_MAX = 1000;
const sx = (v: number) => CH.x + (v / X_MAX) * CH.w;
const sy = (v: number) => CH.y + CH.h - (v / Y_MAX) * CH.h;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s >= 2 && s <= 5;
  const series: Series[] = [{ id: 'calm', points: CALM, tone: 'info' }];
  if (s >= 3) series.push({ id: 'knee', points: KNEE, tone: 'danger' });
  if (s >= 4) series.push({ id: 'target', points: [[0, 200], [X_MAX, 200]], tone: 'success', dashed: true });
  if (s >= 4) series.push({ id: 'cap', points: [[750, 0], [750, 200]], tone: 'success', dashed: true });
  if (s >= 5) series.push({ id: 'plan', points: [[500, 0], [500, 100]], tone: 'accent' });

  return (
    <>
      <SceneTitle sub="peak 4,000 requests/s (from the estimate): how many servers?">Capacity planning</SceneTitle>

      {/* the test rig, right column */}
      <NetNode kind="cloud" x={830} y={250} size={96} label="load-test tool" tone="warning" show={s <= 5} />
      <NetNode kind="server" x={830} y={480} size={96} label="one server" tone={s === 3 ? 'danger' : 'ink'} glow={s === 3} show={s <= 5} />
      {s >= 1 && s <= 3 && [0, 1, 2, 3].map((i) => <Travel key={`t${s}-${i}`} path={[[830, 305], [830, 425]]} size="xs" w={26} h={18} tone="warning" absorb delay={0.2 + i * (s === 1 ? 0.6 : 0.3)} duration={0.9} />)}
      <Meter x={720} y={640} w={220} value={c.pick({ 0: 0, 1: 0.35, 2: 0.6, 3: 0.95, 6: 0 })} tone="warning" label="offered load" valueLabel={c.pick({ 0: '0/s', 1: 'rising', 2: '600/s', 3: '950/s', 6: '' })} duration={2} show={s >= 1 && s <= 5} />

      {/* the latency curve */}
      <LineChart series={series} x={CH.x} y={CH.y} w={CH.w} h={CH.h} xDomain={[0, X_MAX]} yDomain={[0, Y_MAX]} yLabel="p99 latency (ms)" show={chart} />
      {[0, 250, 500, 750, 1000].map((v) => (
        <Label key={`x${v}`} x={sx(v)} y={CH.y + CH.h + 24} size="xs" tone="faint" mono show={chart}>
          {String(v)}
        </Label>
      ))}
      {[200, 500, 1000].map((v) => (
        <Label key={`y${v}`} x={CH.x - 14} y={sy(v)} anchor="end" size="xs" tone="faint" mono show={chart}>
          {String(v)}
        </Label>
      ))}
      <Label x={CH.x + CH.w} y={CH.y + CH.h + 58} anchor="end" size="xs" tone="faint" show={chart}>
        requests per second to one server
      </Label>
      <Label x={sx(300)} y={sy(170)} size="sm" tone="info" show={s >= 2 && s <= 3} delay={1}>
        almost flat
      </Label>
      <Label x={sx(780)} y={sy(820)} anchor="end" size="sm" tone="danger" wrap={230} show={s >= 3 && s <= 5} delay={1.4}>
        the knee: requests queue
      </Label>
      <Label x={sx(750) + 8} y={sy(260)} anchor="start" size="xs" tone="success" show={s >= 4 && s <= 5} delay={0.8}>
        750/s meets target
      </Label>
      <Label x={sx(20)} y={sy(240)} anchor="start" size="xs" tone="success" show={s >= 4 && s <= 5} delay={0.4}>
        target: p99 under 200 ms
      </Label>
      <Label x={sx(500) + 10} y={sy(35)} anchor="start" size="xs" tone="accent" show={s === 5} delay={0.6}>
        plan 500/s
      </Label>

      {/* step 6: the fleet */}
      {Array.from({ length: 9 }, (_, i) => (
        <NetNode key={`srv${i}`} kind="server" x={300 + (i % 3) * 200} y={250 + Math.floor(i / 3) * 150} size={84} tone={i === 8 ? 'muted' : 'accent'} label={i === 8 ? 'spare' : `${i + 1}`} show={s === 6} delay={0.15 * i} />
      ))}
      <Label x={500} y={690} size="md" mono show={s === 6} delay={1.6}>
        4,000 / 500 = 8 servers, + 1 spare = 9
      </Label>

      <Table
        x={70}
        y={170}
        columns={['step', 'what you do']}
        colW={[330, 530]}
        rowH={68}
        rows={[
          ['1. know the peak', 'estimate the busiest hour'],
          ['2. load-test one', 'raise traffic, watch p99'],
          ['3. read capacity', 'highest rate within target'],
          ['4. add headroom', 'plan well below the knee'],
          ['5. divide, +1 spare', 'then re-test after changes'],
        ]}
        highlightRows={{ 3: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={420} size="md" wrap={840} show={s === 8} delay={0.2}>
        Take the peak, load-test one server until p99 bends past the target, plan each server below that knee with headroom, divide and add a spare.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the knee',
  steps: [
    { caption: 'The estimate says the busiest hour brings **4,000 requests per second**. How many servers is that? It depends on one number we do not know yet: how much traffic one server handles while staying fast.', duration: 11000 },
    { caption: 'So we measure it with a **load test**: a tool sends requests to one server, in a setup like production, at a steadily rising rate, and records p99 latency, the time 99% of requests beat.', duration: 11500 },
    { caption: 'At low and medium load the curve is almost flat. Each request arrives, is served at once and leaves. Doubling traffic barely changes latency.', duration: 9500 },
    {
      caption: 'Then the curve bends sharply upward: the **knee**. Requests now arrive almost as fast as the server finishes them, so they **queue**, waiting in line. The line grows quickly, and every request waits longer.',
      duration: 13000,
      checkpoint: {
        prompt: 'Latency was flat from 0 to 600 requests per second. What happens as the load-test rate climbs towards the server\'s limit?',
        options: ['Latency keeps rising slowly and evenly', 'Latency shoots up as requests start to queue', 'Latency drops because the caches are warm'],
        answer: 1,
        explanation: 'Near its limit the server cannot keep up, so requests wait in a growing line. Waiting time, not work time, makes latency explode.',
      },
    },
    { caption: 'Our target is p99 under 200 ms. The curve crosses it at **750 requests per second**: that is this server\'s capacity at our target, measured rather than guessed.', duration: 10500 },
    { caption: 'Never plan to run right at the edge. Keep **headroom**, spare capacity, for sudden spikes, slow dependencies and the minutes before autoscaling adds servers. Plan for 500 requests per second per server.', duration: 12000 },
    { caption: 'Now divide: 4,000 / 500 = 8 servers. Add one **spare** so that losing a server, or taking one out to deploy, does not push the rest past the knee. That gives 9.', duration: 11000 },
    { caption: 'The recipe: know the peak, load-test one server, read its capacity at the target, add headroom, divide and add a spare. Re-test after big changes, and let autoscaling add servers well before the knee.', duration: 11500 },
    { caption: 'The interview answer: I take the expected peak, load-test one server until p99 bends past our target, plan each server below that knee with headroom, divide the peak by it and add a spare.', duration: 10500 },
  ],
  Scene,
});

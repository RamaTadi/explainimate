'use client';
import { Box, Label, LineChart, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   traffic (requests per second) warning · capacity of the fleet info
 *   the autoscaler and its rule accent · servers ink, booting servers faint
 *   overload danger · comfortable load success
 * All numbers are illustrative: each server handles about 100 requests per second.
 */

const TRAFFIC: [number, number][] = [[0, 110], [10, 110], [13, 330], [40, 330], [44, 50], [60, 50]];
const CAPACITY: [number, number][] = [[0, 200], [19, 200], [19, 500], [48, 500], [48, 200], [60, 200]];

/** The part of a series up to time t (interpolating the last point). */
function upTo(pts: [number, number][], t: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i]!;
    if (x <= t) out.push([x, y]);
    else {
      const [px, py] = pts[i - 1]!;
      out.push([t, px === x ? y : py + ((y - py) * (t - px)) / (x - px)]);
      break;
    }
  }
  return out;
}

type Frame = { t: number; servers: number; booting: number; cpu: number; traffic: number; auto: boolean };
const FRAMES: Record<number, Frame> = {
  0: { t: 10, servers: 2, booting: 0, cpu: 0.55, traffic: 110, auto: false },
  1: { t: 15, servers: 2, booting: 0, cpu: 1, traffic: 330, auto: false },
  2: { t: 17, servers: 2, booting: 3, cpu: 1, traffic: 330, auto: true },
  3: { t: 30, servers: 5, booting: 0, cpu: 0.66, traffic: 330, auto: true },
  4: { t: 56, servers: 2, booting: 0, cpu: 0.25, traffic: 50, auto: true },
};

const SX = (i: number) => 130 + i * 150;
const SY = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(FRAMES);
  const chart = s <= 4;
  const cpuTone: Tone = f.cpu > 0.7 ? 'danger' : 'success';

  return (
    <>
      <SceneTitle sub="add servers when busy, remove them when quiet">Autoscaling</SceneTitle>

      <LineChart
        x={90}
        y={190}
        w={520}
        h={240}
        xDomain={[0, 60]}
        yDomain={[0, 560]}
        xLabel="time (minutes)"
        yLabel="requests per second"
        series={[
          { id: 'cap', points: upTo(CAPACITY, f.t), tone: 'info', label: 'capacity', dashed: true },
          { id: 'traffic', points: upTo(TRAFFIC, f.t), tone: 'warning', label: 'traffic' },
        ]}
        show={chart}
      />

      {/* CPU gauge and the rule */}
      <Meter x={740} y={220} w={220} h={20} value={chart ? f.cpu : 0} tone={cpuTone} label="average CPU" valueLabel={`${Math.round(f.cpu * 100)}%`} show={chart} delay={0.6} />
      <Box x={852} y={340} w={262} h={130} tone="accent" fill="soft" show={chart && f.auto} delay={0.2} />
      <Label x={734} y={340} anchor="start" size="xs" mono tone="accent" show={chart && f.auto} delay={0.3} lineHeight={1.45}>
        {'rule (illustrative):\nCPU > 70% → add\nCPU < 30% → remove\nmin 2 · max 6'}
      </Label>
      <Label x={850} y={340} size="sm" tone="muted" wrap={230} show={chart && !f.auto}>
        no autoscaler: the fleet is fixed
      </Label>

      {/* the fleet */}
      {Array.from({ length: 5 }, (_, i) => {
        const live = i < f.servers;
        const boot = !live && i < f.servers + f.booting;
        return (
          <NetNode
            key={i}
            kind="server"
            x={SX(i)}
            y={SY}
            size={80}
            tone={boot ? 'faint' : 'ink'}
            label={boot ? 'booting…' : `server ${i + 1}`}
            show={chart && (live || boot)}
            delay={live && i >= 2 && s === 3 ? 0.3 + (i - 2) * 0.2 : boot ? 0.8 + (i - 2) * 0.25 : 0}
            glow={s === 3 && i >= 2}
          />
        );
      })}
      <Label x={500} y={712} size="sm" tone="danger" wrap={900} show={s === 1} delay={0.8}>
        demand 330/s, capacity 200/s: requests queue up and time out
      </Label>
      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 2} delay={1.2}>
        new servers need a few minutes before they can take traffic
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 3} delay={1}>
        5 servers: 330/s on capacity 500/s, CPU 66%
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 4} delay={1}>
        quiet again: back to the minimum of 2, and you stop paying for 3
      </Label>
      {s === 4 && [2, 3, 4].map((i) => <Travel key={`gone${i}`} path={[[SX(i), SY], [SX(i), SY + 60]]} label="removed" size="xs" tone="faint" delay={0.2 + (i - 2) * 0.2} duration={0.8} absorb />)}

      {/* which metric */}
      <Box x={500} y={250} w={820} h={84} label="web servers: CPU or requests per server" sub="pick a metric that rises before users feel pain" labelSize="sm" tone="accent" fill="soft" show={s === 5} />
      <Box x={500} y={380} w={820} h={84} label="background workers: messages waiting in the queue" sub="CPU can stay low while the queue grows" labelSize="sm" tone="accent" fill="soft" show={s === 5} delay={0.8} />

      {/* the catches */}
      <Box x={500} y={250} w={820} h={70} label="servers take minutes to boot: scale early, keep headroom" labelSize="sm" tone="ink" fill="surface" show={s >= 6} />
      <Box x={500} y={350} w={820} h={70} label="cooldown + min/max: no flapping, no runaway bill" labelSize="sm" tone="ink" fill="surface" show={s >= 6} delay={0.4} />
      <Box x={500} y={450} w={820} h={70} label="servers must be stateless to be added or removed" labelSize="sm" tone="ink" fill="surface" show={s >= 6} delay={0.8} />
      <Box x={500} y={600} w={820} h={70} label="metric + threshold + min/max + stateless servers" labelSize="sm" tone="accent" fill="soft" show={s >= 7} glow />
    </>
  );
}

export default defineChapter({
  title: 'Follow the traffic',
  steps: [
    {
      caption: 'Two servers, each able to handle about 100 requests per second, serve 110 requests per second. Average **CPU** (how busy the processors are) is 55%. The numbers are illustrative.',
      duration: 11000,
    },
    {
      caption: 'A spike: traffic triples to 330 requests per second. With a fixed fleet the capacity is still 200. CPU pins at 100%, requests queue up and many time out.',
      duration: 11000,
    },
    {
      caption: 'An **autoscaler** watches a **metric**, here average CPU, against a rule: above 70%, add servers. It launches three more. They need a few minutes to boot before the load balancer sends them traffic.',
      duration: 13000,
    },
    {
      caption: 'The new servers join the load balancer. Capacity is now 500 requests per second and CPU settles at 66%: below the threshold, so scaling stops. Adding servers like this is **scaling out**.',
      duration: 12000,
    },
    {
      caption: 'Traffic falls to 50 requests per second at night. CPU drops below 30%, so the autoscaler removes servers (**scaling in**) down to the minimum of two, and you stop paying for idle machines.',
      duration: 13000,
      checkpoint: {
        prompt: 'Traffic falls from 330 to 50 requests per second and stays there. What does the autoscaler do with the five servers?',
        options: ['Keeps all five, in case traffic returns', 'Removes servers down to its minimum of two', 'Removes all of them'],
        answer: 1,
        explanation: 'Low CPU for a sustained period triggers scaling in. A minimum keeps enough servers for safety; it never goes to zero here.',
      },
    },
    {
      caption: 'Choosing the metric is the real decision. For web servers, CPU or requests per server works. For background workers, use the number of messages waiting in their queue: CPU can look fine while the backlog grows.',
      duration: 14000,
    },
    {
      caption: 'The catches: servers take minutes to start, so scale before you are full. A **cooldown** (a wait after each change) and min/max limits stop flapping and runaway bills. And only **stateless** servers can be added or removed freely.',
      duration: 14000,
    },
    {
      caption: 'The interview answer: autoscaling adds servers when a metric such as CPU or queue length crosses a threshold and removes them when it falls, within min and max limits. It needs stateless servers and some headroom for boot time.',
      duration: 12000,
    },
  ],
  Scene,
});

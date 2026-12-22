'use client';
import { Box, Brace, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client and server ink · the pipe (link) muted · data in flight warning
 *   latency info · bandwidth accent · throughput success
 * All numbers are illustrative; the table values are computed from them.
 */

const Y = 320;
const A = 190;
const B = 810;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = s <= 4;

  return (
    <>
      <SceneTitle sub="length, width, and what actually flows">Latency, bandwidth, throughput</SceneTitle>

      {/* steps 0-4: one link between a client and a server */}
      <NetNode kind="client" x={120} y={Y} size={100} label="client" show={pipe} />
      <NetNode kind="server" x={880} y={Y} size={100} label="server" show={pipe} />
      <Box x={500} y={Y} w={B - A} h={90} tone={s === 3 ? 'accent' : 'muted'} fill="soft" radius={45} show={pipe} glow={s === 3} />
      <Label x={500} y={Y - 80} size="xs" tone="faint" show={s === 0} delay={0.4}>
        the network link, drawn as a pipe
      </Label>

      {/* latency: the length */}
      {s === 1 && <Travel key="bit" path={[[A + 30, Y], [B - 30, Y]]} label="1 bit" size="xs" tone="warning" absorb delay={0.4} duration={2.2} />}
      <Brace x1={A} x2={B} y={Y + 60} label="latency: 40 ms to cross" tone="info" show={s === 1 || s === 2} delay={s === 1 ? 2.6 : 0} />

      {/* RTT: there and back */}
      {s === 2 && <Travel key="ping" path={[[A + 30, Y - 20], [B - 30, Y - 20]]} label="ping" size="xs" tone="warning" absorb delay={0.3} duration={2} />}
      {s === 2 && <Travel key="pong" path={[[B - 30, Y + 20], [A + 30, Y + 20]]} label="reply" size="xs" tone="warning" absorb delay={2.4} duration={2} />}
      <Label x={500} y={Y + 170} size="md" tone="info" show={s === 2} delay={4.5}>
        RTT (round-trip time) = 40 + 40 = 80 ms
      </Label>

      {/* bandwidth: the width */}
      {s === 3 && [-28, 0, 28].map((dy, i) => <Travel key={`w${i}`} path={[[A + 30, Y + dy], [B - 30, Y + dy]]} label="bits" size="xs" tone="warning" absorb delay={0.3 + i * 0.05} duration={2.2} />)}
      <Label x={500} y={Y + 110} size="md" tone="accent" show={s === 3} delay={1}>
        bandwidth: the most it can carry, 100 Mbps
      </Label>
      <Label x={500} y={Y + 160} size="sm" tone="muted" show={s === 3} delay={1.4}>
        Mbps = megabits (millions of bits) per second
      </Label>

      {/* throughput: what actually flows */}
      <Meter x={190} y={470} w={620} h={22} value={1} tone="accent" label="bandwidth (capacity)" valueLabel="100 Mbps" show={s === 4} />
      <Meter x={190} y={570} w={620} h={22} value={0.6} tone="success" label="throughput (what you actually get)" valueLabel="60 Mbps" duration={1.6} delay={0.5} show={s === 4} />
      <Label x={500} y={655} size="sm" tone="muted" wrap={860} show={s === 4} delay={2.2}>
        shared with others · lost packets resent · waiting for replies · slow server
      </Label>

      {/* step 5: a tiny message, ten times the bandwidth */}
      <Label x={100} y={250} size="sm" anchor="middle" tone="accent" show={s === 5}>
        100 Mbps
      </Label>
      <Box x={500} y={250} w={B - A} h={44} tone="accent" fill="soft" radius={22} show={s === 5} />
      <Label x={100} y={440} size="sm" anchor="middle" tone="accent" show={s === 5}>
        1 Gbps
      </Label>
      <Box x={500} y={440} w={B - A} h={130} tone="accent" fill="soft" radius={65} show={s === 5} delay={0.2} />
      {s === 5 && <Travel key="t1" path={[[A + 30, 250], [B - 30, 250]]} label="1 KB" size="xs" tone="warning" delay={0.6} duration={2.4} />}
      {s === 5 && <Travel key="t2" path={[[A + 30, 440], [B - 30, 440]]} label="1 KB" size="xs" tone="warning" delay={0.6} duration={2.4} />}
      <Label x={500} y={600} size="md" tone="info" show={s === 5} delay={3.2}>
        Both arrive after about 40 ms: latency dominates
      </Label>

      {/* step 6: the numbers */}
      <Table
        x={90}
        y={190}
        columns={['send', 'at 100 Mbps', 'at 1 Gbps']}
        colW={[260, 280, 280]}
        rowH={70}
        rows={[
          ['1 KB message', '40.08 ms', '40.008 ms'],
          ['1 GB file', '80 s', '8 s'],
        ]}
        highlightRows={{ 0: 'info', 1: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={480} size="sm" tone="info" wrap={820} show={s === 6} delay={0.6}>
        small message: latency-bound, a wider pipe barely helps
      </Label>
      <Label x={500} y={540} size="sm" tone="accent" wrap={820} show={s === 6} delay={1}>
        big file: bandwidth-bound, a wider pipe helps 10×
      </Label>
      <Label x={500} y={620} size="xs" tone="faint" show={s === 6} delay={1.4}>
        illustrative: 40 ms latency, sending time = size ÷ bandwidth
      </Label>

      {/* step 7: the fixes */}
      <Box x={270} y={360} w={420} h={190} label="many small requests" sub="cut round trips, move closer" tone="info" fill="soft" show={s === 7} />
      <Box x={730} y={360} w={420} h={190} label="few huge transfers" sub="get more bandwidth" tone="accent" fill="soft" show={s === 7} delay={0.3} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Latency is how long a bit takes to arrive (RTT: there and back). Bandwidth is the most per second. Throughput is what you actually get.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The pipe',
  steps: [
    { caption: 'Draw the network link between a client and a server as a water pipe. "How fast is the network?" has three different answers, and they match three things about the pipe.', duration: 9500 },
    { caption: '**Latency** is the pipe\'s length: how long one bit takes to get from one end to the other. Here it takes 40 ms (milliseconds), an illustrative number.', duration: 10000 },
    { caption: 'A request needs a reply, so you usually wait there **and** back: the **round-trip time** (RTT). With 40 ms each way, the RTT is 80 ms. The `ping` command measures it.', duration: 11000 },
    { caption: '**Bandwidth** is the pipe\'s width: the most data it can carry per second, here 100 Mbps (megabits per second). A wider pipe moves more bits at once, but each bit still takes 40 ms to cross.', duration: 12000 },
    { caption: '**Throughput** is the water actually flowing: the rate you really get, here 60 Mbps. It sits below bandwidth because the link is shared, lost packets are resent, the sender waits for replies, or the server is slow.', duration: 12500 },
    {
      caption: 'Send a tiny 1 KB message down a 100 Mbps pipe and a 1 Gbps pipe, ten times wider. Both arrive after about **40 ms**. Squeezing 1 KB through takes a fraction of a millisecond either way; the trip itself is the wait.',
      duration: 13000,
      checkpoint: {
        prompt: 'You upgrade from 100 Mbps to 1 Gbps (ten times the bandwidth). Does a tiny 1 KB message now arrive about ten times sooner?',
        options: ['Yes, about 10× sooner', 'Barely sooner: latency dominates', 'Slower'],
        answer: 1,
        explanation: 'Sending 1 KB takes only 0.08 ms at 100 Mbps, so almost all of the ~40 ms is latency, which bandwidth does not change.',
      },
    },
    { caption: 'The arithmetic: a 1 KB message takes 40.08 ms vs 40.008 ms, nearly the same. A 1 GB file takes 80 s vs 8 s, ten times faster. Small transfers are **latency-bound**; big ones are **bandwidth-bound**.', duration: 12500 },
    { caption: 'So pick the right fix. A page making many small requests one after another needs fewer round trips or servers closer to users. A big backup needs more bandwidth.', duration: 10000 },
    { caption: 'The interview answer: latency is how long a bit takes to arrive, and RTT is there and back. Bandwidth is the most data per second a link can carry. Throughput is what you actually get.', duration: 10000 },
  ],
  Scene,
});

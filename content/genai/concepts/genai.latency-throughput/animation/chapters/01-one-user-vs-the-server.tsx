'use client';
import { Arrow, Box, Counter, Dim, Label, Meter, Place, SceneTitle, Swimlane, Timeline, defineChapter, useLessonClock, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   waiting in the queue muted · prefill info · decode (tokens streaming) success
 *   the measurement in focus accent · server throughput warning
 * All timings are illustrative; decode blocks stand for groups of tokens, not one each.
 */

const X = 60;
const W = 880;
const LW = 140;
const DOM: [number, number] = [0, 6];
const sx = (v: number) => X + LW + ((v - DOM[0]) / (DOM[1] - DOM[0])) * (W - LW);
const TTFT = 0.4;
const END = 5.4;
const decode = (from: number, to: number, n: number): Segment[] =>
  Array.from({ length: n }, (_, i) => {
    const a = from + (i * (to - from)) / n;
    return { start: a, end: a + ((to - from) / n) * 0.65, tone: 'success' as const };
  });
const oneRequest: Segment[] = [
  { start: 0, end: 0.15, tone: 'muted', ghost: true },
  { start: 0.15, end: TTFT, tone: 'info' },
  ...decode(TTFT, END, 20),
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const single = s <= 3;
  const many = s === 5;

  const lanes = many
    ? [0, 1, 2, 3].map((u) => ({ id: `u${u}`, label: `user ${u + 1}`, segments: [{ start: 0.15, end: TTFT, tone: 'info' as const }, ...decode(TTFT, 6, 20)] }))
    : [{ id: 'u0', label: 'user 1', segments: s === 4 ? [{ start: 0.15, end: TTFT, tone: 'info' as const }, ...decode(TTFT, 6, 24)] : oneRequest }];

  return (
    <>
      <SceneTitle sub="what one user feels vs what the whole server delivers">Latency and throughput</SceneTitle>

      <Dim when={final} to={0.08}>
        <Timeline lanes={lanes} x={X} y={many ? 230 : 280} w={W} laneH={many ? 66 : 80} labelW={LW} domain={DOM} ticks={single ? [0, 1, 2, 3, 4, 5, 6] : undefined} tickFormat={(v) => `${v}s`} show={s <= 5} />

        {/* 0: the parts of one request */}
        <Place show={s === 0}>
          <Label x={sx(0.12)} y={250} anchor="end" size="xs" tone="muted">queue</Label>
          <Label x={sx(0.2)} y={250} anchor="start" size="xs" tone="info">prefill</Label>
          <Label x={sx(3.2)} y={250} size="xs" tone="success">decode: tokens stream out</Label>
        </Place>

        {/* 1: time to first token */}
        <Place show={s === 1 || s === 3}>
          <Arrow from={[sx(0), 230]} to={[sx(TTFT), 230]} head="both" tone="accent" width="bold" />
          <Label x={sx(0)} y={205} anchor="start" size="sm" tone="accent" weight={650}>time to first token: 0.4 s</Label>
        </Place>
        <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 1} delay={0.6}>= waiting in the queue + prefill; long prompts make it longer</Label>

        {/* 2: time per output token */}
        <Place show={s === 2}>
          <Arrow from={[sx(2.25), 230]} to={[sx(2.5), 230]} head="both" tone="accent" width="bold" />
          <Label x={sx(2.5) + 20} y={230} anchor="start" size="sm" tone="accent" weight={650}>time per output token: 25 ms</Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={820} delay={0.6}>set by decode speed: 1 ÷ 0.025 = 40 tokens/s for this user</Label>
        </Place>

        {/* 3: total latency */}
        <Place show={s === 3}>
          <Arrow from={[sx(0), 440]} to={[sx(END), 440]} head="both" tone="success" />
          <Label x={500} y={500} size="sm" mono tone="ink">0.4 s + 200 tokens × 0.025 s</Label>
          <Counter x={500} y={580} value={5.4} format={(v) => `${v.toFixed(1)} s total`} size="lg" tone="accent" />
        </Place>

        {/* 4–5: throughput */}
        <Place show={s === 4 || s === 5}>
          <Label x={X} y={many ? 205 : 255} anchor="start" size="xs" tone="muted">{many ? '16 users share each decode pass (4 shown)' : 'one user alone on the GPU'}</Label>
          <Meter x={X} y={560} w={400} value={many ? 33 / 40 : 1} tone="success" label="speed for each user" valueLabel={many ? '33 tok/s' : '40 tok/s'} duration={1.2} delay={0.4} />
          <Meter x={540} y={560} w={400} value={many ? 533 / 600 : 40 / 600} tone="warning" label="server throughput" valueLabel={many ? '≈ 533 tok/s' : '40 tok/s'} duration={1.6} delay={0.8} />
          <Label x={X} y={630} anchor="start" size="xs" tone="muted" wrap={860} show={s === 4}>each decode pass reads all the weights for a single token: the GPU mostly waits on memory</Label>
          <Label x={X} y={630} anchor="start" size="xs" tone="warning" wrap={860} show={many} delay={1.8}>one read of the weights now serves 16 tokens: 16 ÷ 0.03 s ≈ 533 tokens/s</Label>
        </Place>

        {/* 6: choose per product */}
        <Place show={s === 6}>
          <Swimlane x={50} y={200} w={430} h={380} title="chat, coding assistant" sub="a person is waiting" tone="success" active />
          <Swimlane x={520} y={200} w={430} h={380} title="overnight batch job" sub="nobody is watching" tone="warning" active />
          <Label x={265} y={350} size="sm" wrap={360} delay={0.3}>protect time to first token</Label>
          <Label x={265} y={440} size="sm" wrap={360} delay={0.5}>stream faster than people read</Label>
          <Label x={735} y={350} size="sm" wrap={360} delay={0.8}>pack in as many requests as fit</Label>
          <Label x={735} y={440} size="sm" wrap={360} delay={1}>maximise tokens per second, lower cost</Label>
          <Label x={500} y={640} size="sm" tone="muted" wrap={860} delay={1.4}>too many at once: each step slows and queues grow, so first tokens arrive later</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Latency vs throughput</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="info">time to first token: queue + prefill</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="success">time per output token: decode speed</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="accent">total ≈ first-token time + tokens × per-token time</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="warning">throughput: tokens per second across all users</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="muted">sharing passes: far more throughput, each user a bit slower</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'What one user feels vs what the server delivers',
  steps: [
    { caption: 'One chat request on a timeline. It waits briefly in a **queue**, then **prefill** reads the prompt, then **decode** streams the answer out token by token. Each block here stands for a group of tokens.', duration: 11500 },
    { caption: '**Time to first token (TTFT)**: from sending the request to seeing the first token. It is the queue wait plus prefill, here 0.4 s. It is what makes a chat app feel responsive.', duration: 11500 },
    { caption: '**Time per output token**: the gap between tokens while the answer streams, set by decode speed. At 25 ms per token, this user sees 40 tokens per second.', duration: 10500 },
    { caption: 'Total latency is first-token time plus tokens × time per token: 0.4 s + 200 × 0.025 s = **5.4 s** for a 200-token answer. Long answers cost time mostly in decode.', duration: 11500 },
    { caption: 'Now the server’s view. **Throughput** is the total tokens per second across all users. With one user, it is just 40 tokens/s: each pass reads every weight to make a single token, and the GPU mostly waits on memory.', duration: 13500 },
    {
      caption: 'Put 16 users in each decode pass. One read of the weights now makes 16 tokens. Each pass takes a little longer, 30 ms, so each user gets about 33 tokens/s, but the server makes about **533**, more than 13 times as much.',
      checkpoint: {
        prompt: 'The server goes from 1 user per decode pass to 16. What happens?',
        options: ['Each user gets faster and total output rises', 'Each user gets a bit slower, but total output rises a lot', 'Nothing changes: the GPU was already full'],
        answer: 1,
        explanation: 'Each pass mostly waits to read the weights, so serving 16 requests in it costs only a little more time per pass but produces 16 tokens.',
      },
      duration: 14500,
    },
    { caption: 'So you choose the balance per product. A chat or coding assistant protects first-token time and streaming speed. An overnight batch job packs in as many requests as fit to lower the cost per token. Too many at once slows everyone.', duration: 13500 },
    { caption: 'Interview answer: latency is per user, time to first token (queue + prefill) then time per output token (decode). Throughput is server-wide tokens per second. Sharing decode passes raises throughput a lot while making each user a bit slower.', duration: 12500 },
  ],
  Scene,
});

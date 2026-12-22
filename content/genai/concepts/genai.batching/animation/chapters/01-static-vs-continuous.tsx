'use client';
import { Box, Cells, Dim, Label, Meter, Place, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   first four requests (A–D) info · later arrivals (E–H) success
 *   idle slots / waiting danger · the scheduler's decision accent
 * Answer lengths (in decode steps) are illustrative: A3 B8 C2 D5, then E4 F6 G3 H2.
 */

const X = 40;
const W = 920;
const LW = 120;
const DOM: [number, number] = [0, 14];
const sx = (v: number) => X + LW + ((v - DOM[0]) / (DOM[1] - DOM[0])) * (W - LW);
const seg = (name: string, start: number, end: number, late = false): Segment => ({ start, end, label: name, tone: late ? 'success' : 'info' });
const idle = (start: number, end: number): Segment => ({ start, end, tone: 'danger', ghost: true });

const STATIC = [
  [seg('A', 0, 3), idle(3, 8), seg('E', 8, 12, true), idle(12, 14)],
  [seg('B', 0, 8), seg('F', 8, 14, true)],
  [seg('C', 0, 2), idle(2, 8), seg('G', 8, 11, true), idle(11, 14)],
  [seg('D', 0, 5), idle(5, 8), seg('H', 8, 10, true), idle(10, 14)],
];
const CONT = [
  [seg('A', 0, 3), seg('F', 3, 9, true)],
  [seg('B', 0, 8)],
  [seg('C', 0, 2), seg('E', 2, 6, true), seg('H', 6, 8, true)],
  [seg('D', 0, 5), seg('G', 5, 8, true)],
];
const lanes = (rows: Segment[][]) => rows.map((r, i) => ({ id: `slot${i}`, label: `slot ${i + 1}`, segments: r }));
const TY = 300;
const LH = 72;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const staticView = s >= 1 && s <= 3;
  const contView = s === 4 || s === 5;
  const until = s === 1 || s === 2 ? 8 : 14;
  const queue = s === 2 ? ['E', 'F', 'G', 'H'] : [];

  return (
    <>
      <SceneTitle sub="keep the batch full: swap finished requests for waiting ones">Batching requests</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* 0: why batch */}
        <Place show={s === 0}>
          <Box x={500} y={300} w={360} h={90} tone="ink" fill="surface" label="one decode pass" sub="reads all the weights once" labelSize="sm" />
          {['A', 'B', 'C', 'D'].map((r, i) => (
            <Travel key={r} path={[[500, 345], [200 + i * 200, 470]]} label={`token for ${r}`} tone="info" duration={1} delay={0.4 + i * 0.15} />
          ))}
          <Meter x={100} y={600} w={360} value={0.25} tone="warning" label="tokens per pass, 1 request" valueLabel="1" delay={1.6} />
          <Meter x={540} y={600} w={360} value={1} tone="warning" label="tokens per pass, batch of 4" valueLabel="4" delay={2} />
        </Place>

        {/* timelines */}
        <Label x={X} y={TY - 50} anchor="start" size="sm" weight={650} tone={staticView ? 'danger' : 'success'} show={staticView || contView}>{staticView ? 'static batching' : 'continuous batching'}</Label>
        <Timeline key={staticView ? 'static' : 'cont'} lanes={lanes(staticView ? STATIC : CONT)} x={X} y={TY} w={W} laneH={LH} labelW={LW} domain={DOM} until={staticView ? until : 14} ticks={[0, 2, 4, 6, 8, 10, 12, 14]} tickFormat={(v) => `${v}`} show={staticView || contView} />
        <Label x={sx(14)} y={TY + 4 * LH + 60} anchor="end" size="xs" tone="muted" show={staticView || contView}>decode steps →</Label>

        {/* 2: waste and the queue */}
        <Place show={s === 2}>
          <Label x={sx(5.5)} y={TY - 50} size="sm" tone="danger" delay={0.4}>idle slots: 14 of 32 slot-steps</Label>
          <Cells x={sx(9)} y={TY + 2 * LH} cell={56} gap={8} values={queue} highlight={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }} indices={false} label="waiting" delay={0.8} />
          <Label x={sx(11)} y={TY + 2 * LH + 70} size="xs" tone="danger" delay={1.2}>cannot start until step 8</Label>
        </Place>
        <Label x={sx(14)} y={TY - 50} anchor="end" size="sm" tone="danger" show={s === 3}>all 8 done after 14 steps</Label>

        {/* 4–5: continuous */}
        <Place show={s === 4}>
          <Label x={sx(9.3)} y={TY + LH / 2} anchor="start" size="xs" tone="accent" delay={0.4}>A done at 3 → F joins</Label>
          <Label x={sx(8.3)} y={TY + 2 * LH + LH / 2} anchor="start" size="xs" tone="accent" delay={0.8}>C done at 2 → E, then H</Label>
          <Label x={sx(8.3)} y={TY + 3 * LH + LH / 2} anchor="start" size="xs" tone="accent" delay={1.2}>D done at 5 → G joins</Label>
          <Label x={sx(14)} y={TY - 50} anchor="end" size="sm" tone="success" delay={1.4}>all 8 done after 9 steps</Label>
        </Place>
        <Place show={s === 5}>
          <Meter x={60} y={TY + 4 * LH + 120} w={400} value={33 / 56} tone="danger" label="static" valueLabel="33 / 56 useful" delay={0.2} />
          <Meter x={540} y={TY + 4 * LH + 120} w={400} value={33 / 36} tone="success" label="continuous" valueLabel="33 / 36 useful" delay={0.6} />
        </Place>

        {/* 6: the remaining trade-off */}
        <Place show={s === 6}>
          <Label x={80} y={230} anchor="start" size="sm" weight={650}>a bigger batch…</Label>
          <Meter x={80} y={320} w={840} value={0.9} tone="warning" label="server throughput" valueLabel="higher" delay={0.3} />
          <Meter x={80} y={420} w={840} value={0.55} tone="danger" label="speed for each user" valueLabel="a bit lower" delay={0.7} />
          <Meter x={80} y={520} w={840} value={0.85} tone="danger" label="GPU memory for KV caches" valueLabel="fills up" delay={1.1} />
          <Label x={80} y={610} anchor="start" size="sm" tone="accent" wrap={840} delay={1.6}>servers cap the batch so each user’s speed stays acceptable</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Batching</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="warning">one read of the weights → a token for every request</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="danger">static: wait for the longest; idle slots, late starts</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="success">continuous: refill a slot the step it frees</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="accent">bigger batch: more throughput, each user a bit slower</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="muted">KV-cache memory caps the batch size</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Static vs continuous batching',
  steps: [
    { caption: 'Each decode pass reads all the model’s weights, and that read is most of the cost. Reading them once and making a token for **four** requests costs little more than one. That is **batching**: it multiplies throughput.', duration: 12500 },
    { caption: '**Static batching**: four requests start together. Their answers need 3, 8, 2 and 5 decode steps. The batch runs until the **longest**, B, finishes at step 8.', duration: 11000 },
    { caption: 'Look at the waste. A, C and D finish early and their slots sit **idle**: 14 of 32 slot-steps do nothing. Meanwhile E, F, G and H are queued, and cannot start until the whole batch ends.', duration: 12500 },
    { caption: 'The second batch runs from step 8 to 14, again waiting for its longest request. Eight requests take **14 steps**, and the late arrivals waited a long time for their first token.', duration: 11000 },
    {
      caption: '**Continuous batching** decides after **every** step. When C finishes at step 2, E takes its slot at once; A frees a slot for F, D for G, E for H. All eight are done after **9 steps**.',
      checkpoint: {
        prompt: 'Request C finishes at step 2 while E is waiting. What does continuous batching do?',
        options: ['Keeps C’s slot empty until the batch ends', 'Puts E into the free slot right away', 'Restarts the whole batch with E added'],
        answer: 1,
        explanation: 'The scheduler checks after every decode step, removes finished requests and fills their slots from the queue. New requests start almost immediately.',
      },
      notes: 'Each newly joined request also needs its prefill; real schedulers fit it in alongside the running decode steps. The step counts here ignore that cost.',
      duration: 14000,
    },
    { caption: 'Same eight requests, same GPU: static batching keeps slots busy for 33 of 56 slot-steps; continuous batching for 33 of 36. More useful work per second, and new requests start within a step or two.', duration: 12000 },
    { caption: 'One trade-off remains. A bigger batch raises throughput, but each step takes a bit longer, so every user’s tokens slow down. Each request also needs memory for its KV cache. Servers cap the batch to keep per-user speed acceptable.', duration: 13500 },
    { caption: 'Interview answer: batching shares each decode pass across requests, so one read of the weights makes many tokens. Static batching waits for the longest request; continuous batching swaps finished requests for waiting ones every step.', duration: 12000 },
  ],
  Scene,
});

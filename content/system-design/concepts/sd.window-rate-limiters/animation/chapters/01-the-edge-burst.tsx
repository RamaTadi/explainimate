'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   fixed windows info · the sliding window accent
 *   allowed requests success · rejected requests danger
 */

// time axis: 12:00:40 at x=120 … 12:01:20 at x=880 (19 units per second)
const X0 = 120;
const PX = 19;
const tx = (secAfter1200: number) => X0 + (secAfter1200 - 40) * PX;
const A = tx(58); // burst 1 at 12:00:58
const B = tx(61); // burst 2 at 12:01:01
const EDGE = tx(60); // 12:01:00

const FIXED_CODE = `def fixed_allow(client, now, limit=5):
    key = (client, now // 60)   # which clock minute
    counts[key] += 1
    return counts[key] <= limit`;
const SLIDE_CODE = `def sliding_allow(log, now, limit=5, window=60):
    while log and log[0] <= now - window:
        log.popleft()             # forget old requests
    if len(log) < limit:
        log.append(now)
        return True
    return False`;

function Stack({ x, top, tone, k, delay = 0 }: { x: number; top: number; tone: Tone; k: string; delay?: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <Travel key={`${k}${i}`} path={[[x, top - 90], [x, top + i * 24]]} tone={tone} w={34} h={18} delay={delay + i * 0.12} duration={0.6} />
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;
  const slide = s === 3;

  return (
    <>
      <SceneTitle sub="limit: 5 requests per minute per client">Window limiters</SceneTitle>

      {/* lane 1: fixed window */}
      <Swimlane x={40} y={140} w={920} h={265} title="fixed window: one counter per clock minute" tone="info" show={lanes} dim={slide} />
      <Box x={(X0 + EDGE) / 2} y={320} w={EDGE - X0 - 8} h={130} fill="none" dashed tone="info" show={lanes} />
      <Box x={(EDGE + 880) / 2} y={320} w={880 - EDGE - 8} h={130} fill="none" dashed tone="info" show={lanes} />
      <Label x={250} y={295} size="sm" tone="info" show={lanes} delay={s === 1 ? 1 : 0}>
        {s >= 1 ? '12:00 count: 5 / 5' : '12:00 count: 0 / 5'}
      </Label>
      <Label x={740} y={295} size="sm" tone="info" show={lanes} delay={s === 2 ? 1 : 0}>
        {s >= 2 ? '12:01 count: 5 / 5' : '12:01 count: 0 / 5'}
      </Label>
      <Label x={250} y={340} size="sm" tone="faint" show={lanes && s === 0}>
        resets at 12:01:00
      </Label>
      {lanes && s >= 1 && <Stack x={A} top={272} tone="success" k="fa" />}
      {lanes && s >= 2 && <Stack x={B} top={272} tone="success" k="fb" />}
      <Label x={A - 26} y={210} size="xs" tone="muted" anchor="end" show={lanes && s >= 1}>
        12:00:58
      </Label>
      <Label x={B + 26} y={210} size="xs" tone="muted" anchor="start" show={lanes && s >= 2}>
        12:01:01
      </Label>
      <Label x={740} y={340} size="sm" tone="danger" weight={650} show={lanes && s >= 2} delay={s === 2 ? 1.4 : 0}>
        10 requests in 3 seconds
      </Label>

      {/* lane 2: sliding window log */}
      <Swimlane x={40} y={420} w={920} h={265} title="sliding window: the last 60 s, measured from now" tone="accent" show={slide} />
      <Box x={(X0 + B + 20) / 2} y={600} w={B + 20 - X0} h={130} fill="none" dashed tone="accent" glow show={slide} delay={0.2} />
      <Label x={250} y={600} size="sm" tone="accent" show={slide} delay={0.4}>
        ← 12:00:01 … now
      </Label>
      {slide && <Stack x={A} top={552} tone="success" k="sa" delay={0.6} />}
      {slide && <Stack x={B} top={552} tone="danger" k="sb" delay={1.4} />}
      <Label x={740} y={580} size="sm" tone="ink" show={slide} delay={1.4}>
        last 60 s already holds 5
      </Label>
      <Label x={740} y={620} size="sm" tone="danger" weight={650} show={slide} delay={2}>
        → reject all 5
      </Label>

      {/* clock-minute boundary and axis */}
      <Arrow from={[EDGE, 150]} to={[EDGE, 690]} head="none" dashed tone="faint" width="hair" show={lanes} />
      <Label x={X0} y={712} size="xs" tone="faint" mono show={lanes}>12:00:40</Label>
      <Label x={EDGE} y={712} size="xs" tone="muted" mono show={lanes}>12:01:00</Label>
      <Label x={880} y={712} size="xs" tone="faint" mono show={lanes}>12:01:20</Label>

      {/* code */}
      <CodeBlock x={40} y={150} w={920} lineH={40} code={FIXED_CODE} title="fixed window: one number per client" highlight={[2]} highlightTone="info" show={s === 4} />
      <CodeBlock x={40} y={400} w={920} lineH={40} code={SLIDE_CODE} title="sliding log: one timestamp per request" highlight={[2, 3, 4]} show={s === 4} delay={1.2} />

      {/* comparison */}
      <Table
        x={40}
        y={170}
        columns={['', 'stores', 'edge burst?']}
        colW={[300, 330, 290]}
        rowH={66}
        rows={[
          ['fixed window', '1 counter', 'yes, up to 2×'],
          ['sliding log', '1 timestamp/req', 'no, exact'],
          ['sliding counter', '2 counters', 'no, approximate'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        sliding counter: last minute's count × the share of it still inside the window, plus this minute's count
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The edge burst',
  steps: [
    { caption: 'Limit: **5 requests per minute** per client. A **fixed window** limiter keeps one counter per clock minute: 12:00:00 to 12:00:59, then a fresh counter at 12:01:00.', duration: 10000 },
    { caption: 'At 12:00:58 the client sends 5 requests. The 12:00 counter reaches 5 of 5: all allowed, exactly at the limit.', duration: 8000 },
    {
      caption: 'At 12:01:01 it sends 5 more. A new minute began, the counter reset to zero, so all 5 pass. **Ten requests in three seconds**: twice the limit, right at the window edge.',
      duration: 11000,
      checkpoint: {
        prompt: 'Three seconds later, at 12:01:01, the client sends 5 more. How many does the fixed window allow?',
        options: ['0, the client just used its limit', 'All 5, the counter reset at 12:01:00', '1'],
        answer: 1,
        explanation: 'The fixed window only looks at the clock minute. 12:01:01 is in a new minute with a fresh counter, so the burst passes.',
      },
    },
    { caption: 'A **sliding window** measures back from *now*: how many requests in the last 60 seconds? At 12:01:01 that window starts at 12:00:01 and already holds the 5 from 12:00:58, so the second burst is rejected.', duration: 12000 },
    { caption: 'The code. Fixed window: the key is the client plus the clock minute, so it needs one number. Sliding log: keep a timestamp per allowed request, drop those older than 60 seconds, and count the rest.', duration: 12000 },
    { caption: 'The trade-off. The log is exact but stores every request. The **sliding window counter** keeps just two counters and weights last minute\'s count by how much of it is still inside the window: cheap, close, but approximate.', duration: 12000 },
    { caption: 'The interview answer: a fixed window resets at each boundary, so a client can fit twice the limit around it. A sliding window counts the last N seconds from now: exact with a log, approximate with two counters.', duration: 10000 },
  ],
  Scene,
});

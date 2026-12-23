'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users info · load balancer accent · servers ink · health-check pings muted
 *   user requests in flight warning · healthy success · failing / unhealthy danger
 * Check interval and thresholds are illustrative.
 */

const U: [number, number] = [90, 420];
const LB: [number, number] = [290, 420];
const SX = 600;
const SY = [270, 420, 570];
const STATUS_X = 865;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const down = s >= 2 && s <= 4; // web-2 is broken
  const out = s === 4; // web-2 out of rotation
  const coming = s === 5;

  const status = (i: number): { text: string; tone: Tone } => {
    if (i !== 1 || s < 1) return { text: 'healthy', tone: 'success' };
    if (s === 2) return { text: 'failed 1 of 2', tone: 'warning' };
    if (s === 3) return { text: 'failed 2 of 2', tone: 'danger' };
    if (s === 4) return { text: 'unhealthy', tone: 'danger' };
    if (s === 5) return { text: 'passed 3 of 3', tone: 'success' };
    return { text: 'healthy', tone: 'success' };
  };
  const targets = out ? [0, 2] : [0, 1, 2];
  const sendUsers = s === 0 || s === 4 || s >= 6;
  const pings = s >= 1 && s <= 5;

  return (
    <>
      <SceneTitle sub="who may get traffic, and who is working right now">Target groups and health checks</SceneTitle>

      <NetNode kind="user" x={U[0]} y={U[1]} size={70} tone="info" label="users" />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={96} tone="accent" label="load balancer" glow={s === 1} />
      <Arrow from={[U[0] + 40, U[1]]} to={[LB[0] - 55, LB[1]]} tone="muted" />

      {/* the target group */}
      <Box x={600} y={420} w={300} h={470} fill="none" dashed tone={s === 0 ? 'accent' : 'muted'} tag="target group: web" glow={s === 0} glowTone="accent" />
      {SY.map((y, i) => (
        <Arrow key={`a${i}`} from={[LB[0] + 55, LB[1]]} to={[SX - 50, y]} tone={i === 1 && out ? 'danger' : 'muted'} dashed={i === 1 && out} />
      ))}
      {SY.map((y, i) => (
        <NetNode key={`s${i}`} kind="server" x={SX} y={y} size={80} label={`web-${i + 1}`} tone={i === 1 && down ? 'danger' : 'ink'} glow={i === 1 && (s === 2 || s === 4)} />
      ))}
      {SY.map((y, i) => (
        <Label key={`st${i}`} x={STATUS_X} y={y} size="sm" tone={status(i).tone} show={s >= 1} anchor="middle">
          {status(i).text}
        </Label>
      ))}

      {/* health-check pings and replies */}
      {pings &&
        SY.map((y, i) => (
          <Travel key={`p${s}-${i}`} path={[[LB[0] + 55, LB[1] - 12], [SX - 50, y - 12]]} label="GET /health" size="xs" tone="muted" absorb delay={0.3 + i * 0.15} duration={1.1} />
        ))}
      {pings &&
        SY.map((y, i) => {
          const fails = i === 1 && s >= 2 && s <= 4;
          if (fails) return null;
          return <Travel key={`r${s}-${i}`} path={[[SX - 50, y + 14], [LB[0] + 55, LB[1] + 12]]} label="200 OK" size="xs" tone="success" absorb delay={1.6 + i * 0.15} duration={1.1} />;
        })}
      <Label x={STATUS_X} y={SY[1]! + 38} size="xs" tone="danger" show={s >= 2 && s <= 4} delay={1.6}>
        no answer: timeout
      </Label>
      <Label x={STATUS_X} y={SY[1]! + 38} size="xs" tone="success" show={coming} delay={1.8}>
        app restarted
      </Label>

      {/* user requests */}
      {sendUsers &&
        [0, 1, 2, 3, 4, 5].map((k) => {
          const to = targets[k % targets.length]!;
          return <Travel key={`u${s}-${k}`} path={[[U[0] + 40, U[1]], [LB[0], LB[1]], [SX - 50, SY[to]!]]} size="xs" tone="warning" absorb delay={(s === 4 ? 1.4 : 0.5) + k * 0.45} duration={1.6} />;
        })}

      <Label x={500} y={700} size="sm" tone="danger" show={out} delay={1} wrap={860}>
        web-2 gets no new requests; web-1 and web-3 carry the load, users see no errors
      </Label>
      <Label x={500} y={700} size="sm" show={s === 1} delay={2.4} wrap={860} tone="muted">
        illustrative: check every 10 s · 2 fails in a row → unhealthy · 3 passes → healthy
      </Label>
      <Label x={500} y={700} size="sm" tone="success" show={s === 6} delay={0.6} wrap={860}>
        back in rotation automatically: nobody edited the configuration
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={420} size="md" wrap={780} show={s === 7} delay={0.2}>
        Target group = the list of servers plus how to check them. Several fails in a row: out of rotation. Several passes: back in. A good /health proves the app can serve, cheaply.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Out of rotation and back',
  steps: [
    { caption: 'A **target group** is a named list of **targets**, the servers a load balancer may send requests to. A rule on the balancer says "forward to target group `web`", and requests are spread over web-1, web-2 and web-3.', duration: 12000 },
    { caption: 'The target group also defines a **health check**. On a schedule the balancer sends each target a tiny request, `GET /health`. A `200 OK` reply means the target passed.', duration: 11500 },
    { caption: 'web-2\'s app crashes, so its check times out. But one failure is not enough to act on: a single slow reply could be a blip. The balancer counts **failures in a row**.', duration: 12000 },
    {
      caption: 'The next check on web-2 fails too. That reaches the **unhealthy threshold**, the number of failures in a row the target group allows.',
      duration: 9500,
      checkpoint: {
        prompt: 'web-2 has now failed two checks in a row. What happens to new user requests?',
        options: ['Some still go to web-2 and fail', 'They go only to web-1 and web-3', 'The balancer stops all traffic until web-2 is fixed'],
        answer: 1,
        explanation: 'web-2 is marked unhealthy and taken out of rotation. The healthy targets get all new requests, so users see no errors.',
      },
    },
    { caption: 'web-2 is marked **unhealthy** and gets **no new requests**. Traffic flows only to web-1 and web-3. Users notice nothing, as long as the other two can carry the load.', duration: 12500 },
    { caption: 'The balancer keeps checking web-2. Someone restarts the app and it answers again. After enough passes in a row, the **healthy threshold**, it is marked healthy.', duration: 11500 },
    { caption: 'web-2 is back in rotation and requests reach all three again, automatically. The thresholds are a trade-off: low numbers react fast, high numbers ignore brief hiccups.', duration: 11500 },
    { caption: 'The interview answer: a target group lists the servers behind a load balancer and how to check them. Failed checks in a row take a target out of rotation; passes bring it back. A good health check proves the app can serve, but stays cheap.', duration: 13500 },
  ],
  Scene,
});

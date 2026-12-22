'use client';
import { Box, Dim, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   2xx success · 3xx info · 4xx (client's fault) warning · 5xx (server's fault) danger
 *   the code being explained glows; the retry verdict accent
 */

type Tone = 'success' | 'info' | 'warning' | 'danger';
interface Lane { k: string; title: string; sub: string; tone: Tone; x: number; step: number }
const LW = 215;
const LANES: Lane[] = [
  { k: '2', title: '2xx', sub: 'success', tone: 'success', x: 40, step: 1 },
  { k: '3', title: '3xx', sub: 'go elsewhere', tone: 'info', x: 275, step: 2 },
  { k: '4', title: '4xx', sub: "client's fault", tone: 'warning', x: 510, step: 3 },
  { k: '5', title: '5xx', sub: "server's fault", tone: 'danger', x: 745, step: 5 },
];
// code, meaning, lane index, step it arrives, slot in lane
const CODES: [string, string, number, number, number][] = [
  ['200', 'OK', 0, 1, 0],
  ['201', 'created', 0, 1, 1],
  ['204', 'OK, no body', 0, 1, 2],
  ['301', 'moved for good', 1, 2, 0],
  ['302', 'moved for now', 1, 2, 1],
  ['304', 'use your cache', 1, 2, 2],
  ['400', 'malformed', 2, 3, 0],
  ['401', 'who are you?', 2, 4, 1],
  ['403', 'not allowed', 2, 4, 2],
  ['404', 'no such thing', 2, 3, 3],
  ['429', 'slow down', 2, 3, 4],
  ['500', 'server bug', 3, 5, 0],
  ['502', 'bad gateway', 3, 5, 1],
  ['503', 'overloaded', 3, 5, 2],
];
const LANE_Y = 170;
const LANE_H = 470;
const slotY = (i: number) => 280 + i * 74;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const retry = s >= 6;

  return (
    <>
      <SceneTitle sub="the first digit tells you who should act">HTTP status codes</SceneTitle>

      {LANES.map((l) => (
        <Swimlane key={l.k} x={l.x} y={LANE_Y} w={LW} h={LANE_H} title={l.title} sub={l.sub} tone={l.tone} active={s === l.step || (l.k === '4' && s === 4) || (retry && (l.k === '4' || l.k === '5'))} dim={retry && (l.k === '2' || l.k === '3')} />
      ))}

      {CODES.map(([code, meaning, li, at, slot]) => {
        const l = LANES[li]!;
        const cx = l.x + LW / 2;
        const arriving = s === at;
        const key401 = (code === '401' || code === '403') && s === 4;
        return (
          <Dim key={code} when={retry && li < 2}>
            {arriving && <Travel key={`t${code}${s}`} path={[[cx, LANE_Y + 40], [cx, slotY(slot)]]} label={code} tone={l.tone} absorb duration={0.8} delay={0.3 + slot * 0.35} />}
            <Box
              x={cx}
              y={slotY(slot)}
              w={190}
              h={62}
              label={code}
              sub={meaning}
              mono
              labelSize="sm"
              tone={l.tone}
              fill="soft"
              glow={key401}
              show={s >= at}
              delay={arriving ? 1.0 + slot * 0.35 : 0}
            />
          </Dim>
        );
      })}

      {/* step 0: the idea */}
      <Label x={500} y={690} size="sm" tone="muted" wrap={900} show={s === 0} delay={0.4}>
        HTTP/1.1 404 Not Found: the first digit is the class
      </Label>
      {/* step 2: redirects */}
      <Label x={500} y={690} size="sm" tone="info" wrap={900} show={s === 2} delay={1.6}>
        301 and 302 come with a Location header: the new URL to go to
      </Label>
      {/* step 4: 401 vs 403 */}
      <Label x={500} y={690} size="sm" tone="warning" wrap={900} show={s === 4} delay={1.8}>
        401: not logged in · 403: logged in, but not allowed
      </Label>
      {/* step 5: 502 */}
      <Label x={500} y={690} size="sm" tone="danger" wrap={900} show={s === 5} delay={1.8}>
        502: a proxy got a bad reply from the server behind it
      </Label>
      {/* step 6: what to do */}
      <Box x={617} y={672} w={200} h={52} label="fix the request" labelSize="sm" tone="accent" fill="soft" show={retry} delay={0.4} />
      <Box x={852} y={672} w={200} h={52} label="retry later" labelSize="sm" tone="accent" fill="soft" show={retry} delay={0.9} />
      <Label x={300} y={672} size="sm" tone="muted" wrap={480} show={s === 6} delay={1.4}>
        429 is the 4xx exception: wait, then retry
      </Label>
      <Label x={500} y={722} size="sm" tone="accent" wrap={940} show={s === 7}>
        2xx ok · 3xx elsewhere · 4xx fix your request · 5xx server problem
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four lanes of outcomes',
  steps: [
    {
      caption: 'Every HTTP response starts with a three-digit **status code**. The **first digit** sorts it into a class, so even an unfamiliar code tells you roughly what happened.',
      duration: 9500,
    },
    {
      caption: '**2xx: success.** `200 OK` is the everyday answer. `201 Created` says a new resource was made, usually after a POST. `204 No Content` means it worked and there is no body to send.',
      duration: 11500,
    },
    {
      caption: '**3xx: go elsewhere.** `301` means the page moved for good, `302` moved for now; both name the new URL in a `Location` header and the browser follows it. `304 Not Modified` means "your cached copy is still good".',
      duration: 13000,
    },
    {
      caption: '**4xx: the client\'s request is the problem.** `400` malformed input, `404` no such resource, `429 Too Many Requests` you are sending too fast.',
      duration: 10000,
    },
    {
      caption: '`401 Unauthorized` means the server does not know **who you are**: no login or a bad token. `403 Forbidden` means it knows who you are, but you are **not allowed**. Logging in again will not fix a 403.',
      duration: 13500,
      checkpoint: {
        prompt: 'A logged-in user who is not an admin opens the admin page. A logged-out visitor opens it too. Which codes do they get?',
        options: ['Both get 401', 'Logged-in user 403, logged-out visitor 401', 'Logged-in user 401, logged-out visitor 403'],
        answer: 1,
        explanation: '401 means "I do not know who you are, authenticate". 403 means "I know who you are, and the answer is no".',
      },
    },
    {
      caption: '**5xx: the server failed.** `500` an unhandled bug. `502 Bad Gateway`: a **proxy**, a server that forwards requests, got a broken reply from the server behind it. `503 Service Unavailable`: overloaded or down for maintenance.',
      duration: 13500,
    },
    {
      caption: 'The class says who must act. On a **4xx**, change the request: sending it again unchanged fails again (except `429`: wait, then retry). On a **5xx**, trying again later may work, with growing pauses between tries.',
      duration: 13000,
    },
    {
      caption: 'Interview answer: 2xx success, 3xx redirect or use the cache, 4xx client error, 5xx server error. **401** is not authenticated, **403** is authenticated but not allowed. Fix the request on a 4xx; retry a 5xx later.',
      duration: 12000,
    },
  ],
  Scene,
});

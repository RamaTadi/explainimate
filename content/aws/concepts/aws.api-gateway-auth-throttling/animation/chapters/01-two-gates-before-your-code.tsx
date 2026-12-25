'use client';
import { Arrow, Box, Cells, Label, NetNode, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   callers ink · authoriser gate accent · token bucket (throttle) info · the function ink
 *   requests in flight warning · passed checks success · rejections danger
 * Rate 2/s and burst 5 are illustrative numbers.
 */

const CLIENT: Point = [100, 330];
const AUTH: Point = [300, 330];
const BX = 450;
const CELL = 56;
const FN: Point = [890, 330];
const BUCKET_END = cellX(BX, 4, CELL) + CELL / 2;

const row = (y: number, a: number, b: number): Point[] => [[a, y], [b, y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;

  const tokens = s <= 3 ? 5 : s === 4 ? 0 : s === 5 ? 2 : 5;
  const values = Array.from({ length: 5 }, (_, i) => (i < tokens ? '●' : null));
  const hl: Record<number, Tone> = {};
  values.forEach((v, i) => {
    if (v) hl[i] = 'info';
  });

  return (
    <>
      <SceneTitle sub="authorise, then throttle, then run">Securing an API</SceneTitle>

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={70} label="caller" show={diagram} />
      <Box x={AUTH[0]} y={AUTH[1]} w={150} h={90} label="authoriser" sub="who?" labelSize="sm" tone="accent" fill="soft" glow={s === 1 || s === 2} glowTone="accent" show={diagram && s >= 1} />
      <Cells values={values} x={BX} y={CLIENT[1]} cell={CELL} highlight={hl} indices={false} label="token bucket" keys={['t0', 't1', 't2', 't3', 't4']} show={diagram && s >= 3} />
      <NetNode kind="function" x={FN[0]} y={FN[1]} size={70} label="function" show={diagram} />
      <Arrow from={[CLIENT[0] + 40, CLIENT[1]]} to={[FN[0] - 40, FN[1]]} tone="faint" show={s === 0} />
      <Arrow from={[CLIENT[0] + 40, CLIENT[1]]} to={[AUTH[0] - 76, AUTH[1]]} tone="faint" show={diagram && s >= 1} />
      <Arrow from={[AUTH[0] + 76, AUTH[1]]} to={[s >= 3 ? BX - 4 : FN[0] - 40, AUTH[1]]} tone="faint" show={diagram && s >= 1} />
      <Arrow from={[BUCKET_END + 4, CLIENT[1]]} to={[FN[0] - 40, FN[1]]} tone="faint" show={diagram && s >= 3} />

      {/* step 0: no gates */}
      {s === 0 && [0, 1, 2, 3].map((i) => <Travel key={`free${i}`} path={row(CLIENT[1], CLIENT[0] + 40, FN[0] - 40)} label={i === 2 ? 'stranger' : 'req'} size="xs" duration={1.6} delay={0.3 + i * 0.4} absorb />)}
      <Label x={500} y={500} size="sm" tone="danger" wrap={800} show={s === 0} delay={1.4}>
        Anyone, as fast as they like: every request costs you a function run.
      </Label>

      {/* step 1: authoriser */}
      {s === 1 && <Travel key="ok" path={row(CLIENT[1], CLIENT[0] + 40, AUTH[0] - 75)} label="token ✓" size="xs" duration={0.9} delay={0.3} absorb />}
      {s === 1 && <Travel key="ok2" path={row(CLIENT[1], AUTH[0] + 75, FN[0] - 40)} label="allowed" size="xs" tone="success" duration={1.4} delay={1.3} absorb />}
      {s === 1 && <Travel key="bad" path={row(CLIENT[1] - 30, CLIENT[0] + 40, AUTH[0] - 75)} label="no token" size="xs" duration={0.9} delay={3} absorb />}
      {s === 1 && <Travel key="401" path={row(CLIENT[1] - 30, AUTH[0] - 75, CLIENT[0] + 40)} label="401" size="xs" tone="danger" duration={0.8} delay={4} />}
      <Table
        x={110}
        y={470}
        columns={['authoriser', 'fits']}
        colW={[310, 470]}
        rowH={50}
        rows={[
          ['IAM signature', 'AWS services, apps with a role'],
          ['JWT / Cognito token', 'signed-in web and mobile users'],
          ['Lambda authoriser', 'your own custom check'],
        ]}
        highlightRows={s === 2 ? { 2: 'accent' } : {}}
        show={s === 1 || s === 2}
        delay={s === 1 ? 1.6 : 0}
      />

      {/* step 2: cached Lambda authoriser */}
      <Label x={AUTH[0]} y={AUTH[1] - 80} size="xs" tone="accent" show={s === 2} delay={0.4}>
        answer cached per token
      </Label>
      <Label x={500} y={720} size="xs" tone="muted" wrap={800} show={s === 2} delay={0.8}>
        401 = no valid credentials · 403 = valid, but not allowed
      </Label>

      {/* step 3: the bucket */}
      <Label x={(BX + BUCKET_END) / 2} y={CLIENT[1] + 70} size="xs" tone="info" show={s === 3} delay={0.4}>
        burst 5 · refills 2 per second
      </Label>

      {/* step 4: a burst of 7 */}
      {s === 4 && [0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Travel key={`b${i}`} path={row(CLIENT[1], AUTH[0] + 75, i < 5 ? FN[0] - 40 : BX - 10)} label={i < 5 ? 'ok' : '…'} size="xs" tone={i < 5 ? 'success' : 'warning'} duration={i < 5 ? 1.4 : 0.6} delay={0.3 + i * 0.25} absorb />
      ))}
      {s === 4 && [0, 1].map((i) => <Travel key={`429-${i}`} path={[[BX - 10, CLIENT[1] + 34 + i * 30], [CLIENT[0] + 40, CLIENT[1] + 34 + i * 30]]} label="429" size="xs" tone="danger" duration={1} delay={2.3 + i * 0.3} absorb />)}
      <Label x={500} y={520} size="sm" tone="danger" wrap={800} show={s === 4} delay={2.6}>
        7 at once: 5 tokens, so 5 pass and 2 get 429 Too Many Requests.
      </Label>

      {/* step 5: refill */}
      <Label x={500} y={520} size="sm" tone="info" wrap={800} show={s === 5} delay={0.4}>
        Tokens drip back at the rate. Steady traffic at or under 2 per second always passes.
      </Label>

      {/* step 6: where limits live */}
      <Label x={500} y={480} size="sm" tone="muted" show={s === 6}>
        account (per Region) ⊇ stage or route ⊇ one client's usage plan
      </Label>
      <Label x={500} y={540} size="xs" tone="muted" wrap={800} show={s === 6} delay={0.6}>
        A usage plan ties a limit and quota to an API key. The key identifies a client; it is not a security check.
      </Label>

      {/* step 7: stages */}
      <Box x={290} y={330} w={340} h={170} label="stage: dev" sub="…/dev · low limits" tone="info" fill="soft" show={s === 7} />
      <Box x={710} y={330} w={340} h={170} label="stage: prod" sub="…/prod · real limits" tone="accent" fill="soft" show={s === 7} delay={0.4} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.8}>
        The same API deployed twice: each stage has its own URL and its own settings.
      </Label>

      <Label x={500} y={390} size="md" wrap={860} show={s === 8} delay={0.2}>
        Authorise first (401/403), then throttle with a token bucket (429), all before your code runs.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two gates before your code',
  steps: [
    { caption: 'With no checks, anyone can call the API, as fast as they like, and every request runs (and bills) your function.', duration: 8000 },
    { caption: 'Gate 1 is an **authoriser**. A request with a valid token passes; one with no token is answered `401 Unauthorized` by the gateway. Three kinds: IAM signatures, JWT or Cognito tokens, or your own **Lambda authoriser**.', duration: 13500 },
    { caption: 'A Lambda authoriser\'s answer can be **cached** per token for a while, so your check does not run on every call. Valid credentials that lack permission get `403 Forbidden`.', duration: 10500 },
    { caption: 'Gate 2 is **throttling**, a **token bucket**: it holds up to a **burst** of 5 tokens and refills at a steady **rate** of 2 per second (illustrative numbers). Each request takes one token.', duration: 12000 },
    {
      caption: 'Seven requests arrive at once. Five take the five tokens and pass; the last two find the bucket empty and get `429 Too Many Requests`.',
      duration: 11000,
      checkpoint: {
        prompt: 'The bucket holds 5 tokens and 7 requests arrive at the same instant. What happens?',
        options: ['All 7 pass', '5 pass, 2 get 429', 'All 7 get 429'],
        answer: 1,
        explanation: 'The burst size absorbs 5; with no tokens left, the other 2 are rejected with 429 until tokens refill.',
      },
    },
    { caption: 'Tokens drip back at the rate. Short spikes up to the burst are absorbed; only **sustained** traffic above the rate is cut.', duration: 9000 },
    { caption: 'Limits nest: an account-wide limit per Region, lower limits per stage or route, and for REST APIs a **usage plan** per client, tied to an **API key**. A key identifies a client; it does not secure the API.', duration: 12500 },
    { caption: 'A **stage** is a named deployment of the API, such as `dev` and `prod`, each with its own URL and settings, including throttling.', duration: 8500 },
    { caption: 'The interview answer: secure the API in the gateway with an IAM, JWT/Cognito or Lambda authoriser, and rate-limit with token-bucket throttling that returns 429, using usage plans per client.', duration: 10500 },
  ],
  Scene,
});

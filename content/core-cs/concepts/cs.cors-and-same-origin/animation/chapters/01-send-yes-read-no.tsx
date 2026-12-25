'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser and the page ink · the browser's CORS check accent · other origin's server info
 *   request in flight warning · response let through success · response hidden / attacker danger
 */

const GATE_X = 560;
const SRV: [number, number] = [850, 400];
const SCRIPT: [number, number] = [250, 470];
const OUT_Y = 430;
const BACK_Y = 510;
const reqPath: [number, number][] = [[SCRIPT[0] + 130, OUT_Y], [SRV[0] - 50, OUT_Y]];
const resPath: [number, number][] = [[SRV[0] - 50, BACK_Y], [SCRIPT[0] + 130, BACK_Y]];
const TO_GATE = (SRV[0] - 50 - (GATE_X + 20)) / (SRV[0] - 50 - (SCRIPT[0] + 130));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lane = s >= 1 && s <= 5;
  const evil = s === 5;
  const blocked = s === 2 || s === 5;

  return (
    <>
      <SceneTitle sub="a page may send anywhere, but read only its own origin">Same-origin policy and CORS</SceneTitle>

      {/* step 0: what an origin is */}
      <Table
        x={70}
        y={190}
        columns={['URL', 'vs https://app.example']}
        colW={[440, 420]}
        rowH={64}
        rows={[
          ['https://app.example/cart', 'same origin'],
          ['http://app.example', 'different scheme'],
          ['https://api.example', 'different host'],
          ['https://app.example:8443', 'different port'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger', 2: 'danger', 3: 'danger' }}
        show={s === 0}
        stagger={0.2}
      />
      <Label x={500} y={560} size="md" tone="accent" show={s === 0} delay={1.2}>
        origin = scheme + host + port
      </Label>

      {/* the browser, the page, its script and the check at the browser's edge */}
      <Swimlane x={30} y={150} w={GATE_X - 30} h={540} title="browser" tone="ink" show={lane} />
      <Box x={SCRIPT[0]} y={260} w={420} h={80} label={evil ? 'page from evil.example' : 'page from app.example'} tone={evil ? 'danger' : 'ink'} fill="soft" show={lane} />
      <Box x={SCRIPT[0]} y={SCRIPT[1]} w={240} h={80} label="its script" mono={false} tone={evil ? 'danger' : 'ink'} show={lane} />
      <Box x={GATE_X} y={470} w={22} h={300} tone="accent" fill="soft" show={lane && s >= 2} tag="CORS check" glow={blocked} />
      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={96} label={evil ? 'bank.example' : s === 1 ? 'cdn.other' : 'api.example'} tone="info" show={lane} />

      {/* step 1: embedding and sending are allowed */}
      {s === 1 && <Travel key="img" path={[[SRV[0] - 50, 300], [SCRIPT[0] + 210, 270]]} label="logo.png" tone="success" absorb delay={0.4} duration={1.6} />}
      <Label x={SCRIPT[0]} y={600} size="sm" tone="success" wrap={420} show={s === 1} delay={1.8}>
        embed an image, script or style: allowed
      </Label>
      <Label x={SCRIPT[0]} y={650} size="sm" tone="success" wrap={420} show={s === 1} delay={2.4}>
        submit a form to it: allowed
      </Label>

      {/* step 2: fetch with no allow header */}
      {(s === 2 || s === 3 || s === 5) && <Travel key={`rq${s}`} path={reqPath} label="Origin: …" tone="warning" absorb delay={0.3} duration={1.4} />}
      <Label x={SRV[0]} y={290} size="sm" tone="info" show={s === 2} delay={1.8}>
        server answers
      </Label>
      {blocked && <Travel key={`rs${s}`} path={resPath} until={TO_GATE} label={evil ? 'your balance' : '200 + data'} tone="danger" delay={2} duration={1.4} />}
      <Label x={SCRIPT[0]} y={620} size="sm" tone="danger" wrap={420} show={blocked} delay={3.2}>
        no allow header: hidden from the script
      </Label>

      {/* step 3: the server opts in */}
      {s === 3 && <Travel key="ok" path={resPath} label="200 + data" tone="success" absorb glow delay={2} duration={1.8} />}
      <Box x={785} y={600} w={390} h={84} label="Access-Control-Allow-Origin:" sub="https://app.example" mono labelSize="xs" tone="info" fill="soft" show={s === 3} delay={1.4} />
      <Label x={SCRIPT[0]} y={620} size="sm" tone="success" wrap={420} show={s === 3} delay={3.8}>
        origin allowed: the script reads it
      </Label>

      {/* step 4: preflight */}
      {s === 4 && <Travel key="pf" path={reqPath} label="OPTIONS: may I PUT?" tone="warning" absorb delay={0.3} duration={1.4} />}
      {s === 4 && <Travel key="pfa" path={resPath} label="yes: PUT allowed" tone="success" absorb delay={1.9} duration={1.4} />}
      {s === 4 && <Travel key="put" path={reqPath} label="PUT /me" tone="warning" absorb delay={3.6} duration={1.4} />}
      <Label x={SCRIPT[0]} y={620} size="sm" tone="muted" wrap={420} show={s === 4} delay={0.4}>
        PUT, DELETE or JSON body: ask first (preflight)
      </Label>

      {/* step 5: why the rule exists */}
      <Label x={SRV[0]} y={290} size="sm" tone="info" wrap={260} show={evil} delay={1.8}>
        your login cookie went along
      </Label>

      {/* step 6: summary */}
      <Label x={500} y={360} size="md" wrap={840} show={s === 6} delay={0.2}>
        the browser sends Origin; the server opts in with Access-Control-Allow-Origin; otherwise the script cannot read the reply
      </Label>
      <Label x={500} y={520} size="sm" tone="muted" wrap={760} show={s === 6} delay={1}>
        enforced only by browsers: curl and other servers ignore it, so the API still needs real authentication
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Send: yes. Read: only if allowed',
  steps: [
    { caption: 'An **origin** is a URL\'s scheme, host and port together. Change any one of the three and you have a different origin, even on the same company\'s domain.', duration: 10000 },
    { caption: 'The **same-origin policy** is a browser rule. A page may still embed an image or script from another origin, and may submit a form to it. Sending and embedding are allowed.', duration: 10500 },
    {
      caption: 'Now the script calls `fetch("https://api.example/me")`. The browser adds an `Origin` header. The server answers, but its reply says nothing about who may read it, so the browser **hides** the reply and logs a CORS error.',
      duration: 13500,
      checkpoint: {
        prompt: 'The reply from api.example has no Access-Control-Allow-Origin header. What happens?',
        options: ['The request never leaves the browser', 'The server answers, but the script cannot read the reply', 'The script reads the reply normally'],
        answer: 1,
        explanation: 'The request reaches the server and it answers. The browser then checks the reply and, with no allow header, keeps it from the script.',
      },
    },
    { caption: '**CORS** (cross-origin resource sharing) is how the server opts in. It adds `Access-Control-Allow-Origin: https://app.example`. The browser checks it, sees the page\'s origin is allowed, and hands the data to the script.', duration: 13000 },
    { caption: 'For riskier requests, such as `PUT`, `DELETE` or a JSON body, the browser asks first: a **preflight** `OPTIONS` request. Only if the server says the method is allowed does the real request go.', duration: 12000 },
    { caption: 'Why the rule exists: you are logged in to your bank. A script on evil.example fetches your bank page, and your cookie goes along. The bank does not allow evil.example, so the browser keeps your balance from that script.', duration: 13500 },
    { caption: 'Interview answer: the same-origin policy lets scripts read responses only from their own scheme, host and port; CORS headers let a server allow other origins. The browser enforces it, not the server.', duration: 11500 },
  ],
  Scene,
});

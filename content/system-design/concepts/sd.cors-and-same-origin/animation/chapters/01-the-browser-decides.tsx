'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the browser and the page in it info · the other origin's server ink · the browser's CORS check warning
 *   request in flight accent · response in flight muted · readable / allowed success · blocked danger
 */

const PAGE: [number, number] = [240, 330];
const CHECK: [number, number] = [240, 520];
const SRV: [number, number] = [830, 420];

interface View {
  origin: string;
  call: string;
  server: string;
  header: string | null;
  ok: boolean;
}

const VIEWS: Record<number, View> = {
  1: { origin: 'https://app.example', call: 'fetch(api.example/balance)', server: 'api.example', header: null, ok: false },
  2: { origin: 'https://app.example', call: 'fetch(api.example/balance)', server: 'api.example', header: null, ok: false },
  3: { origin: 'https://evil.example', call: 'fetch(bank.example/account)', server: 'bank.example', header: null, ok: false },
  4: { origin: 'https://app.example', call: 'fetch(api.example/balance)', server: 'api.example', header: 'Allow-Origin: https://app.example', ok: true },
  5: { origin: 'https://app.example', call: 'fetch(…, {method: "PUT"})', server: 'api.example', header: 'Allow-Methods: PUT', ok: true },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const v = VIEWS[s];
  const resp = s === 2 || s === 3 || s === 4;
  const pre = s === 5;

  return (
    <>
      <SceneTitle sub="scheme + host + port must match, unless the server allows it">CORS and same-origin policy</SceneTitle>

      {/* step 0: what an origin is */}
      <Table
        x={60}
        y={180}
        columns={['compared with https://app.example', 'origin?']}
        colW={[580, 300]}
        rowH={62}
        rows={[
          ['https://app.example/cart', 'same'],
          ['http://app.example', 'different scheme'],
          ['https://api.example', 'different host'],
          ['https://app.example:8443', 'different port'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning', 2: 'warning', 3: 'warning' }}
        show={s === 0}
      />

      {/* the browser with a page in it */}
      {v && (
        <>
          <Swimlane x={40} y={170} w={400} h={460} tone="info" title="your browser" sub={`page from ${v.origin}`} active={s === 3} />
          <Box x={PAGE[0]} y={PAGE[1]} w={340} h={60} label={v.call} mono labelSize="xs" tone="info" fill="soft" tag="page script" />
          <Box x={CHECK[0]} y={CHECK[1]} w={340} h={60} label="CORS check" labelSize="sm" tone="warning" fill="soft" tag="done by the browser" glow={resp || pre} glowTone="warning" />
          <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={110} label={v.server} tone="ink" glow={s === 2} />
        </>
      )}

      {/* preflight first */}
      {pre && <Travel key="opt" path={[[410, 300], [SRV[0] - 60, 300]]} label="OPTIONS: may I PUT?" size="xs" tone="warning" absorb delay={0.4} duration={1.3} />}
      {pre && <Travel key="optok" path={[[SRV[0] - 60, 520], [410, 520]]} label="Allow-Methods: PUT" size="xs" tone="muted" absorb delay={2} duration={1.3} />}

      {/* the request */}
      {v && s !== 0 && <Travel key={`req${s}`} path={[[410, 360], [SRV[0] - 60, 360]]} label={pre ? 'PUT' : `Origin: ${v.origin.replace('https://', '')}`} size="xs" tone="accent" absorb delay={pre ? 3.6 : 0.4} duration={1.3} />}
      <Label x={SRV[0]} y={560} size="sm" tone="ink" wrap={260} show={s === 2} delay={1.8}>
        received and handled: 200
      </Label>

      {/* the response */}
      {(resp || pre) && <Travel key={`res${s}`} path={[[SRV[0] - 60, 470], [410, 470], [410, 520]]} label={v?.header ? v.header.split(':')[0] : 'data, no allow header'} size="xs" tone="muted" absorb delay={pre ? 5 : 1.9} duration={1.4} />}
      <Box x={SRV[0] - 90} y={660} w={460} h={52} label={v?.header ?? ''} mono labelSize="xs" tone="success" fill="soft" tag="response header Access-Control-…" show={s === 4} delay={1.4} />
      <Label x={CHECK[0]} y={600} size="sm" tone={v?.ok ? 'success' : 'danger'} weight={650} wrap={360} show={resp || pre} delay={pre ? 6.6 : 3.4}>
        {v?.ok ? 'allowed: the script gets the data' : 'blocked: the script cannot read it'}
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" wrap={860} show={s === 3} delay={3.8}>
        Your account page stays unreadable to evil.example.
      </Label>

      {/* step 6: not a server wall */}
      <Table
        x={60}
        y={180}
        columns={['caller', 'CORS applies?']}
        colW={[480, 400]}
        rowH={64}
        rows={[
          ['script in a web page', 'yes, the browser checks'],
          ['curl, another server', 'no, nothing checks'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning' }}
        show={s === 6}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        CORS protects users in browsers. It never replaces authentication on your API.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The browser decides',
  steps: [
    {
      caption: 'An **origin** is three parts of a URL: scheme, host and port. Change any one of them and you have a different origin, even on the same company\'s domain.',
      duration: 10000,
    },
    {
      caption: 'A page loaded from `https://app.example` runs a script that fetches `https://api.example/balance`, a different origin. The browser sends the request with an `Origin` header saying where the page came from.',
      duration: 12000,
    },
    {
      caption: 'The server handles it and replies, but without an allow header. The browser\'s CORS check hides the response from the script and logs "blocked by CORS policy".',
      duration: 11000,
      checkpoint: {
        prompt: 'The console says the call was blocked by CORS. Did the request reach api.example?',
        options: ['No, the browser never sent it', 'Yes, the server got it; the browser blocked the page from reading the answer', 'Only the headers arrived'],
        answer: 1,
        explanation: 'For a simple request the browser sends it and the server may act on it. The same-origin policy only stops the page\'s script from reading the response.',
      },
    },
    {
      caption: 'Why the rule exists: you are logged in to your bank. Without it, a script on any site you visit, say evil.example, could fetch your bank page as you and read it. The **same-origin policy** keeps the answer away from that script.',
      duration: 12000,
    },
    {
      caption: 'The fix lives on the API server. It returns `Access-Control-Allow-Origin: https://app.example`. The browser sees the page\'s origin is allowed and hands the data to the script. That opt-in is **CORS**, cross-origin resource sharing.',
      duration: 13000,
    },
    {
      caption: 'For riskier requests, such as `PUT`, `DELETE`, JSON bodies or custom headers, the browser first sends a **preflight** `OPTIONS` request asking permission. Only if the server allows it does the real request follow.',
      duration: 12500,
    },
    {
      caption: 'CORS is enforced only by browsers; `curl` and other servers ignore it. The interview line: the same-origin policy blocks reading other origins, CORS lets a server opt in with an allow header, and it never replaces authentication.',
      duration: 12500,
    },
  ],
  Scene,
});

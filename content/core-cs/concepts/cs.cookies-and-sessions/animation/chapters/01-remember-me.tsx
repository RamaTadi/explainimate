'use client';
import { Arrow, Box, Callout, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser and its cookie jar ink · server and its session store info
 *   request in flight warning · response in flight success
 *   the cookie / session id accent · stranger, logged-out or stolen danger
 */

type P = readonly [number, number];
const BROWSER: P = [120, 220];
const SERVER: P = [880, 220];
const R = 42;
const OUT_Y = 190;
const BACK_Y = 260;
const goRight = (label: string, k: string, delay = 0.2, glow = false) => (
  <Travel key={k} path={[[BROWSER[0] + R, OUT_Y], [SERVER[0] - R, OUT_Y]]} label={label} tone="warning" absorb duration={1.5} delay={delay} glow={glow} />
);
const goLeft = (label: string, k: string, delay: number, tone: 'success' | 'danger' = 'success') => (
  <Travel key={k} path={[[SERVER[0] - R, BACK_Y], [BROWSER[0] + R, BACK_Y]]} label={label} tone={tone} absorb duration={1.5} delay={delay} />
);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hasSession = s >= 1 && s !== 6;
  const hasCookie = s >= 2;

  return (
    <>
      <SceneTitle sub="HTTP forgets; a cookie carries a key">Cookies and sessions</SceneTitle>

      <NetNode kind="client" x={BROWSER[0]} y={BROWSER[1]} size={84} label="browser" />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={84} label="server" tone="info" />
      <Arrow from={[BROWSER[0] + R + 6, 225]} to={[SERVER[0] - R - 6, 225]} head="none" tone="faint" width="hair" />

      {/* step 0: the problem */}
      {s === 0 && (
        <>
          {goRight('GET /cart', 'a0', 0.3)}
          {goLeft('who are you?', 'b0', 2.0, 'danger')}
        </>
      )}
      <Label x={500} y={420} size="md" tone="danger" wrap={760} show={s === 0} delay={3.4}>
        each request arrives as a stranger
      </Label>

      {/* step 1: login creates the session */}
      {s === 1 && goRight('POST /login', 'a1', 0.3)}
      {/* step 2: Set-Cookie comes back */}
      {s === 2 && goLeft('Set-Cookie: sid=a7f3', 'b2', 0.3)}
      {/* step 3: browser sends the cookie */}
      {s === 3 && goRight('Cookie: sid=a7f3', 'a3', 0.3, true)}
      {/* step 4: server answers with Ada's cart */}
      {s === 4 && goLeft("Ada's cart", 'b4', 1.2)}
      {/* step 6: after logout */}
      {s === 6 && (
        <>
          {goRight('Cookie: sid=a7f3', 'a6', 1.4)}
          {goLeft('401: please log in', 'b6', 3.0, 'danger')}
        </>
      )}

      {/* the header being sent, spelled out */}
      <Box x={500} y={340} w={560} h={64} label="Set-Cookie: sid=a7f3; HttpOnly; Secure" mono labelSize="sm" tone="success" fill="soft" show={s === 2} delay={1.6} />
      <Box x={500} y={340} w={560} h={64} label="GET /cart  +  Cookie: sid=a7f3" mono labelSize="sm" tone="accent" fill="soft" glow show={s === 3} delay={0.2} />

      {/* the browser's cookie jar */}
      <Table
        x={40}
        y={470}
        label="cookie jar (browser)"
        columns={['name', 'value']}
        colW={[120, 200]}
        rowH={52}
        rows={hasCookie ? [['sid', 'a7f3']] : [['(empty)', '']]}
        rowKeys={hasCookie ? ['sid'] : ['none']}
        highlightRows={hasCookie ? { 0: s === 6 ? 'danger' : 'accent' } : {}}
        dimRows={hasCookie ? [] : [0]}
        show={s >= 1}
        delay={s === 2 ? 1.8 : 0}
      />

      {/* the server's session store */}
      <Table
        x={600}
        y={470}
        label="sessions (server)"
        columns={['session id', 'user']}
        colW={[190, 170]}
        rowH={52}
        rows={hasSession ? [['a7f3', 'ada']] : [['(none)', '']]}
        rowKeys={hasSession ? ['a7f3'] : ['none']}
        highlightRows={hasSession ? { 0: s === 4 ? 'accent' : 'info' } : {}}
        dimRows={hasSession ? [] : [0]}
        show={s >= 1}
        delay={s === 1 ? 1.9 : s === 4 ? 0.4 : s === 6 ? 0.4 : 0}
      />
      <Label x={780} y={640} size="sm" tone="info" wrap={360} show={s === 1} delay={2.3}>
        password ok: session created
      </Label>
      <Label x={780} y={640} size="sm" tone="accent" wrap={360} show={s === 4} delay={0.6}>
        look up a7f3: it is Ada
      </Label>

      {/* step 5: key vs locker */}
      <Callout target={[200, 548]} at={[200, 680]} width={330} text="cookie: the key, kept by the browser" tone="accent" show={s === 5} />
      <Callout target={[780, 548]} at={[780, 680]} width={340} text="session: the data, kept on the server" tone="info" show={s === 5} delay={0.6} />

      {/* step 6: logout deletes the session */}
      <Label x={780} y={640} size="sm" tone="danger" wrap={360} show={s === 6} delay={0.6}>
        logout deleted the session
      </Label>
      <Label x={200} y={640} size="sm" tone="danger" wrap={330} show={s === 6} delay={3.6}>
        the key opens nothing now
      </Label>

      {/* step 7: safety flags */}
      <Box x={500} y={320} w={700} h={56} label="HttpOnly: page scripts cannot read it" labelSize="sm" tone="accent" fill="soft" show={s === 7} />
      <Box x={500} y={390} w={700} h={56} label="Secure: only sent over HTTPS" labelSize="sm" tone="accent" fill="soft" show={s === 7} delay={0.3} />
    </>
  );
}

export default defineChapter({
  title: 'How a stateless server remembers you',
  steps: [
    {
      caption: 'HTTP is **stateless**: the server reads each request on its own. Ask for `/cart` and the server has no idea whose cart you mean. So how does a shop remember you?',
      duration: 10000,
    },
    {
      caption: 'You log in with `POST /login`. The server checks the password and creates a **session**: a record it keeps on its own side, filed under a **session id**. Here `a7f3` (illustrative; real ids are long and random).',
      duration: 12500,
    },
    {
      caption: 'The response carries a header: `Set-Cookie: sid=a7f3`. The browser stores it in its cookie jar. A **cookie** is a small named piece of text that belongs to this one site.',
      duration: 11000,
    },
    {
      caption: 'On every later request to that site, the browser attaches the cookie **automatically**, in a `Cookie` header. Your code does nothing; the browser does it.',
      duration: 10500,
      checkpoint: {
        prompt: 'After login, the browser requests GET /cart. What does it send that lets the server know who you are?',
        options: ['Your username and password again', 'The header Cookie: sid=a7f3', 'Nothing: the server remembers the TCP connection'],
        answer: 1,
        explanation: 'The browser automatically sends the stored cookie back to the site that set it, so the session id travels with every request.',
      },
    },
    {
      caption: 'The server reads `sid=a7f3`, looks it up in its session store, finds **Ada**, and returns Ada\'s cart. Each request is still stateless; the cookie just carries the key with it.',
      duration: 11500,
    },
    {
      caption: '**Cookie vs session.** The cookie lives in the browser and holds only the key. The session lives on the server and holds the data: who you are, your cart, when it expires.',
      duration: 11000,
    },
    {
      caption: 'Logging out deletes the session. The browser may still send the old cookie, but the key now opens nothing, so the server asks you to log in again.',
      duration: 11000,
    },
    {
      caption: 'Whoever holds the cookie is treated as you, so protect it: `HttpOnly` hides it from page scripts and `Secure` sends it only over HTTPS. Interview answer: the server keeps a session under a random id, the cookie carries the id back on every request.',
      duration: 14500,
    },
  ],
  Scene,
});

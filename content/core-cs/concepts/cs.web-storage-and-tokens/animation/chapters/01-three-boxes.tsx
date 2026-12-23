'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser and its boxes ink · server info · data in flight warning
 *   the box being explained accent · wiped / stolen / attacker danger · allowed success
 */

const BX = 335;
const BW = 540;
const ROWS = { cookie: 295, local: 445, session: 595 } as const;
const SRV: [number, number] = [860, 250];
const EDGE = BX + BW / 2; // right edge of the storage boxes

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 5;
  const filled = s >= 1;
  const sessionWiped = s >= 3;
  const tokenInLocal = s === 5;

  const look = (k: keyof typeof ROWS) =>
    c.pick<'ink' | 'accent' | 'danger' | 'faint'>({
      0: 'ink',
      2: k === 'cookie' ? 'accent' : 'faint',
      3: k === 'session' ? 'danger' : 'ink',
      4: 'ink',
      5: k === 'session' ? 'faint' : 'ink',
    });

  return (
    <>
      <SceneTitle sub="how long it lives, and whether the server sees it">Three boxes in the browser</SceneTitle>

      <Swimlane x={30} y={150} w={620} h={560} title="browser tab" tone="ink" show={scene} />
      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={90} label="server" tone="info" show={scene && s !== 4 && s !== 5} />

      <Box x={BX} y={ROWS.cookie} w={BW} h={100} tag="cookies" label={filled ? 'sid=a7f3' : '(empty)'} sub="until its expiry · HttpOnly" mono labelSize="sm" tone={look('cookie')} fill={look('cookie') === 'accent' ? 'soft' : 'surface'} glow={s === 2} show={scene} />
      <Box x={BX} y={ROWS.local} w={BW} h={100} tag="localStorage" label={tokenInLocal ? 'token=abc123' : filled ? 'theme=dark' : '(empty)'} sub="until cleared, survives restarts" mono labelSize="sm" tone={look('local')} show={scene} />
      <Box x={BX} y={ROWS.session} w={BW} h={100} tag="sessionStorage" label={sessionWiped ? '(empty)' : filled ? 'draft=Hi Bob' : '(empty)'} sub="until this tab closes" mono labelSize="sm" tone={look('session')} fill={s === 3 ? 'soft' : 'surface'} show={scene} />

      {/* step 1: filling the boxes */}
      {s === 1 && <Travel key="sc" path={[[SRV[0] - 46, SRV[1]], [EDGE + 10, ROWS.cookie]]} label="Set-Cookie" tone="warning" absorb delay={0.3} duration={1.3} />}
      <Label x={830} y={ROWS.local} size="sm" tone="muted" show={s === 1} delay={1.6}>
        written by page script
      </Label>
      <Label x={830} y={ROWS.session} size="sm" tone="muted" show={s === 1} delay={2.2}>
        written by page script
      </Label>

      {/* step 2: what travels with a request */}
      {s === 2 && <Travel key="ck" path={[[EDGE + 10, ROWS.cookie], [SRV[0] - 46, SRV[1]]]} label="Cookie: sid=a7f3" tone="warning" absorb glow delay={0.4} duration={1.8} />}
      <Label x={860} y={360} size="sm" tone="info" show={s === 2} delay={2.3}>
        GET /cart + the cookie
      </Label>
      <Label x={830} y={ROWS.local} size="sm" tone="faint" show={s === 2} delay={2.6}>
        never sent by itself
      </Label>
      <Label x={830} y={ROWS.session} size="sm" tone="faint" show={s === 2} delay={2.8}>
        never sent by itself
      </Label>

      {/* step 3: close the tab */}
      <Label x={830} y={ROWS.session} size="sm" tone="danger" show={s === 3} delay={0.6}>
        tab closed: wiped
      </Label>
      <Label x={830} y={ROWS.local} size="sm" tone="success" show={s === 3} delay={1}>
        still there
      </Label>

      {/* step 4: who can read it */}
      <Box x={840} y={ROWS.local} w={220} h={80} label="page script" tone="ink" fill="soft" show={s === 4} />
      <Arrow from={[730, ROWS.local - 10]} to={[EDGE + 8, ROWS.local]} tone="success" draw show={s === 4} delay={0.6} />
      <Arrow from={[730, ROWS.local + 20]} to={[EDGE + 8, ROWS.session]} tone="success" draw show={s === 4} delay={0.9} />
      <Arrow from={[730, ROWS.local - 30]} to={[EDGE + 8, ROWS.cookie]} tone="danger" dashed draw show={s === 4} delay={1.4} />
      <Label x={850} y={ROWS.cookie - 30} size="sm" tone="danger" wrap={260} show={s === 4} delay={1.9}>
        HttpOnly: cookie hidden from scripts
      </Label>

      {/* step 5: a stolen token */}
      <Box x={850} y={ROWS.local} w={230} h={80} label="injected script" tone="danger" fill="soft" show={s === 5} delay={0.2} />
      <NetNode kind="user" x={850} y={630} size={80} label="attacker" tone="danger" show={s === 5} delay={0.4} />
      {s === 5 && <Travel key="steal" path={[[EDGE + 10, ROWS.local], [735, ROWS.local], [735, 630], [800, 630]]} label="abc123" tone="danger" absorb delay={1} duration={2.2} />}
      <Label x={850} y={ROWS.cookie + 10} size="sm" tone="success" wrap={260} show={s === 5} delay={1.6}>
        HttpOnly cookie: can't read
      </Label>

      {/* step 6: comparison */}
      <Table
        x={40}
        y={170}
        columns={['', 'cookie', 'localStorage', 'sessionStorage']}
        colW={[200, 250, 240, 240]}
        rowH={64}
        rows={[
          ['lives until', 'its expiry', 'cleared', 'tab closes'],
          ['sent to server', 'every request', 'never', 'never'],
          ['scripts read', 'unless HttpOnly', 'yes', 'yes'],
          ['good for', 'login token', 'theme', 'form draft'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 6}
        stagger={0.1}
      />

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        cookies travel to the server on their own; localStorage and sessionStorage stay in the browser. Put the login token in an HttpOnly, Secure, SameSite cookie.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three boxes in the browser',
  steps: [
    { caption: 'A browser keeps small data for a site in three boxes: **cookies**, **localStorage** and **sessionStorage**. They differ in how long the data lives and whether the server ever sees it.', duration: 10500 },
    { caption: 'The server fills the cookie with a `Set-Cookie` header. The page\'s own JavaScript fills the other two: a theme choice in localStorage, a half-written message in sessionStorage.', duration: 11000 },
    {
      caption: 'The page asks for `GET /cart`. The browser attaches the cookie **automatically**. Nothing from localStorage or sessionStorage goes along; a script must copy a value into the request on purpose.',
      duration: 12000,
      checkpoint: {
        prompt: 'The page requests GET /cart. Which box travels to the server without any code asking?',
        options: ['All three', 'Only the cookie', 'Only localStorage'],
        answer: 1,
        explanation: 'Cookies are attached by the browser to every request to their site. The two storage boxes are only read by page scripts.',
      },
    },
    { caption: 'Close the tab. **sessionStorage** belonged to that tab, so it is wiped. localStorage survives, even a browser restart. The cookie lives until the expiry time the server gave it.', duration: 11000 },
    { caption: 'Who can read them? Page scripts read localStorage and sessionStorage freely. A cookie marked **HttpOnly** is hidden from scripts: only the browser handles it.', duration: 10000 },
    { caption: 'That matters for a login **token**. If an attacker injects a script into the page, called XSS (cross-site scripting), it can read a token from localStorage and send it away. An HttpOnly cookie cannot be read.', duration: 13000 },
    { caption: 'Side by side. Cookies: expire on a date, travel with every request. localStorage: stays until cleared. sessionStorage: dies with the tab. Neither storage box is ever sent by itself.', duration: 11000 },
    { caption: 'Interview answer: cookies are sent automatically; the two storage APIs stay in the browser and are script-readable. Keep auth tokens in an HttpOnly, Secure, SameSite cookie; use localStorage for harmless preferences.', duration: 12000 },
  ],
  Scene,
});

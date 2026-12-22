'use client';
import { Box, Label, NetNode, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client info · servers ink · session store muted
 *   header muted · payload accent · signature and the secret key warning
 *   verified / valid success · rejected / still-valid-after-logout danger
 * Token parts are real: HS256 over the shown payload with the key "server-secret", cut short.
 */

const PARTS = [
  { k: 'h', x: 190, tone: 'muted' as const, name: 'header', enc: 'eyJhbGciOiJIUzI1…', dec: 'alg: "HS256"\ntyp: "JWT"' },
  { k: 'p', x: 500, tone: 'accent' as const, name: 'payload (claims)', enc: '…InJvbGUiOiJ1c2Vy…', dec: 'sub: "42"\nrole: "user"\nexp: 1767225600' },
  { k: 's', x: 810, tone: 'warning' as const, name: 'signature', enc: 'aIB8NlpxxhDX…', dec: 'HMAC(secret key,\nheader.payload)' },
];

const CLIENT: [number, number] = [150, 380];
const API_A: [number, number] = [620, 290];
const API_B: [number, number] = [620, 520];
const STORE: [number, number] = [860, 380];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const parts = s === 1 || s === 4 || s === 5;
  const net = s === 0 || s === 2 || s === 3;
  const tampered = s === 4;

  return (
    <>
      <SceneTitle sub="header . payload . signature">JSON Web Tokens</SceneTitle>

      {/* the network view: client, servers, session store */}
      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} label="client" tone="info" show={net} />
      <NetNode kind="server" x={s === 0 ? 500 : API_A[0]} y={s === 0 ? 380 : API_A[1]} size={100} label={s === 2 ? 'login server' : s === 0 ? 'server' : 'API server A'} tone="ink" glow={s === 3} show={net} />
      <NetNode kind="server" x={API_B[0]} y={API_B[1]} size={100} label="API server B" tone="ink" glow={s === 3} show={s === 3} delay={0.3} />
      <NetNode kind="db" x={STORE[0]} y={STORE[1]} size={100} label="session store" tone="muted" show={s === 0} />

      {/* step 0: a session needs a lookup on every request */}
      {s === 0 && <Travel key="sid" path={[[CLIENT[0] + 60, 360], [445, 360]]} label="cookie: sid=8f3a" size="xs" tone="info" absorb delay={0.4} duration={1.2} />}
      {s === 0 && <Travel key="look" path={[[555, 360], [STORE[0] - 55, 360]]} label="who is 8f3a?" size="xs" tone="muted" absorb delay={1.8} duration={1} />}
      <Label x={680} y={540} size="sm" tone="muted" show={s === 0} delay={3}>
        8f3a → user 42 (every request)
      </Label>

      {/* the three parts */}
      {PARTS.map((p) => (
        <Box key={p.k} x={p.x} y={250} w={290} h={64} label={p.k === 'p' && tampered ? '…InJvbGUiOiJhZG1p…' : p.enc} mono labelSize="xs" tone={p.k === 'p' && tampered ? 'danger' : p.tone} fill="soft" tag={p.name} show={parts} />
      ))}
      {PARTS.map((p) => (
        <Label key={`d${p.k}`} x={p.x} y={390} size="sm" mono tone={p.k === 'p' && tampered ? 'danger' : 'ink'} show={parts} delay={0.8}>
          {p.k === 'p' && tampered ? 'sub: "42"\nrole: "admin"\nexp: 1767225600' : p.dec}
        </Label>
      ))}
      <Label x={345} y={250} size="lg" tone="faint" show={parts}>.</Label>
      <Label x={655} y={250} size="lg" tone="faint" show={parts}>.</Label>
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 1} delay={1.6}>
        Header and payload are only encoded, not encrypted. The signature needs the secret key.
      </Label>

      {/* step 2: login, the token is signed and handed out */}
      <Box x={API_A[0]} y={150} w={200} h={48} label="secret key" labelSize="sm" tone="warning" fill="soft" show={s === 2 || s === 3} />
      {s === 2 && <Travel key="cred" path={[[CLIENT[0] + 60, 360], [API_A[0] - 55, API_A[1]]]} label="alice + password" size="xs" tone="info" absorb delay={0.3} duration={1.2} />}
      {s === 2 && <Travel key="tok" path={[[API_A[0] - 55, API_A[1] + 30], [CLIENT[0] + 60, 400]]} label="signed JWT" size="xs" tone="success" absorb delay={2.2} duration={1.3} />}

      <Label x={CLIENT[0]} y={480} size="sm" tone="success" show={s === 2} delay={3.6}>
        keeps the token
      </Label>

      {/* step 3: any server verifies on its own */}
      <Box x={API_B[0]} y={665} w={200} h={48} label="same key" labelSize="sm" tone="warning" fill="soft" show={s === 3} />
      {s === 3 && <Travel key="ra" path={[[CLIENT[0] + 60, 360], [API_A[0] - 55, API_A[1]]]} label="Bearer eyJ…" size="xs" tone="info" absorb delay={0.3} duration={1.2} />}
      {s === 3 && <Travel key="rb" path={[[CLIENT[0] + 60, 400], [API_B[0] - 55, API_B[1]]]} label="Bearer eyJ…" size="xs" tone="info" absorb delay={1} duration={1.2} />}
      <Label x={850} y={290} size="sm" tone="success" weight={650} wrap={240} show={s === 3} delay={1.6}>
        signature ok, not expired → user 42
      </Label>
      <Label x={850} y={520} size="sm" tone="success" weight={650} wrap={240} show={s === 3} delay={2.3}>
        same check, no lookup
      </Label>

      {/* step 4: a tampered payload */}
      <Label x={500} y={540} size="md" tone="danger" weight={650} show={tampered} delay={1.6}>
        recomputed signature ≠ aIB8NlpxxhDX… → 401
      </Label>

      {/* step 5: readable by anyone */}
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.4}>
        Anyone holding the token can decode the payload. Put ids and roles in it, never secrets.
      </Label>

      {/* step 6: revocation */}
      <Timeline
        x={60}
        y={250}
        w={880}
        laneH={80}
        labelW={200}
        domain={[0, 15]}
        ticks={[0, 5, 10, 15]}
        tickFormat={(v) => `${v} min`}
        lanes={[
          { id: 'session', label: 'session', segments: [{ start: 0, end: 5, tone: 'success', label: 'valid' }] },
          { id: 'jwt', label: 'JWT', segments: [{ start: 0, end: 5, tone: 'success', label: 'valid' }, { start: 5, end: 15, tone: 'danger', label: 'still valid until exp' }] },
        ]}
        cursor={5}
        show={s === 6}
      />
      <Label x={500} y={480} size="sm" tone="accent" show={s === 6} delay={0.8}>
        logout at minute 5 (illustrative)
      </Label>

      {/* step 7: the usual fix */}
      <Table
        x={60}
        y={190}
        columns={['piece', 'lifetime', 'checked how']}
        colW={[240, 180, 460]}
        rowH={66}
        rows={[
          ['access token', 'minutes', 'signature only, no lookup'],
          ['refresh token', 'days', 'database, can be revoked'],
          ['deny-list', 'until exp', 'optional lookup of revoked ids'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning' }}
        show={s >= 7}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.6}>
        A short life limits how long a stolen or logged-out token works.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Signed, not stored',
  steps: [
    {
      caption: 'First, the familiar way. With a **server-side session**, the browser sends a session id in a cookie, and the server looks it up in a session store on every request to learn who you are.',
      duration: 10500,
    },
    {
      caption: 'A **JWT** (JSON Web Token) carries the facts itself, in three parts joined by dots: a **header** naming the signing method, a **payload** of claims such as user id, role and expiry, and a **signature** made with a secret key.',
      duration: 13000,
    },
    {
      caption: 'At login, the server checks the password, builds the payload and signs it with its secret key. The client keeps the token and sends it with each request.',
      duration: 9500,
    },
    {
      caption: 'Any server holding the key verifies the token alone: it recomputes the signature over header and payload, compares, and checks the expiry. No session store, no lookup, so it suits many interchangeable servers.',
      duration: 12500,
    },
    {
      caption: 'A client edits its payload to say `"role": "admin"`. The server recomputes the signature over the new payload, it no longer matches, and the request is rejected.',
      duration: 11000,
      checkpoint: {
        prompt: 'A user decodes their JWT, changes "role" to "admin", re-encodes it and keeps the old signature. What happens?',
        options: ['They become admin', 'The server rejects it: the signature no longer matches', 'It works until the token expires'],
        answer: 1,
        explanation: 'The signature was computed over the original payload with a key the user does not have. Any change to the payload makes the recomputed signature differ.',
      },
    },
    {
      caption: 'Signed is not secret. The payload is only encoded, so anyone holding the token can read it. Put an id and a role in it, never a password or private data.',
      duration: 9500,
    },
    {
      caption: 'The catch is **revocation**. A session is deleted and stops at once. A JWT is checked by signature alone, so after logout, a ban or a theft it keeps working **until it expires**.',
      duration: 11500,
    },
    {
      caption: 'The usual fix: short-lived access tokens, plus a longer-lived **refresh token** that is checked in the database and can be revoked there. For instant revocation, a deny-list of token ids brings a lookup back.',
      duration: 12500,
    },
    {
      caption: 'The interview answer: a JWT is header.payload.signature. Servers verify it with a key and no lookup, the payload is readable, and the token lives until it expires, so keep it short-lived and pair it with revocable refresh tokens.',
      duration: 12000,
    },
  ],
  Scene,
});

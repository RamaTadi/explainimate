'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   you / your browser info · the app ink · the provider warning · the photo API muted
 *   the one-time code accent · tokens success · your password stays at the provider (danger if it leaked)
 * A sequence diagram: one lane per party, time runs downwards.
 */

const X = { you: 140, app: 380, prov: 620, api: 860 } as const;
type P = keyof typeof X;

interface Msg {
  step: number;
  from: P;
  to: P;
  y: number;
  text: string;
  tone: 'info' | 'accent' | 'success' | 'warning' | 'muted';
  dashed?: boolean;
}

// Time runs down. Each message appears at its step and stays (dimmed) afterwards.
const MSGS: Msg[] = [
  { step: 1, from: 'you', to: 'app', y: 240, text: 'click "Sign in with Provider"', tone: 'info' },
  { step: 1, from: 'app', to: 'you', y: 290, text: 'redirect to provider', tone: 'muted', dashed: true },
  { step: 1, from: 'you', to: 'prov', y: 340, text: 'client_id, scope=photos.read', tone: 'info' },
  { step: 2, from: 'you', to: 'prov', y: 390, text: 'password + "Allow: read photos"', tone: 'info' },
  { step: 3, from: 'prov', to: 'you', y: 440, text: 'redirect back to app', tone: 'muted', dashed: true },
  { step: 3, from: 'you', to: 'app', y: 490, text: '?code=x7Kp', tone: 'accent' },
  { step: 4, from: 'app', to: 'prov', y: 540, text: 'code + app secret', tone: 'accent' },
  { step: 4, from: 'prov', to: 'app', y: 590, text: 'access token', tone: 'success' },
  { step: 5, from: 'app', to: 'api', y: 640, text: 'Bearer <access token>', tone: 'success' },
  { step: 5, from: 'api', to: 'app', y: 690, text: 'your photos', tone: 'muted' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const seq = s <= 5;

  return (
    <>
      <SceneTitle sub="access without sharing your password">OAuth 2.0 and &quot;Sign in with&quot;</SceneTitle>

      <Swimlane x={30} y={150} w={220} h={560} tone="info" title="you (browser)" active={s === 2} show={seq} />
      <Swimlane x={270} y={150} w={220} h={560} tone="ink" title="PrintShop app" active={s === 4} show={seq} />
      <Swimlane x={510} y={150} w={220} h={560} tone="warning" title="provider" sub="login + consent" active={s === 2 || s === 4} show={seq} />
      <Swimlane x={750} y={150} w={220} h={560} tone="muted" title="photo API" active={s === 5} show={seq} />

      {seq &&
        MSGS.filter((m) => m.step <= s).map((m) => {
          const now = m.step === s;
          const tone = now ? m.tone : 'faint';
          const a = X[m.from];
          const b = X[m.to];
          const mid = (a + b) / 2;
          return (
            <g key={`${m.step}-${m.y}`}>
              <Arrow from={[a, m.y]} to={[b, m.y]} tone={tone} dashed={m.dashed} width="hair" />
              <Label x={mid} y={m.y - 20} size="xs" tone={now ? (m.tone === 'muted' ? 'ink' : m.tone) : 'faint'} weight={now ? 650 : 500}>
                {m.text}
              </Label>
              {now && <Travel key={`t${m.y}`} path={[[a, m.y], [b, m.y]]} tone={m.tone} absorb delay={0.4 + MSGS.filter((x) => x.step === m.step).indexOf(m) * 1.6} duration={1.2} w={26} h={26} />}
            </g>
          );
        })}

      {/* step 0: the old way */}
      <Box x={500} y={300} w={640} h={90} label="old way: give the app your password" sub="it can do anything as you, for as long as it likes" labelSize="sm" tone="danger" fill="soft" show={s === 0} />
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.8}>
        OAuth instead: a limited key (scope), that expires and you can revoke.
      </Label>

      {/* notes inside the diagram */}
      <Label x={X.prov} y={732} size="xs" tone="danger" show={s === 2} delay={1.4}>
        the app never sees the password
      </Label>
      <Label x={X.you} y={732} size="xs" tone="accent" show={s === 3} delay={2}>
        one-time, short-lived code
      </Label>
      <Label x={X.app} y={732} size="xs" tone="success" show={s === 4} delay={3}>
        server to server, not via browser
      </Label>

      {/* step 6: OAuth vs OpenID Connect */}
      <Table
        x={60}
        y={180}
        columns={['', 'answers', 'gives the app']}
        colW={[220, 400, 260]}
        rowH={70}
        rows={[
          ['OAuth 2.0', 'may this app use that API?', 'access token'],
          ['OpenID Connect', 'who is this user?', 'ID token (a JWT)'],
        ]}
        highlightRows={{ 0: 'success', 1: 'info' }}
        show={s >= 6}
      />
      <Label x={500} y={450} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.6}>
        OAuth is authorization. OpenID Connect adds authentication on top, and that is what &quot;Sign in with&quot; uses.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A code, then a token',
  steps: [
    {
      caption: 'A photo-printing app wants your photos, which live at another service. The old way was to type your password into the app. Then it could do anything as you, forever.',
      duration: 10000,
    },
    {
      caption: '**OAuth 2.0** has four parties: you in your browser, the app, the **provider** that holds your account, and its photo API. You click "Sign in with Provider", and the app redirects your browser to the provider, asking for a **scope**: read photos.',
      duration: 14000,
    },
    {
      caption: 'At the provider, you log in and approve "read your photos". Your password goes only to the provider. The app never sees it.',
      duration: 9500,
    },
    {
      caption: 'The provider redirects your browser back to the app with a **code**: one-time, short-lived, and useless on its own.',
      duration: 9500,
    },
    {
      caption: 'The app\'s server sends the code plus its own secret straight to the provider and receives an **access token**. This swap happens server to server, so the token never passes through the browser, whose addresses leak into history and logs.',
      duration: 14500,
      checkpoint: {
        prompt: 'Why does the provider send a code through the browser, instead of sending the access token directly?',
        options: ['Codes are shorter to type', 'Browser addresses can leak; a code works once, expires fast and needs the app\'s secret', 'The browser cannot store tokens'],
        answer: 1,
        explanation: 'Anything in a redirect address can end up in history, logs or other sites. A stolen code is useless without the app secret, so the real token travels only server to server.',
      },
    },
    {
      caption: 'The app calls the photo API with `Authorization: Bearer <token>`. The token allows only the approved scope, expires, and you can revoke it at the provider without changing your password.',
      duration: 11500,
    },
    {
      caption: 'OAuth is **authorization**: it says what the app may access, not who you are. **OpenID Connect** adds an **ID token**, a signed JWT with your user id, and that is what "Sign in with" uses to log you in. Interview line: approve at the provider, code via the browser, token server-to-server.',
      duration: 15000,
    },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   URL pieces ink · the piece being explained accent · request in flight warning
 *   server and what it receives info · what stays in the browser success
 */

const CH = 14.4; // width of one mono `sm` character in stage units
const URL_Y = 220;

type Piece = { text: string; name?: string; step?: number };
const PIECES: readonly Piece[] = [
  { text: 'https', name: 'scheme', step: 1 },
  { text: '://' },
  { text: 'shop.example.com', name: 'host', step: 2 },
  { text: ':' },
  { text: '8080', name: 'port', step: 3 },
  { text: '/books', name: 'path', step: 4 },
  { text: '?' },
  { text: 'q=python', name: 'query', step: 5 },
  { text: '#' },
  { text: 'reviews', name: 'fragment', step: 6 },
];
const TOTAL = PIECES.reduce((n, p) => n + p.text.length, 0);
const GAP = 8;
const X0 = 500 - (TOTAL * CH + (PIECES.length - 1) * GAP) / 2;
const LAID = PIECES.reduce<{ p: Piece; cx: number; w: number }[]>((acc, p) => {
  const last = acc[acc.length - 1];
  const start = last ? last.cx + last.w / 2 + GAP : X0;
  const w = p.text.length * CH;
  return [...acc, { p, cx: start + w / 2, w }];
}, []);

const JOBS: [number, string, string][] = [
  [1, 'scheme: which protocol to speak', 'https = HTTP over an encrypted connection; http = unencrypted'],
  [2, 'host: which machine', 'DNS turns the name into an IP address'],
  [3, 'port: which program on that machine', 'left out? https uses 443, http uses 80'],
  [4, 'path: which resource on the server', 'like a file path: /books, /books/42'],
  [5, 'query: extra key=value options', 'several are joined with &: ?q=python&page=2'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const urlDim = s === 7;

  return (
    <>
      <SceneTitle sub="one address, six pieces, six jobs">Anatomy of a URL</SceneTitle>

      {/* the URL itself, piece by piece */}
      {LAID.map(({ p, cx, w }, i) => {
        const sent = s === 6 && (p.step === 2 || p.step === 4 || p.step === 5);
        const isFrag = s === 6 && p.step === 6;
        const on = p.step !== undefined && p.step === s && s <= 5;
        const named = p.name !== undefined;
        return named ? (
          <Box key={i} x={cx} y={URL_Y} w={w + 8} h={52} label={p.text} mono labelSize="sm" fill={on || sent || isFrag ? 'soft' : 'none'} tone={isFrag ? 'success' : sent ? 'info' : on ? 'accent' : urlDim ? 'faint' : 'muted'} glow={on} strokeWidth="hair" />
        ) : (
          <Label key={i} x={cx} y={URL_Y} size="sm" mono tone="faint">
            {p.text}
          </Label>
        );
      })}
      {LAID.filter((l) => l.p.name).map(({ p, cx }) => (
        <Label key={`n-${p.name}`} x={cx} y={URL_Y + 52} size="xs" tone={p.step === s && s <= 5 ? 'accent' : 'faint'} show={s >= 1 && s <= 5 ? (p.step ?? 0) <= s : s >= 6 && s <= 8}>
          {p.name}
        </Label>
      ))}

      {/* step 0: hook */}
      <Label x={500} y={420} size="md" wrap={760} show={s === 0} delay={0.6}>
        not one blob of text: pieces glued together by :// : / ? and #
      </Label>

      {/* steps 1-5: the job of the highlighted piece */}
      {JOBS.map(([k, job, detail]) => (
        <Box key={`job${k}`} x={500} y={400} w={780} h={110} label={job} sub={detail} labelSize="md" tone="accent" fill="soft" show={s === k} delay={0.4} />
      ))}
      {/* step 2: DNS lookup */}
      <Box x={260} y={580} w={260} h={64} label="shop.example.com" mono labelSize="sm" show={s === 2} delay={1} />
      <Box x={740} y={580} w={260} h={64} label="203.0.113.7" mono labelSize="sm" tone="info" fill="soft" show={s === 2} delay={2.6} tag="IP (illustrative)" />
      {s === 2 && <Travel key="dns" path={[[400, 580], [600, 580]]} label="DNS" tone="warning" absorb delay={1.4} duration={1.2} />}
      {/* step 3: default ports */}
      <Box x={330} y={580} w={280} h={64} label="https://…  →  443" mono labelSize="sm" show={s === 3} delay={1.2} />
      <Box x={670} y={580} w={280} h={64} label="http://…  →  80" mono labelSize="sm" show={s === 3} delay={1.5} />

      {/* step 6: what actually travels */}
      <NetNode kind="client" x={120} y={470} size={80} label="browser" show={s === 6} />
      <NetNode kind="server" x={880} y={470} size={80} label="server" tone="info" show={s === 6} />
      <Arrow from={[170, 470]} to={[830, 470]} head="none" tone="faint" width="hair" show={s === 6} />
      {s === 6 && <Travel key="req" path={[[170, 440], [830, 440]]} label="GET /books?q=python" tone="warning" absorb delay={0.8} duration={2} glow />}
      <Box x={680} y={640} w={420} h={96} label="GET /books?q=python" sub="Host: shop.example.com" mono labelSize="sm" tone="info" fill="soft" show={s === 6} delay={2.9} tag="what the server receives" />
      <Box x={200} y={640} w={300} h={96} label="#reviews" sub="kept here: scroll to it" mono labelSize="sm" tone="success" fill="soft" glow glowTone="success" show={s === 6} delay={3.4} tag="never sent" />

      {/* step 7: URI vs URL */}
      <Box x={500} y={510} w={860} h={340} tone="muted" fill="none" show={s === 7} tag="URI: any string that identifies something" />
      <Box x={290} y={510} w={380} h={200} tone="accent" fill="soft" show={s === 7} delay={0.6} label="URL" sub="also says where + how to fetch" />
      <Label x={290} y={640} size="xs" mono tone="accent" show={s === 7} delay={0.8}>
        https://shop.example.com/books
      </Label>
      <Box x={710} y={510} w={360} h={200} tone="muted" fill="surface" show={s === 7} delay={1.6} label="name only" sub="identifies, does not locate" />
      <Label x={710} y={640} size="xs" mono tone="muted" show={s === 7} delay={1.8}>
        urn:isbn:9780134685991
      </Label>

      {/* step 8: summary */}
      <Label x={500} y={470} size="md" wrap={820} show={s === 8} delay={0.3}>
        scheme picks the protocol · host and port pick the machine and program · path and query pick the resource · the fragment stays in the browser
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Take a URL apart',
  steps: [
    { caption: 'A **URL** (uniform resource locator) is a web address. It looks like one long string, but it is a few pieces glued together by `://`, `:`, `/`, `?` and `#`, and each piece has one job.', duration: 10000 },
    { caption: 'First the **scheme**, `https`. It tells the browser which protocol to speak: here HTTP over an encrypted connection. `http` would mean the same protocol without encryption.', duration: 10000 },
    { caption: 'Next the **host**, `shop.example.com`: the name of the machine. Computers connect by IP address, so the browser first asks DNS (the internet\'s name lookup) to turn the name into one.', duration: 11000 },
    { caption: 'After the colon, the **port**, `8080`: which program on that machine to connect to. Usually it is left out, and the scheme\'s default is used: 443 for https, 80 for http.', duration: 10500 },
    { caption: 'Then the **path**, `/books`: which resource on that server you want, written like a file path.', duration: 8000 },
    { caption: 'After `?` comes the **query string**: extra options as `key=value` pairs, several joined with `&`. Here it says "search for python".', duration: 9500 },
    {
      caption: 'The browser connects to the host and port, then sends `GET /books?q=python` with a `Host` header. The **fragment** `#reviews` never leaves the browser: it only scrolls the page to the part named reviews.',
      duration: 14000,
      checkpoint: {
        prompt: 'The browser now sends the request. Which piece of the URL is never sent to the server?',
        options: ['The query string ?q=python', 'The fragment #reviews', 'The host shop.example.com'],
        answer: 1,
        explanation: 'Path and query go in the request line and the host goes in the Host header. The fragment is used only inside the browser to jump to a spot on the page.',
      },
    },
    { caption: '**URI vs URL.** A URI (uniform resource identifier) is any string that identifies something. A URL is a URI that also says where it is and how to fetch it. `urn:isbn:…` names a book but does not locate it.', duration: 13000 },
    { caption: 'Interview answer: a URL is scheme, host, port, path, query and fragment. Scheme picks the protocol, host and port the machine and program, path and query the resource. Every URL is a URI; not every URI is a URL.', duration: 12000 },
  ],
  Scene,
});

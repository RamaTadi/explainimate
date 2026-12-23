'use client';
import { Box, Label, NetNode, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Segment, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser accent · DNS resolver info · web server success
 *   messages in flight warning · encrypted traffic (after TLS) success
 * The IP address and the timeline lengths are illustrative (one block = about one round trip).
 */

type P = readonly [number, number];
const BROWSER: P = [150, 300];
const DNS: P = [500, 230];
const SERVER: P = [850, 300];

const PHASES: { label: string; start: number; end: number; tone: Tone }[] = [
  { label: 'parse', start: 0, end: 0.8, tone: 'accent' },
  { label: 'DNS', start: 0.8, end: 1.8, tone: 'info' },
  { label: 'TCP', start: 1.8, end: 2.8, tone: 'warning' },
  { label: 'TLS', start: 2.8, end: 3.8, tone: 'warning' },
  { label: 'HTTP', start: 3.8, end: 4.8, tone: 'success' },
  { label: 'render', start: 4.8, end: 6.4, tone: 'accent' },
];
// how far the timeline is revealed at each step
const UNTIL: Record<number, number> = { 0: 0.8, 1: 1.8, 2: 2.8, 3: 3.8, 4: 4.3, 5: 4.8, 6: 6.4, 7: 6.4 };

const out = (y: number): P[] => [[BROWSER[0] + 60, y], [SERVER[0] - 60, y]];
const back = (y: number): P[] => [[SERVER[0] - 60, y], [BROWSER[0] + 60, y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 7;
  const segments: Segment[] = PHASES.map((p) => ({ start: p.start, end: p.end, tone: p.tone, label: p.label }));

  return (
    <>
      <SceneTitle sub="six hand-offs between Enter and a painted page">https://example.com/news</SceneTitle>

      <NetNode kind="client" x={BROWSER[0]} y={BROWSER[1]} label="browser" tone="accent" glow={s === 0 || s === 6} show={scene} />
      <NetNode kind="server" x={DNS[0]} y={DNS[1]} label="DNS resolver" tone="info" glow={s === 1} show={scene && s >= 1} />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} label="example.com" sub={s >= 1 ? '203.0.113.7' : undefined} tone="success" glow={s === 5} show={scene} />

      {/* 0: parse */}
      <Box x={500} y={462} w={760} h={64} label="https  ·  example.com  ·  /news" sub="scheme (encrypted, port 443) · host · path" labelSize="sm" mono tone="accent" fill="soft" show={s === 0} delay={0.4} />

      {/* 1: DNS */}
      {s === 1 && <Travel key="q" path={[[BROWSER[0] + 60, BROWSER[1] - 30], [DNS[0] - 60, DNS[1]]]} label="example.com?" size="xs" tone="warning" absorb duration={1} delay={0.3} />}
      {s === 1 && <Travel key="a" path={[[DNS[0] + 0, DNS[1] + 60], [BROWSER[0] + 60, BROWSER[1] + 10]]} label="203.0.113.7" size="xs" tone="info" absorb duration={1} delay={1.6} />}

      {/* 2: TCP */}
      {s === 2 && <Travel key="syn" path={out(330)} label="SYN" size="xs" tone="warning" absorb duration={1} delay={0.2} />}
      {s === 2 && <Travel key="synack" path={back(360)} label="SYN-ACK" size="xs" tone="warning" absorb duration={1} delay={1.3} />}
      {s === 2 && <Travel key="ack" path={out(390)} label="ACK" size="xs" tone="warning" absorb duration={1} delay={2.4} />}

      {/* 3: TLS */}
      {s === 3 && <Travel key="ch" path={out(330)} label="hello + key share" size="xs" tone="warning" absorb duration={1.1} delay={0.2} />}
      {s === 3 && <Travel key="sh" path={back(370)} label="certificate + key share" size="xs" tone="warning" absorb duration={1.1} delay={1.4} />}
      <Label x={500} y={462} size="sm" tone="success" wrap={700} show={s === 3} delay={2.6}>
        certificate checked: trusted, names example.com. Keys agreed.
      </Label>

      {/* 4-5: HTTP */}
      {s === 4 && <Travel key="get" path={out(340)} label="GET /news" size="xs" tone="success" absorb duration={1.1} delay={0.3} />}
      <Label x={500} y={462} size="xs" tone="faint" wrap={700} show={s === 4} delay={1.4}>
        headers: Host, cookies · encrypted inside TLS
      </Label>
      {s === 5 && <Travel key="resp" path={back(340)} label="200 OK + HTML" size="xs" tone="success" absorb duration={1.1} delay={0.3} />}
      <Label x={500} y={462} size="xs" tone="faint" wrap={700} show={s === 5} delay={1.4}>
        may pass a load balancer first · Cache-Control says how long to reuse it
      </Label>

      {/* 6: render */}
      <Box x={500} y={462} w={760} h={64} label="HTML → DOM tree → fetch CSS, JS, images → layout → paint" labelSize="sm" tone="accent" fill="soft" show={s === 6} delay={0.3} />

      {/* the timeline */}
      <Timeline lanes={[{ id: 'load', label: 'page load', segments }]} x={60} y={530} w={880} laneH={80} labelW={150} domain={[0, 6.4]} until={UNTIL[s] ?? 6.4} show={scene} />
      <Label x={500} y={640} size="xs" tone="faint" show={scene}>
        each network block is about one round trip (illustrative)
      </Label>
      <Label x={500} y={690} size="sm" tone="ink" wrap={860} show={s === 7} delay={0.4}>
        Four network steps before the first byte of HTML: why caching, connection reuse and nearby servers matter.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Parse the URL and check the cache; DNS turns the name into an IP; TCP connects; TLS checks the certificate and sets up encryption; HTTP fetches the HTML; the browser fetches resources, lays out and paints.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From Enter to pixels',
  steps: [
    { caption: 'You type `https://example.com/news` and press Enter. The browser splits the URL: **scheme** `https` (encrypted, port 443), **host** `example.com`, **path** `/news`. If it holds a fresh cached copy, it can stop right here.', duration: 12500 },
    { caption: '**DNS**: computers connect to IP addresses, not names. After checking its own caches, the browser asks a **DNS resolver**, which finds and returns the address, here `203.0.113.7`.', duration: 11500 },
    { caption: '**TCP**: the browser opens a connection to that address on port 443 with the three-way handshake, SYN, SYN-ACK, ACK. Now there is a reliable, ordered byte stream.', duration: 11500 },
    {
      caption: '**TLS**: inside the connection, the two sides swap hellos and key shares. The server sends its **certificate**; the browser checks it is trusted and really names example.com. Both derive the same secret keys.',
      duration: 13500,
      checkpoint: {
        prompt: 'The TCP connection is open. Can the browser send GET /news yet, on an https URL?',
        options: ['Yes, TCP is all it needs', 'Not yet: first a TLS handshake verifies the server and sets up encryption', 'No, DNS must run again'],
        answer: 1,
        explanation: 'https means HTTP inside TLS. The TLS handshake authenticates the server with its certificate and agrees keys; only then is the request sent, encrypted.',
      },
    },
    { caption: '**HTTP**: the browser sends `GET /news` with headers like `Host` and its cookies, all encrypted. The request may pass a load balancer or proxy on its way to the application server.', duration: 11000 },
    { caption: 'The response comes back: status `200 OK`, headers such as `Cache-Control` (how long the copy may be reused), and the HTML body.', duration: 10000 },
    { caption: '**Render**: the browser parses the HTML into the **DOM**, a tree of the page\'s elements, finds the CSS, scripts and images it names, fetches those too, works out the layout and paints pixels.', duration: 12500 },
    { caption: 'Look at the timeline: four network steps, each about a **round trip**, before the first byte of HTML. That is why caching, reusing connections and servers close to users make pages faster.', duration: 11000 },
    { caption: 'The interview answer: parse the URL and check the cache; DNS turns the name into an IP; TCP connects; TLS verifies the certificate and sets up encryption; HTTP fetches the HTML; the browser fetches resources, lays out and paints.', duration: 12000 },
  ],
  Scene,
});

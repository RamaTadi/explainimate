'use client';
import { Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client info · server ink (glows while working) · DNS directory muted · database ink
 *   request in flight warning · response in flight success · the current numbered step accent
 * The IP address is from a documentation range (illustrative).
 */

const CLIENT: [number, number] = [180, 380];
const SERVER: [number, number] = [820, 380];
const DNS: [number, number] = [500, 215];
const DB: [number, number] = [820, 560];

const STEPS = ['type address', 'find server', 'send request', 'server works', 'response back', 'draw page'];
// which numbered step is lit at each scene step
const ACTIVE: Record<number, number> = { 0: -1, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: -1 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const many = s === 7;
  const flow = s <= 6;
  const lit = ACTIVE[s] ?? -1;

  return (
    <>
      <SceneTitle sub="the client asks, the server answers">Client and server</SceneTitle>

      {/* the two actors */}
      <NetNode kind="client" x={CLIENT[0]} y={many ? 230 : CLIENT[1]} size={many ? 90 : 110} label={many ? 'browser A' : 'client (browser)'} tone="info" glow={s === 5 || s === 6} />
      <NetNode kind="client" x={180} y={410} size={90} label="browser B" tone="info" show={many} delay={0.2} />
      <NetNode kind="client" x={180} y={590} size={90} label="browser C" tone="info" show={many} delay={0.4} />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} label="server" sub={s === 2 ? '203.0.113.7' : undefined} tone="ink" glow={s === 4 || many} show={s >= 0} />

      {/* step 1: the address the user types */}
      <Box x={CLIENT[0]} y={225} w={260} h={54} label="shop.example" mono labelSize="sm" tone="info" fill="soft" tag="address bar" show={s >= 1 && flow} />

      {/* step 2: ask DNS for the server's address */}
      <NetNode kind="cloud" x={DNS[0]} y={DNS[1]} size={90} label="DNS (phone book)" tone="muted" show={s === 2} />
      {s === 2 && <Travel key="dns-q" path={[[CLIENT[0] + 60, 330], [DNS[0] - 50, DNS[1] + 20]]} label="where is shop.example?" size="xs" tone="warning" absorb delay={0.6} duration={1.4} />}
      {s === 2 && <Travel key="dns-a" path={[[DNS[0] - 50, DNS[1] + 40], [CLIENT[0] + 70, 345]]} label="203.0.113.7" size="xs" tone="success" delay={2.4} duration={1.4} />}

      {/* step 3: the request */}
      {s === 3 && <Travel key="req" path={[[CLIENT[0] + 60, CLIENT[1]], [SERVER[0] - 60, SERVER[1]]]} label="GET /home" tone="warning" glow delay={0.5} duration={1.8} />}

      {/* step 4: the server reads its database */}
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={80} label="database" tone="ink" show={s === 4} />
      {s === 4 && <Travel key="dbq" path={[[SERVER[0] - 20, SERVER[1] + 55], [DB[0] - 20, DB[1] - 40]]} label="products?" size="xs" tone="warning" absorb delay={0.6} duration={1} />}
      {s === 4 && <Travel key="dba" path={[[DB[0] + 20, DB[1] - 40], [SERVER[0] + 20, SERVER[1] + 55]]} label="rows" size="xs" tone="success" absorb delay={1.9} duration={1} />}
      <Label x={SERVER[0] - 140} y={SERVER[1] - 105} size="xs" tone="muted" show={s === 4} delay={2.9}>
        builds the page
      </Label>

      {/* step 5: the response */}
      {s === 5 && <Travel key="res" path={[[SERVER[0] - 60, SERVER[1]], [CLIENT[0] + 60, CLIENT[1]]]} label="200 OK + page" tone="success" glow delay={0.5} duration={1.8} />}

      {/* step 6: the page needs more files, each one more request */}
      {s === 6 &&
        ['logo.png', 'style.css'].map((f, i) => (
          <Travel key={`more-${f}`} path={[[CLIENT[0] + 60, CLIENT[1] - 20 + i * 40], [SERVER[0] - 60, SERVER[1] - 20 + i * 40]]} label={`GET ${f}`} size="xs" tone="warning" absorb delay={1.2 + i * 0.7} duration={1.5} />
        ))}
      {s === 6 &&
        ['logo.png', 'style.css'].map((f, i) => (
          <Travel key={`back-${f}`} path={[[SERVER[0] - 60, SERVER[1] + 60 + i * 40], [CLIENT[0] + 60, CLIENT[1] + 60 + i * 40]]} label={f} size="xs" tone="success" absorb delay={3.2 + i * 0.7} duration={1.5} />
        ))}

      <Box x={480} y={225} w={200} h={64} label="home page" sub="drawn on screen" labelSize="sm" tone="info" fill="soft" show={s === 6} delay={0.4} />

      {/* step 7: one server, many clients */}
      {many &&
        [230, 410, 590].map((y, i) => (
          <Travel key={`m-${i}`} path={[[240, y], [SERVER[0] - 60, SERVER[1] - 30 + i * 30]]} label="request" size="xs" tone="warning" absorb delay={0.6 + i * 0.4} duration={1.5} />
        ))}
      {many &&
        [230, 410, 590].map((y, i) => (
          <Travel key={`mr-${i}`} path={[[SERVER[0] - 60, SERVER[1] - 30 + i * 30], [240, y]]} label="response" size="xs" tone="success" absorb delay={2.8 + i * 0.4} duration={1.5} />
        ))}
      <Label x={500} y={680} size="sm" tone="muted" show={many} delay={4.2}>
        clients never talk to each other
      </Label>

      <Label x={500} y={620} size="md" wrap={820} show={s === 8} delay={0.3}>
        The client asks, the server answers: one request, one response, many clients.
      </Label>

      {/* the numbered journey */}
      {STEPS.map((t, i) => (
        <Box
          key={t}
          x={105 + i * 158}
          y={685}
          w={146}
          h={62}
          label={String(i + 1)}
          sub={t}
          labelSize="sm"
          tone={i === lit ? 'accent' : 'muted'}
          fill={i === lit ? 'soft' : 'surface'}
          glow={i === lit}
          show={s >= 1 && flow}
          delay={s === 1 ? i * 0.08 : 0}
        />
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Request and response',
  steps: [
    { caption: 'Two programs. The **client** is the one that asks: here, your web browser. The **server** is a program on another computer that waits for requests and answers them.', duration: 10000 },
    { caption: 'You type `shop.example` and press Enter. The browser now has a name, but to reach the server it needs the server\'s numeric address on the network.', duration: 9000 },
    { caption: 'The browser asks **DNS** (the domain name system), the internet\'s phone book, which turns the name into an **IP address**, the server\'s location on the network.', duration: 11000 },
    {
      caption: 'The browser sends a **request** to that address: `GET /home`, meaning "give me the home page". It travels in **HTTP**, the format browsers and servers share.',
      duration: 10000,
      checkpoint: {
        prompt: 'The browser now knows where the server is. Who sends the first message?',
        options: ['The server announces its page', 'The client sends a request', 'Both send at the same moment'],
        answer: 1,
        explanation: 'In the client-server model the client always starts the exchange. The server only ever answers.',
      },
    },
    { caption: 'The server runs its code. Here it reads the products from its **database**, where the shared data lives, and builds the page.', duration: 10000 },
    { caption: 'The server sends back one **response**: a status, `200 OK` meaning success, plus the page. That request and response pair is one complete exchange.', duration: 10000 },
    { caption: 'The browser draws the page. It needs a logo and a style file too, so it repeats the same pattern: each file is one more request and one more response.', duration: 11000 },
    { caption: 'Many browsers use the same server at once. Each talks only to the server, never to each other, so the server holds the shared data and the rules.', duration: 11000 },
    { caption: 'The interview answer: a client sends a request and a server, which waits for requests, sends back a response. The client always starts, one server serves many clients, and opening a site is DNS, request, server work, response, render.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Box, Label, NetNode, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser and server ink · the connection pipe muted · style.css warning
 *   app.js info · logo.png success · lost packet / waiting danger · the version being shown accent
 */

const CL: [number, number] = [110, 290];
const SV: [number, number] = [890, 290];
const L = CL[0] + 50;
const R = SV[0] - 50;
const FILES = { css: 'warning', js: 'info', png: 'success' } as const;
type F = keyof typeof FILES;
const NAME: Record<F, string> = { css: 'style.css', js: 'app.js', png: 'logo.png' };

// illustrative time units: css is slow to generate, js and png are quick
const TL: Record<string, Lane[]> = {
  h1: [
    { id: 'css', label: 'style.css', segments: [{ start: 0, end: 6, tone: 'warning', label: 'slow' }] },
    { id: 'js', label: 'app.js', segments: [{ start: 0, end: 6, ghost: true, tone: 'danger', label: 'waiting' }, { start: 6, end: 7.5, tone: 'info' }] },
    { id: 'png', label: 'logo.png', segments: [{ start: 0, end: 7.5, ghost: true, tone: 'danger', label: 'waiting' }, { start: 7.5, end: 9, tone: 'success' }] },
  ],
  h2: [
    { id: 'css', label: 'style.css', segments: [{ start: 0, end: 6, tone: 'warning', label: 'slow' }] },
    { id: 'js', label: 'app.js', segments: [{ start: 0, end: 2, tone: 'info' }] },
    { id: 'png', label: 'logo.png', segments: [{ start: 0, end: 2.5, tone: 'success' }] },
  ],
  h2loss: [
    { id: 'css', label: 'style.css', segments: [{ start: 0, end: 1, tone: 'warning' }, { start: 1, end: 4, ghost: true, tone: 'danger', label: 'stalled' }, { start: 4, end: 6, tone: 'warning' }] },
    { id: 'js', label: 'app.js', segments: [{ start: 0, end: 1, tone: 'info' }, { start: 1, end: 4, ghost: true, tone: 'danger', label: 'stalled' }, { start: 4, end: 5, tone: 'info' }] },
    { id: 'png', label: 'logo.png', segments: [{ start: 0, end: 1, tone: 'success' }, { start: 1, end: 4, ghost: true, tone: 'danger', label: 'stalled' }, { start: 4, end: 5.5, tone: 'success' }] },
  ],
  h3loss: [
    { id: 'css', label: 'style.css', segments: [{ start: 0, end: 1, tone: 'warning' }, { start: 1, end: 4, ghost: true, tone: 'danger', label: 'resend' }, { start: 4, end: 6, tone: 'warning' }] },
    { id: 'js', label: 'app.js', segments: [{ start: 0, end: 2, tone: 'info' }] },
    { id: 'png', label: 'logo.png', segments: [{ start: 0, end: 2.5, tone: 'success' }] },
  ],
};

const frame = (f: F, k: string, delay: number, back = true, y = SV[1]) => (
  <Travel key={k} path={back ? [[R, y], [L, y]] : [[L, y], [R, y]]} label={NAME[f]} size="xs" tone={FILES[f]} absorb delay={delay} duration={1.4} />
);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s >= 1 && s <= 5;
  const tl = c.pick<string | null>({ 0: null, 2: 'h1', 3: 'h2', 4: 'h2loss', 5: 'h3loss', 6: null });
  const version = c.pick<string>({ 0: '', 1: 'HTTP/1.1', 3: 'HTTP/2', 5: 'HTTP/3' });
  const pipe = c.pick<string>({ 0: '', 1: 'one TCP connection, kept alive', 3: 'one TCP connection, many streams', 5: 'QUIC over UDP: streams handled separately' });

  return (
    <>
      <SceneTitle sub="same requests, different ways to share a connection">HTTP/1.1 vs HTTP/2 vs HTTP/3</SceneTitle>

      {/* step 0: the test page */}
      {(['css', 'js', 'png'] as F[]).map((f, i) => (
        <Box key={f} x={250 + i * 250} y={380} w={210} h={80} label={NAME[f]} mono labelSize="sm" tone={FILES[f]} fill="soft" show={s === 0} delay={0.3 + i * 0.3} />
      ))}
      <Label x={500} y={500} size="sm" tone="muted" show={s === 0} delay={1.4}>
        one page needs three files from one server; style.css is slow to make
      </Label>

      {/* the browser, the server and the connection between them */}
      <NetNode kind="client" x={CL[0]} y={CL[1]} size={84} label="browser" show={net} />
      <NetNode kind="server" x={SV[0]} y={SV[1]} size={84} label="server" show={net} />
      <Box x={500} y={CL[1]} w={R - L} h={70} tone={s === 5 ? 'accent' : 'muted'} fill="none" dashed={s === 5} show={net} />
      <Label x={500} y={CL[1] - 62} size="sm" tone="accent" show={net} delay={0.1}>
        {`${version}: ${pipe}`}
      </Label>

      {/* step 1: 1.1, one at a time */}
      {s === 1 && (
        <>
          {frame('css', 'q1', 0.2, false, 275)}
          {frame('css', 'r1', 1.7, true, 305)}
          {frame('js', 'q2', 3.2, false, 275)}
          {frame('js', 'r2', 4.7, true, 305)}
          {frame('png', 'q3', 6.2, false, 275)}
          {frame('png', 'r3', 7.7, true, 305)}
        </>
      )}
      <Label x={500} y={420} size="sm" tone="muted" show={s === 1} delay={0.5}>
        request, wait for the whole response, then the next
      </Label>

      {/* step 3: HTTP/2 interleaved frames */}
      {s === 3 && (['js', 'png', 'css', 'js', 'png', 'css', 'js'] as F[]).map((f, i) => frame(f, `m${i}`, 0.3 + i * 0.45))}

      {/* step 4: HTTP/2, one lost packet */}
      {s === 4 && <Travel key="lost2" path={[[R, SV[1]], [L, SV[1]]]} until={0.5} label="lost" size="xs" tone="danger" delay={0.3} duration={1.4} />}
      {/* step 5: HTTP/3, the loss only hits css */}
      {s === 5 && <Travel key="lost3" path={[[R, SV[1] - 18], [L, SV[1] - 18]]} until={0.5} label="lost: style.css" size="xs" tone="danger" delay={0.3} duration={1.4} />}
      {s === 5 && frame('js', 'h3j', 0.6, true, SV[1] + 18)}
      {s === 5 && frame('png', 'h3p', 1.1, true, SV[1] + 18)}

      {/* the timeline of when each file finishes */}
      <Label x={940} y={440} size="xs" tone="faint" anchor="end" show={tl !== null}>
        time (illustrative)
      </Label>
      <Timeline lanes={TL[tl ?? 'h1'] ?? []} x={60} y={460} w={880} laneH={70} domain={[0, 10]} labelW={170} show={tl !== null} delay={0.8} />
      <Label x={500} y={700} size="sm" tone="danger" show={s === 2} delay={2}>
        a slow response blocks everything behind it
      </Label>
      <Label x={500} y={700} size="sm" tone="danger" show={s === 4} delay={2}>
        TCP holds back all bytes after the gap: every stream waits
      </Label>
      <Label x={500} y={700} size="sm" tone="success" show={s === 5} delay={2}>
        only style.css waits for its resend
      </Label>

      {/* step 6: comparison */}
      <Table
        x={60}
        y={180}
        columns={['', 'HTTP/1.1', 'HTTP/2', 'HTTP/3']}
        colW={[250, 210, 210, 210]}
        rowH={70}
        rows={[
          ['runs on', 'TCP', 'TCP', 'QUIC (UDP)'],
          ['at once per connection', '1 request', 'many streams', 'many streams'],
          ['a lost packet blocks', 'its connection', 'all streams', 'its stream only'],
          ['big win', 'keep-alive', 'multiplexing', 'no shared stall'],
        ]}
        highlightCols={{ 3: 'accent' }}
        show={s === 6}
        stagger={0.1}
      />
    </>
  );
}

export default defineChapter({
  title: 'Three files, three versions',
  steps: [
    { caption: 'The test: a page needs `style.css`, `app.js` and `logo.png` from one server, and the CSS is slow to generate. All three HTTP versions use the same methods, headers and status codes; they differ in how requests share a connection.', duration: 12500 },
    { caption: '**HTTP/1.1** keeps the TCP connection open between requests, called **keep-alive**, so it skips a new setup each time. But it sends one request, waits for the whole response, and only then sends the next.', duration: 14000 },
    { caption: 'So while the slow CSS is being made, `app.js` and `logo.png` just wait. Browsers work around this by opening several connections in parallel, which costs extra setup and memory.', duration: 11500 },
    {
      caption: '**HTTP/2** cuts each message into small **frames** tagged with a **stream** number and interleaves many streams on one TCP connection: **multiplexing**. The quick files finish while the CSS is still being made.',
      duration: 13500,
      checkpoint: {
        prompt: 'With HTTP/2, all three requests share one connection. Do app.js and logo.png still wait for the slow CSS?',
        options: ['Yes, requests still go one at a time', 'No, their frames are interleaved and they finish first', 'Only logo.png waits'],
        answer: 1,
        explanation: 'Each response travels as frames on its own stream, mixed on the one connection, so a slow stream does not hold the others back.',
      },
    },
    { caption: 'The catch: everything rides one TCP connection, and TCP hands bytes over strictly in order. Lose one packet and TCP holds back everything after it until the resend arrives, so **every** stream stalls.', duration: 13000 },
    { caption: '**HTTP/3** runs the same streams on **QUIC**, a transport built on UDP that recovers lost data per stream. Only the stream that lost a packet waits. QUIC also sets up the connection and encryption together, saving round trips.', duration: 14000 },
    { caption: 'Side by side: 1.1 reuses connections, 2 multiplexes streams over one TCP connection, 3 moves those streams onto QUIC so one loss does not stall them all.', duration: 10000 },
    { caption: 'Interview answer: HTTP/1.1 added keep-alive but serves one request at a time per connection. HTTP/2 multiplexes many streams on one TCP connection. HTTP/3 runs them on QUIC over UDP, so a lost packet blocks only its own stream.', duration: 12500 },
  ],
  Scene,
});

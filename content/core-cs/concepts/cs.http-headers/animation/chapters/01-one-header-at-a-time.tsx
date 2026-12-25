'use client';
import { Box, Brace, Cells, CodeBlock, Label, SceneTitle, Table, Travel, codeLineY, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   message text ink · the header being explained accent · server and its choices info
 *   data in flight warning · accepted / parsed success · rejected danger
 */

const REQ = 'POST /api/orders HTTP/1.1\nHost: shop.example.com\nAuthorization: Bearer abc123\nContent-Type: application/json\nAccept: application/json\nContent-Length: 12\n\n{"book": 42}';
const RES = 'HTTP/1.1 201 Created\nContent-Type: application/json\nContent-Length: 9\n\n{"id": 7}';
const CX = 30;
const CY = 150;
const LH = 44;
const CW = 520;
const PX = 775; // centre of the effect panel
const ly = (n: number) => codeLineY(CY, n, LH);
const BODY = '{"book": 42}'.split('');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const req = s <= 6;
  const hl = c.pick<number[]>({ 0: [2, 3, 4, 5, 6], 1: [2], 2: [3], 3: [3], 4: [4, 8], 5: [5], 6: [6, 8], 7: [], 8: [] });
  const from = (n: number): [number, number] => [CX + CW + 6, ly(n)];

  return (
    <>
      <SceneTitle sub="Name: value lines that say how to handle the message">HTTP headers that matter</SceneTitle>

      <CodeBlock x={CX} y={CY} w={CW} lineH={LH} lang="text" code={REQ} highlight={hl} highlightTone={s === 3 ? 'danger' : 'accent'} focus={s >= 1} show={req} title="request" />
      <CodeBlock x={CX} y={CY} w={CW} lineH={LH} lang="text" code={RES} highlight={s === 7 ? [2, 5] : []} focus={s === 7} show={s === 7} title="response" />

      {/* step 0: the parts of a message */}
      <Label x={PX} y={ly(1) + 44} size="sm" tone="muted" show={s === 0} delay={0.3}>
        request line: what to do
      </Label>
      <Label x={PX} y={(ly(2) + ly(6)) / 2} size="md" tone="accent" show={s === 0} delay={0.9}>
        headers: how to handle it
      </Label>
      <Label x={PX} y={ly(8)} size="sm" tone="muted" show={s === 0} delay={1.5}>
        body: the data itself
      </Label>

      {/* step 1: Host picks the site */}
      <Box x={PX} y={430} w={360} h={300} tone="info" fill="none" tag="one server, one IP address" show={s === 1} />
      <Box x={PX} y={360} w={300} h={70} label="shop.example.com" mono labelSize="sm" tone={s === 1 ? 'success' : 'info'} fill="soft" glow glowTone="success" show={s === 1} delay={0.2} />
      <Box x={PX} y={490} w={300} h={70} label="blog.example.com" mono labelSize="sm" tone="faint" show={s === 1} delay={0.3} />
      {s === 1 && <Travel key="host" path={[from(2), [PX - 160, ly(2)], [PX - 160, 360]]} label="Host" tone="warning" absorb delay={0.8} duration={1.6} />}

      {/* steps 2-3: Authorization */}
      <Box x={PX} y={400} w={300} h={80} label="check the token" tone="info" fill="soft" show={s === 2 || s === 3} />
      {s === 2 && <Travel key="tok" path={[from(3), [PX - 160, ly(3)], [PX - 160, 400]]} label="abc123" tone="warning" absorb delay={0.6} duration={1.5} />}
      <Box x={PX} y={540} w={300} h={70} label="caller: ada" sub="may create orders" tone="success" fill="soft" show={s === 2} delay={2.3} />
      {s === 3 && <Travel key="notok" path={[from(1), [PX - 160, ly(1)], [PX - 160, 400]]} label="no token" tone="warning" absorb delay={0.4} duration={1.3} />}
      <Label x={PX} y={290} size="sm" tone="danger" show={s === 3} delay={0.2}>
        no Authorization header
      </Label>
      <Box x={PX} y={540} w={330} h={70} label="401 Unauthorized" mono labelSize="sm" tone="danger" fill="soft" glow glowTone="danger" show={s === 3} delay={1.4} />

      {/* step 4: Content-Type: how to read the body */}
      {s === 4 && <Travel key="ct" path={[from(8), [PX - 80, ly(8)], [PX - 80, 300]]} label={'{"book": 42}'} tone="warning" absorb delay={0.5} duration={1.6} />}
      <Box x={PX} y={300} w={300} h={70} label="parse as JSON" tone="info" fill="soft" show={s === 4} delay={0.2} />
      <Table x={PX - 130} y={400} columns={['field', 'value']} rows={[['book', 42]]} colW={[130, 130]} rowH={52} highlightRows={{ 0: 'success' }} show={s === 4} delay={2.2} />
      <Label x={PX} y={580} size="xs" tone="danger" wrap={340} show={s === 4} delay={2.8}>
        wrong or missing: 415 Unsupported Media Type
      </Label>

      {/* step 5: Accept: what the client wants back */}
      <Box x={PX - 105} y={420} w={190} h={70} label="JSON" tone="success" fill="soft" glow glowTone="success" show={s === 5} delay={1.6} />
      <Box x={PX + 105} y={420} w={190} h={70} label="HTML page" tone="faint" show={s === 5} delay={0.3} />
      <Label x={PX} y={330} size="sm" tone="info" show={s === 5} delay={0.2}>
        server can answer in…
      </Label>
      {s === 5 && <Travel key="acc" path={[from(5), [PX - 105, ly(5)], [PX - 105, 380]]} label="Accept" tone="warning" absorb delay={0.6} duration={1.2} />}

      {/* step 6: Content-Length: where the body ends */}
      <Cells x={585} y={420} cell={30} gap={2} indices={false} values={BODY} highlight={Object.fromEntries(BODY.map((_, i) => [i, 'accent' as const]))} show={s === 6} stagger={0.08} label="body bytes" />
      <Brace x1={585} x2={585 + 12 * 32 - 2} y={450} label="12 bytes" tone="accent" show={s === 6} delay={1.2} />
      <Box x={PX} y={600} w={360} h={64} label="GET /api/orders/7 …" mono labelSize="sm" tone="faint" dashed show={s === 6} delay={2} tag="next message, same connection" />

      {/* step 7: response headers */}
      {s === 7 && <Travel key="res" path={[[PX - 150, 260], [CX + CW + 6, 260]]} label="201 + body" tone="warning" absorb delay={0.3} duration={1.2} />}
      <Box x={PX} y={360} w={340} h={84} label="client parses JSON" sub='{"id": 7}' tone="success" fill="soft" show={s === 7} delay={1.5} />
      <Box x={PX} y={500} w={340} h={84} label="text/html instead?" sub="a browser would draw it as a page" tone="faint" show={s === 7} delay={2.4} />

      {/* step 8: summary */}
      <Table
        x={90}
        y={170}
        columns={['header', 'its job']}
        colW={[300, 520]}
        rowH={70}
        rows={[
          ['Host', 'which site on the server'],
          ['Authorization', 'who is calling'],
          ['Content-Type', 'how to read the body'],
          ['Accept', 'which format to send back'],
          ['Content-Length', 'where the body ends'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 8}
        stagger={0.12}
      />
    </>
  );
}

export default defineChapter({
  title: 'One header at a time',
  steps: [
    { caption: 'An HTTP request: a request line saying what to do, then **headers**, `Name: value` lines that say how to handle the message, then a blank line and the **body**, the data itself.', duration: 11000 },
    { caption: '`Host` names the site. One server at one IP address often runs many sites, so this header is how it knows you mean `shop.example.com` and not the blog next door.', duration: 11000 },
    { caption: '`Authorization` says who is calling. It carries credentials, here a token: a random string the server issued at login. The server checks it and knows the caller is Ada.', duration: 11000 },
    {
      caption: 'Send the same request without `Authorization`. The server cannot tell who is asking, so it refuses with **401 Unauthorized** before touching any data.',
      duration: 10000,
      checkpoint: {
        prompt: 'The Authorization header is missing. What does the server answer?',
        options: ['201 Created, as before', '401 Unauthorized', '404 Not Found'],
        answer: 1,
        explanation: 'Without credentials the server cannot identify the caller, so it rejects the request with 401 and asks it to authenticate.',
      },
    },
    { caption: 'The body is just bytes. `Content-Type: application/json` tells the server to parse them as JSON, so `{"book": 42}` becomes a field `book` with value 42. Wrong type, and the server cannot read it.', duration: 12000 },
    { caption: '`Accept` is the client\'s wish for the reply: "send me JSON". A server that can produce either JSON or an HTML page picks JSON.', duration: 9000 },
    { caption: '`Content-Length: 12` says the body is exactly 12 bytes. The connection may carry the next message straight after, so the receiver must know where this one stops.', duration: 11000 },
    { caption: 'Responses have headers too. The response\'s `Content-Type` tells the client how to read the reply: JSON gets parsed into data, while `text/html` would be drawn as a web page.', duration: 11000 },
    { caption: 'Interview answer: headers are metadata about the message. Host picks the site, Authorization says who, Content-Type how to read the body, Accept what to send back, Content-Length where the body ends.', duration: 12000 },
  ],
  Scene,
});

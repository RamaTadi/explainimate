'use client';
import { Arrow, Box, Callout, CodeBlock, Label, NetNode, SceneTitle, Travel, codeLineY, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · server info · request in flight warning
 *   response in flight success · the part being explained accent
 *   missing credentials danger
 */

const CLIENT: readonly [number, number] = [110, 215];
const SERVER: readonly [number, number] = [890, 215];
const R = 42;

const REQUEST = `GET /users/42 HTTP/1.1
Host: api.example.com
Accept: application/json
Authorization: Bearer abc123`;

const RESPONSE = `HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 25

{"id": 42, "name": "Ada"}`;

const CODE_Y = 330;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const showReq = s >= 1 && s <= 3;
  const showRes = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="plain text over a TCP connection">HTTP request and response</SceneTitle>

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={84} label="client" sub="browser or app" />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={84} label="server" sub="api.example.com" tone="info" />
      <Arrow from={[CLIENT[0] + R + 6, CLIENT[1]]} to={[SERVER[0] - R - 6, SERVER[1]]} head="none" tone="muted" width="hair" label="TCP connection" labelOffset={-24} />

      {/* step 0: what flows */}
      <Label x={500} y={420} size="md" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        request goes right, response comes back left
      </Label>
      {s === 0 && (
        <>
          <Travel key="r0" path={[[CLIENT[0] + R, CLIENT[1] + 40], [SERVER[0] - R, SERVER[1] + 40]]} label="request" tone="warning" absorb duration={1.6} delay={0.6} />
          <Travel key="p0" path={[[SERVER[0] - R, SERVER[1] + 80], [CLIENT[0] + R, CLIENT[1] + 80]]} label="response" tone="success" absorb duration={1.6} delay={2.4} />
        </>
      )}

      {/* the request text */}
      <CodeBlock x={40} y={CODE_Y} w={560} lang="text" code={REQUEST} title="request" highlight={c.pick({ 1: [1], 2: [2, 3, 4], 3: [1] })} focus show={showReq} />
      <Callout target={[560, codeLineY(CODE_Y, 1, 42, true)]} at={[810, 410]} width={330} text="method: what to do · path: which thing · version" show={s === 1} delay={0.4} />
      <Callout target={[560, codeLineY(CODE_Y, 2, 42, true)]} at={[810, 395]} width={330} text="Host: which website (one server hosts many)" show={s === 2} delay={0.3} />
      <Callout target={[560, codeLineY(CODE_Y, 3, 42, true)]} at={[810, 495]} width={330} text="Accept: formats I can read" show={s === 2} delay={1.0} />
      <Callout target={[600, codeLineY(CODE_Y, 4, 42, true)]} at={[810, 590]} width={330} text="Authorization: who is calling" show={s === 2} delay={1.7} />
      <Label x={320} y={610} size="sm" tone="faint" wrap={540} show={s === 2} delay={2.2}>
        blank line ends the headers; GET has no body
      </Label>
      {s === 3 && <Travel key="r3" path={[[CLIENT[0] + R, CLIENT[1] + 40], [SERVER[0] - R, SERVER[1] + 40]]} label="GET /users/42" tone="warning" glow absorb duration={1.8} delay={0.3} />}

      {/* the response text */}
      {s === 4 && <Travel key="p4" path={[[SERVER[0] - R, SERVER[1] + 40], [CLIENT[0] + R, CLIENT[1] + 40]]} label="200 OK" tone="success" glow absorb duration={1.6} delay={0.2} />}
      <CodeBlock x={40} y={CODE_Y} w={600} lang="text" code={RESPONSE} title="response" highlight={c.pick({ 4: [1], 5: [2, 3, 5] })} highlightTone="success" focus show={showRes} delay={s === 4 ? 1.6 : 0} />
      <Callout target={[460, codeLineY(CODE_Y, 1, 42, true)]} at={[810, 400]} width={300} text="status code 200: it worked" tone="success" show={s === 4} delay={2.2} />
      <Callout target={[600, codeLineY(CODE_Y, 2, 42, true)]} at={[810, 400]} width={300} text="Content-Type: read the body as JSON" tone="success" show={s === 5} delay={0.3} />
      <Callout target={[600, codeLineY(CODE_Y, 5, 42, true)]} at={[810, 560]} width={300} text="body: the content itself" tone="success" show={s === 5} delay={1.2} />

      {/* step 6: stateless */}
      <Label x={500} y={330} size="sm" tone="muted" wrap={860} show={s === 6}>
        a second request, one second later
      </Label>
      <Box x={330} y={420} w={520} h={86} label="GET /users/42/orders" sub="Authorization: Bearer abc123" mono labelSize="sm" tone="success" fill="soft" show={s === 6} />
      <Arrow from={[600, 420]} to={[700, 420]} tone="success" show={s === 6} delay={1.2} />
      <Box x={820} y={420} w={220} h={66} label="200 OK" mono labelSize="sm" tone="success" show={s === 6} delay={1.6} />
      <Box x={330} y={560} w={520} h={86} label="GET /users/42/orders" sub="no Authorization header" mono labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={0.6} />
      <Arrow from={[600, 560]} to={[700, 560]} tone="danger" show={s === 6} delay={2.2} />
      <Box x={820} y={560} w={220} h={66} label="401" sub="who are you?" mono labelSize="sm" tone="danger" glow show={s === 6} delay={2.6} />
      <Label x={500} y={675} size="sm" tone="accent" wrap={860} show={s === 6} delay={3.2}>
        stateless: every request must carry who you are
      </Label>

      {/* step 7: interview answer */}
      <Box x={500} y={380} w={800} h={70} label="request: method · path · headers · body?" mono labelSize="sm" tone="warning" fill="soft" show={s === 7} />
      <Box x={500} y={470} w={800} h={70} label="response: status · headers · body?" mono labelSize="sm" tone="success" fill="soft" show={s === 7} delay={0.3} />
      <Box x={500} y={560} w={800} h={70} label="stateless: each request stands alone" labelSize="sm" tone="accent" fill="soft" show={s === 7} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'A request goes out, a response comes back',
  steps: [
    {
      caption: '**HTTP** (HyperText Transfer Protocol) is how clients and servers talk on the web. It rides on a TCP connection. The client sends a **request**; the server sends back a **response**. Both are structured text.',
      duration: 11000,
    },
    {
      caption: 'The first line of a request says what you want: the **method** `GET` (read something), the **path** `/users/42` (which thing) and the protocol version.',
      duration: 9500,
    },
    {
      caption: 'Then come **headers**: `Name: value` lines of extra information. `Host` names the website, `Accept` lists formats the client can read, `Authorization` says who is calling. A blank line ends them.',
      duration: 13000,
    },
    {
      caption: 'The whole request travels over the connection to the server. A `GET` carries no body; a `POST` would add the data being sent after the blank line.',
      duration: 9000,
    },
    {
      caption: 'The server replies. The response starts with a **status line**: the version, a three-digit **status code** `200` and a short reason, `OK`.',
      duration: 9500,
    },
    {
      caption: 'Then response headers. `Content-Type` says how to read the body, here JSON, and `Content-Length` gives its size in bytes. After a blank line comes the **body**: the actual content.',
      duration: 11500,
    },
    {
      caption: 'One second later the client asks for Ada\'s orders. If it leaves out `Authorization`, the server does not recognise it. HTTP is **stateless**: the server keeps no memory between requests, so each one must carry who you are.',
      duration: 14000,
      checkpoint: {
        prompt: 'Right after a successful request, the client sends a second request without the Authorization header. Does the server still know who it is?',
        options: ['Yes, it remembers the previous request on this connection', 'No, each HTTP request is understood on its own'],
        answer: 1,
        explanation: 'HTTP is stateless. The server reads every request on its own, so credentials (a header or a cookie) must come with each one.',
      },
    },
    {
      caption: 'Interview answer: HTTP is a **stateless** request-response protocol over TCP. A request has a method, path, headers and optional body; a response has a status code, headers and optional body.',
      duration: 11000,
    },
  ],
  Scene,
});

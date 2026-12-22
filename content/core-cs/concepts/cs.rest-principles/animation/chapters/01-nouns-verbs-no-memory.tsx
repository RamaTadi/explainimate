'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   action-named URLs (the anti-pattern) danger · resources (nouns) info
 *   HTTP verbs accent · representation / response success
 *   requests in flight warning · servers ink
 */

const RPC = ['POST /getUser', 'POST /createUser', 'POST /deleteUser', 'POST /updateUserEmail'];
const RESOURCES = [
  { url: '/users', what: 'the collection' },
  { url: '/users/42', what: 'one user' },
  { url: '/users/42/orders', what: "that user's orders" },
];
const RESPONSE = `HTTP/1.1 200 OK
Content-Type: application/json

{"id": 42, "name": "Ada"}`;

const SOAP = `POST /api
<Envelope>
  <GetUser id="42"/>
</Envelope>`;

type P = readonly [number, number];
const CLIENT: P = [110, 440];
const LB: P = [400, 440];
const SA: P = [820, 320];
const SB: P = [820, 580];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="nouns in URLs, verbs from HTTP, no memory">REST</SceneTitle>

      {/* step 0: action-named URLs */}
      {RPC.map((u, i) => (
        <Box key={u} x={330} y={220 + i * 80} w={480} h={60} label={u} mono labelSize="sm" tone="danger" fill="soft" show={s === 0} delay={0.2 + i * 0.3} />
      ))}
      <Label x={780} y={340} size="sm" tone="danger" wrap={300} show={s === 0} delay={1.6}>
        a new URL for every action
      </Label>

      {/* step 1: resources */}
      {RESOURCES.map((r, i) => (
        <Box key={r.url} x={300 + i * 60} y={230 + i * 100} w={400} h={64} label={r.url} sub={r.what} mono labelSize="sm" tone="info" fill="soft" show={s === 1} delay={0.2 + i * 0.4} />
      ))}
      <Label x={800} y={640} size="sm" tone="info" wrap={320} show={s === 1} delay={1.6}>
        resources are nouns
      </Label>

      {/* step 2: verbs */}
      <Table
        x={70}
        y={190}
        columns={['method', 'URL', 'means']}
        colW={[170, 300, 390]}
        rowH={62}
        rows={[
          ['GET', '/users/42', 'read user 42'],
          ['POST', '/users', 'create a user'],
          ['PUT', '/users/42', 'replace user 42'],
          ['DELETE', '/users/42', 'remove user 42'],
          ['GET', '/users/42/orders', "list 42's orders"],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 2}
      />
      <Label x={500} y={600} size="sm" tone="accent" wrap={860} show={s === 2} delay={0.8}>
        same few verbs on every resource
      </Label>

      {/* step 3: representation */}
      <Box x={500} y={200} w={420} h={60} label="GET /users/42" mono labelSize="sm" tone="warning" fill="soft" show={s === 3} />
      <Arrow from={[500, 235]} to={[500, 300]} tone="muted" show={s === 3} delay={0.5} />
      <CodeBlock x={180} y={310} w={640} lang="text" code={RESPONSE} highlight={[1, 4]} highlightTone="success" show={s === 3} delay={0.8} />
      <Label x={500} y={540} size="sm" tone="success" wrap={860} show={s === 3} delay={1.6}>
        a representation of the resource (JSON) plus a status code
      </Label>

      {/* steps 4-5: statelessness behind a load balancer */}
      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={84} label="client" show={net} />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={84} label="load balancer" show={net} />
      <NetNode kind="server" x={SA[0]} y={SA[1]} size={84} label="server A" show={net} />
      <NetNode kind="server" x={SB[0]} y={SB[1]} size={84} label="server B" glow={s === 5} show={net} />
      <Arrow from={[CLIENT[0] + 46, CLIENT[1]]} to={[LB[0] - 46, LB[1]]} tone="faint" width="hair" show={net} />
      <Arrow from={[LB[0] + 46, LB[1] - 20]} to={[SA[0] - 48, SA[1]]} tone="faint" width="hair" show={net} />
      <Arrow from={[LB[0] + 46, LB[1] + 20]} to={[SB[0] - 48, SB[1]]} tone="faint" width="hair" show={net} />
      {s === 4 && (
        <>
          <Travel key="r1" path={[[CLIENT[0] + 46, CLIENT[1] - 20], [LB[0], LB[1] - 50], [SA[0] - 48, SA[1] - 20]]} label="request 1" tone="warning" absorb duration={1.8} delay={0.3} />
          <Travel key="r2" path={[[CLIENT[0] + 46, CLIENT[1] + 20], [LB[0], LB[1] + 50], [SB[0] - 48, SB[1] + 20]]} label="request 2" tone="warning" duration={1.8} delay={2.4} />
        </>
      )}
      <Box x={420} y={250} w={560} h={92} label="GET /users/42/orders" sub="Authorization: Bearer abc123" mono labelSize="sm" tone="warning" fill="soft" show={s === 5} />
      <Label x={420} y={330} size="sm" tone="success" wrap={560} show={s === 5} delay={0.8}>
        everything needed is inside the request
      </Label>
      {s === 5 && <Travel key="ans" path={[[SB[0] - 48, SB[1] + 30], [LB[0] + 46, LB[1] + 70], [CLIENT[0] + 46, CLIENT[1] + 30]]} label="200 OK" tone="success" glow duration={1.8} delay={1.4} />}

      {/* step 6: REST vs SOAP */}
      <Box x={270} y={220} w={440} h={80} label="SOAP: a protocol" sub="XML envelope, POST to one URL" labelSize="sm" tone="muted" fill="soft" show={s === 6} />
      <CodeBlock x={50} y={290} w={440} lang="text" lineNumbers={false} code={SOAP} show={s === 6} delay={0.3} />
      <Box x={730} y={220} w={440} h={80} label="REST: a style" sub="URLs, methods, status codes, JSON" labelSize="sm" tone="info" fill="soft" show={s === 6} delay={0.6} />
      <CodeBlock x={510} y={290} w={440} lang="text" lineNumbers={false} code={'GET /users/42\nAccept: application/json'} show={s === 6} delay={0.9} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.4}>
        both can fetch user 42; REST lets HTTP itself say what is happening
      </Label>

      {/* step 7: the three ideas */}
      <Box x={500} y={250} w={760} h={66} label="resources: nouns named by URLs" labelSize="sm" tone="info" fill="soft" show={s === 7} />
      <Box x={500} y={340} w={760} h={66} label="verbs: GET POST PUT PATCH DELETE" labelSize="sm" tone="accent" fill="soft" show={s === 7} delay={0.3} />
      <Box x={500} y={430} w={760} h={66} label="stateless: each request carries everything" labelSize="sm" tone="warning" fill="soft" show={s === 7} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'Nouns, verbs, no memory',
  steps: [
    {
      caption: 'An API without a plan names a URL after every action: `/getUser`, `/createUser`, `/deleteUser`. Each new feature adds a URL to learn, and nothing says which calls are safe to repeat.',
      duration: 11000,
    },
    {
      caption: '**REST** (Representational State Transfer) starts from **resources**: the things the API exposes, named by URLs that are nouns. `/users` is the collection, `/users/42` one user, `/users/42/orders` that user\'s orders.',
      duration: 12500,
    },
    {
      caption: 'The verbs come from HTTP itself. The same few methods work on every resource: GET reads, POST creates, PUT replaces, DELETE removes. No new URL per action.',
      duration: 11000,
    },
    {
      caption: 'The server answers with a **representation** of the resource, usually JSON, and a status code that says how it went: `200`, `201 Created`, `404 Not Found`.',
      duration: 10000,
    },
    {
      caption: 'Most APIs run on several servers behind a **load balancer**, which spreads requests across them. Request 1 goes to server A. Request 2, from the same client, lands on server B, which never saw request 1.',
      duration: 12500,
    },
    {
      caption: 'Server B answers anyway. REST requests are **stateless**: each one carries everything needed, the URL, the body and the token, and the server keeps no memory of the client between requests. So any server can answer any request.',
      duration: 13500,
      checkpoint: {
        prompt: 'Request 2 lands on server B, which never saw request 1 from this client. Can B answer it correctly?',
        options: ['No, only server A knows this client', 'Yes, because the request itself carries everything needed'],
        answer: 1,
        explanation: 'Statelessness means no per-client memory on the server. The token and ids travel in every request, so any server can handle it.',
      },
    },
    {
      caption: '**REST vs SOAP.** SOAP is a stricter **protocol**: every call is an XML envelope, usually POSTed to one URL. REST is a lighter **style** that uses HTTP\'s own URLs, methods and status codes.',
      duration: 11500,
    },
    {
      caption: 'Interview answer: REST models an API as **resources** named by URLs, acted on with the standard HTTP methods, returning representations with status codes. Each request is **stateless**, so any server can handle it.',
      duration: 11500,
    },
  ],
  Scene,
});

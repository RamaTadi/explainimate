'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   caller (orders service) info · callee (users service) ink · generated stubs accent
 *   call message in flight warning · reply in flight success · a lost call danger
 * The bytes are the real protobuf encoding of {id: 7, name: "Ana"}.
 */

const BYTES = ['08', '07', '12', '03', '41', '6e', '61'];
const LEFT_STUB: [number, number] = [255, 440];
const RIGHT_STUB: [number, number] = [745, 440];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5 || s === 7;
  const remote = s >= 1;
  const codeHl = c.pick<number[]>({ 0: [1], 1: [2], 4: [3], 7: [2] });

  return (
    <>
      <SceneTitle sub="a remote function that looks like a local one">RPC and gRPC</SceneTitle>

      {/* the two services */}
      <Swimlane x={40} y={150} w={430} h={420} title="orders service (caller)" tone="info" active={s === 0 || s === 4} show={lanes} />
      <Swimlane x={530} y={150} w={430} h={420} title="users service" tone="ink" active={s === 3} show={lanes && remote} delay={0.2} />
      <CodeBlock x={55} y={200} w={400} code={s === 0 ? 'user = get_user(7)\nprint(user.name)' : 'req = GetUserRequest(id=7)\nuser = stub.GetUser(req)\nprint(user.name)  # Ana'} highlight={codeHl} show={lanes} />
      <Label x={255} y={420} size="sm" tone="muted" wrap={360} show={s === 0} delay={0.6}>
        a local call: same program, same memory
      </Label>

      {/* the real function on the other machine */}
      <Box x={745} y={270} w={300} h={70} label="GetUser(id)" sub="the real function" mono labelSize="sm" tone="ink" fill="soft" glow={s === 3} glowTone="ink" show={lanes && remote} delay={0.3} />

      {/* stubs */}
      <Box x={LEFT_STUB[0]} y={LEFT_STUB[1]} w={280} h={70} label="client stub" sub="packs the call" tone="accent" fill="soft" glow={s === 2} show={lanes && remote} delay={0.4} />
      <Box x={RIGHT_STUB[0]} y={RIGHT_STUB[1]} w={280} h={70} label="server stub" sub="unpacks, calls, packs" tone="accent" fill="soft" show={lanes && remote} delay={0.5} />

      {/* step 2: the message on the wire */}
      <Cells values={BYTES} x={318} y={640} cell={48} gap={4} indices={false} label="the call as bytes" show={s === 2 || s === 3} delay={s === 2 ? 1 : 0} />

      {/* step 3: there and back */}
      {s === 3 && <Travel key="call" path={[[LEFT_STUB[0] + 140, LEFT_STUB[1]], [RIGHT_STUB[0] - 140, RIGHT_STUB[1]]]} label="GetUser" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      {s === 3 && <Travel key="run" path={[[RIGHT_STUB[0], RIGHT_STUB[1] - 36], [745, 306]]} size="xs" tone="warning" absorb delay={1.6} duration={0.6} />}
      {s === 4 && <Travel key="reply" path={[[RIGHT_STUB[0] - 140, RIGHT_STUB[1] + 20], [LEFT_STUB[0] + 140, LEFT_STUB[1] + 20]]} label="User(name=Ana)" size="xs" tone="success" absorb delay={0.3} duration={1.3} />}
      <Label x={255} y={530} size="xs" tone="success" show={s === 4} delay={1.6}>
        returns like a normal function
      </Label>

      {/* step 5: the schema both sides are generated from */}
      <CodeBlock x={130} y={590} w={740} lang="text" lineH={38} title="users.proto (the shared schema)" code={'rpc GetUser (GetUserRequest) returns (User);\nmessage User { int32 id = 1; string name = 2; }'} show={s === 5} delay={0.3} />

      {/* step 6: JSON vs binary */}
      <Label x={60} y={200} size="sm" anchor="start" tone="ink" weight={650} show={s === 6}>
        REST: JSON text, field names in every message
      </Label>
      <Box x={330} y={265} w={540} h={64} label={'{"id": 7, "name": "Ana"}'} mono labelSize="sm" tone="muted" fill="surface" show={s === 6} delay={0.2} />
      <Label x={60} y={390} size="sm" anchor="start" tone="ink" weight={650} show={s === 6} delay={0.6}>
        gRPC: binary, field numbers instead of names
      </Label>
      <Cells values={BYTES} x={70} y={470} cell={56} gap={6} indices={false} highlight={{ 0: 'accent', 2: 'accent' }} show={s === 6} delay={0.9} />
      <Label x={540} y={470} size="xs" anchor="start" mono tone="muted" show={s === 6} delay={1.6}>
        {'08 = field 1 (id), 07 = 7\n12 = field 2 (name), 03 = length\n41 6e 61 = "Ana"'}
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 6} delay={2.2}>
        smaller and faster for machines to read, but not readable by people
      </Label>

      {/* step 7: the network is still there */}
      {s === 7 && <Travel key="lost" path={[[LEFT_STUB[0] + 140, LEFT_STUB[1]], [500, LEFT_STUB[1]]]} label="GetUser" size="xs" tone="danger" delay={0.3} duration={1} />}
      <Label x={500} y={610} size="sm" tone="danger" wrap={820} show={s === 7} delay={1.4}>
        the network is slow or down: the "local" call times out with an error
      </Label>

      {/* step 8: REST vs gRPC */}
      <Table
        x={60}
        y={180}
        columns={['', 'REST + JSON', 'gRPC']}
        colW={[200, 340, 340]}
        rowH={66}
        rows={[
          ['shape', 'resources + methods', 'function calls'],
          ['message', 'readable text', 'compact binary'],
          ['contract', 'docs, optional', 'strict schema'],
          ['browsers', 'call it directly', 'need a proxy'],
          ['best for', 'public APIs', 'internal services'],
        ]}
        highlightRows={{ 4: 'accent' }}
        show={s === 8}
      />
      <Label x={500} y={420} size="md" wrap={820} show={s === 9} delay={0.2}>
        An RPC looks like a local call; a stub turns it into a message and back. gRPC sends binary messages from a shared schema.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A call across the network',
  steps: [
    { caption: 'A normal function call: `get_user(7)` runs inside the same program, in the same memory, and returns a value.', duration: 8000 },
    { caption: 'Now the user data lives in a separate **users service** on another machine. An **RPC**, a remote procedure call, lets the orders service still write `stub.GetUser(req)`, as if it were local.', duration: 12000 },
    { caption: 'The trick is the **client stub**, helper code generated for you. It packs the function name and arguments into bytes. Turning data into bytes is called **serialisation**.', duration: 11000 },
    { caption: 'The message crosses the network. The **server stub** unpacks it, calls the real `GetUser`, and packs the result into a reply.', duration: 10000 },
    { caption: 'The reply comes back and the client stub hands it over as an ordinary return value. To the caller, `user.name` is just `"Ana"`.', duration: 9500 },
    { caption: '**gRPC**, a popular RPC framework, starts from a schema file in **Protocol Buffers**: it names each call and numbers each field. Code for both sides is generated from it, so they always agree on the types.', duration: 12500 },
    { caption: 'Compare the messages. REST usually sends JSON text with every field name spelled out. gRPC sends binary: a field number and a compact value. Smaller and faster for machines, unreadable for people.', duration: 13000 },
    {
      caption: 'But the call only **looks** local. If the network is slow or the users service is down, the call does not return a user: it waits, then fails with an error. Every RPC needs a timeout and error handling.',
      duration: 12500,
      checkpoint: {
        prompt: 'stub.GetUser(req) looks like a local function call. What happens if the users service is unreachable?',
        options: ['It returns instantly, like a local call', 'It waits and then fails with an error', 'It runs GetUser locally instead'],
        answer: 1,
        explanation: 'An RPC still crosses the network. When the other side is slow or down, the call blocks until a timeout and then raises an error.',
      },
    },
    { caption: 'REST with JSON: readable, works straight from browsers, ideal for public APIs. gRPC: binary, strict schema, fast, ideal for internal service-to-service calls.', duration: 11000 },
    { caption: 'The interview answer: an RPC calls a remote function as if it were local; a stub serialises the arguments and unpacks the reply. gRPC uses a protobuf schema and binary messages, so it suits internal calls, while REST and JSON suit public APIs.', duration: 12500 },
  ],
  Scene,
});

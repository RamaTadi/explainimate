'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   server programs ink · ports (doors) accent · client tab 1 info · client tab 2 success
 *   packets in flight warning
 * Addresses and client port numbers are illustrative.
 */

const DOOR_X = 645;
const APP_X = 840;
const ROW = [250, 370, 490];
const PORTS = [
  { port: ':443', app: 'web server' },
  { port: ':22', app: 'SSH login' },
  { port: ':5432', app: 'database' },
];
const TAB_X = 225;
const TAB_Y = [270, 440];

const CODE = `import socket
s = socket.create_connection(("example.com", 443))
print(s.getsockname())   # ('192.168.1.20', 51514)
print(s.getpeername())   # ('203.0.113.10', 443)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const doors = s >= 1;
  const client = s >= 3;

  return (
    <>
      <SceneTitle sub="the address finds the machine, the port finds the program">Ports and sockets</SceneTitle>

      {/* the server and its programs */}
      <Swimlane x={590} y={160} w={370} h={420} title="server 203.0.113.10" tone="ink" show={diagram} />
      {PORTS.map((p, i) => (
        <Box key={p.app} x={APP_X} y={ROW[i]!} w={190} h={66} label={p.app} tone="ink" fill="surface" show={diagram} glow={(s === 2 && i < 2) || (s >= 3 && i === 0 && diagram)} glowTone="ink" />
      ))}
      {PORTS.map((p, i) => (
        <Box key={p.port} x={DOOR_X} y={ROW[i]!} w={96} h={56} label={p.port} mono labelSize="sm" tone="accent" fill="soft" show={diagram && doors} delay={s === 1 ? 0.3 + i * 0.2 : 0} />
      ))}
      {PORTS.map((p, i) => (
        <Arrow key={`a${i}`} from={[DOOR_X + 50, ROW[i]!]} to={[APP_X - 97, ROW[i]!]} tone="accent" show={diagram && doors} delay={s === 1 ? 0.6 + i * 0.2 : 0} />
      ))}

      {/* step 0: a packet with only an address */}
      {s === 0 && <Travel key="p0" path={[[120, 370], [580, 370]]} label="to 203.0.113.10" size="xs" tone="warning" delay={0.3} duration={1.6} />}
      <Label x={330} y={300} size="md" tone="warning" show={s === 0} delay={2}>
        which program?
      </Label>
      <Label x={330} y={560} size="sm" tone="muted" wrap={420} show={s === 1} delay={1.2}>
        port: a number 0 to 65535 that picks the program
      </Label>

      {/* step 2: the port picks the program */}
      {s === 2 && <Travel key="p443" path={[[120, ROW[0]!], [DOOR_X, ROW[0]!], [APP_X - 97, ROW[0]!]]} label="to …:443" size="xs" tone="warning" absorb delay={0.3} duration={1.8} />}
      {s === 2 && <Travel key="p22" path={[[120, ROW[1]!], [DOOR_X, ROW[1]!], [APP_X - 97, ROW[1]!]]} label="to …:22" size="xs" tone="warning" absorb delay={1} duration={1.8} />}

      {/* steps 3-4: the client side */}
      <Swimlane x={60} y={160} w={330} h={420} title="laptop 192.168.1.20" tone="ink" show={diagram && client} />
      <Box x={TAB_X} y={TAB_Y[0]!} w={240} h={80} label="tab 1" sub="port 51514" tone="info" fill="soft" show={diagram && client} glow={s === 3} glowTone="info" />
      <Box x={TAB_X} y={TAB_Y[1]!} w={240} h={80} label="tab 2" sub="port 51515" tone="success" fill="soft" show={s === 4} glow={s === 4} glowTone="success" />
      <Arrow from={[TAB_X + 122, TAB_Y[0]!]} to={[DOOR_X - 50, ROW[0]! - 10]} tone="info" head="both" show={diagram && client} />
      <Arrow from={[TAB_X + 122, TAB_Y[1]!]} to={[DOOR_X - 50, ROW[0]! + 14]} tone="success" head="both" show={s === 4} />
      {s === 3 && <Travel key="t1" path={[[TAB_X + 122, TAB_Y[0]!], [DOOR_X - 50, ROW[0]! - 10]]} label="from :51514" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      <Label x={TAB_X} y={540} size="sm" tone="info" wrap={300} show={s === 3} delay={1.2}>
        socket: 192.168.1.20:51514
      </Label>
      {s === 4 && <Travel key="r2" path={[[DOOR_X - 50, ROW[0]! + 14], [TAB_X + 122, TAB_Y[1]!]]} label="to :51515" size="xs" tone="warning" absorb delay={0.4} duration={1.3} />}
      <Table
        x={90}
        y={605}
        columns={['client end', 'server end']}
        colW={[420, 400]}
        rowH={40}
        rows={[
          ['192.168.1.20:51514', '203.0.113.10:443'],
          ['192.168.1.20:51515', '203.0.113.10:443'],
        ]}
        highlightRows={{ 0: 'info', 1: 'success' }}
        show={s === 4}
        delay={1.6}
      />

      {/* step 5: sockets in code */}
      <CodeBlock x={60} y={190} w={880} lineH={50} code={CODE} highlight={[3, 4]} show={s === 5} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.6}>
        A socket is the object your program sends and receives through. Each end is an IP plus a port.
      </Label>
      <Label x={500} y={545} size="xs" tone="faint" show={s === 5} delay={0.9}>
        printed addresses are illustrative
      </Label>

      {/* step 6: well-known ports */}
      <Table
        x={150}
        y={180}
        columns={['port', 'program']}
        colW={[200, 500]}
        rowH={62}
        rows={[
          ['80', 'HTTP (web)'],
          ['443', 'HTTPS (secure web)'],
          ['22', 'SSH (secure remote login)'],
          ['53', 'DNS (name lookup)'],
          ['5432', 'PostgreSQL (database)'],
        ]}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        The IP address finds the machine; the port picks the program. A socket is IP plus port, and a connection is named by both ends.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Which program gets it?',
  steps: [
    { caption: 'A server at `203.0.113.10` runs three programs: a web server, an SSH server for remote login, and a database. A packet arrives addressed to the machine. Which program should get it?', duration: 11000 },
    { caption: 'Each program **listens** on its own **port**: a number from 0 to 65535. Think of the IP address as a building and ports as numbered doors. Every packet\'s header carries a destination port too.', duration: 11500 },
    { caption: 'A packet to port 443 goes through door 443 to the web server; one to port 22 goes to SSH. The operating system reads the port and hands the data to the program that owns it.', duration: 10500 },
    { caption: 'Your browser has a port too: the OS picks a temporary one, here 51514. One end of a conversation, an IP address plus a port, is called a **socket**: `192.168.1.20:51514`.', duration: 11000 },
    {
      caption: 'Tab 2 uses port 51515. The server sees **two different connections**, because a connection is named by **both** ends: client IP and port, server IP and port. Each reply goes to the right tab.',
      duration: 12000,
      checkpoint: {
        prompt: 'A second browser tab also connects to 203.0.113.10:443. Both tabs use the same server port. How do replies reach the right tab?',
        options: ['The server can only serve one tab at a time', 'Each tab has its own client port, so the two connections differ', 'The server opens a second port for tab 2'],
        answer: 1,
        explanation: 'A connection is identified by client IP, client port, server IP and server port. The client ports differ (51514 vs 51515), so the connections are distinct even on the same server port.',
      },
    },
    { caption: 'In code, a socket is the object you send and receive through. `create_connection` opens one; `getsockname` shows your end and `getpeername` the server\'s end.', duration: 10000 },
    { caption: 'A few **well-known ports** are worth knowing by heart: 80 for HTTP, 443 for HTTPS, 22 for SSH, 53 for DNS, and 5432 for PostgreSQL.', duration: 9000 },
    { caption: 'The interview answer: the IP address finds the machine and the port picks the program. A socket is an IP plus a port, and a connection is identified by both ends, so many clients can share one server port.', duration: 11000 },
  ],
  Scene,
});

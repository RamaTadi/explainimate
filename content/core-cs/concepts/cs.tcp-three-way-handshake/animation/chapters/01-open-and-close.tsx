'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client info · server accent (their timelines and state boxes)
 *   opening messages warning · confirmations success
 *   closing messages (FIN) danger · TIME_WAIT warning
 * Time runs downwards; a message is a slanted arrow because it takes time to arrive.
 */

const CX = 230;
const SX = 770;
const TOP = 205;
const BOTTOM = 720;

interface Msg {
  k: string;
  dir: 'cs' | 'sc';
  y: number;
  label: string;
  tone: Tone;
  step: number; // step at which it is sent
}

// sequence numbers are illustrative
const OPEN: Msg[] = [
  { k: 'syn', dir: 'cs', y: 250, label: 'SYN  seq=100', tone: 'warning', step: 1 },
  { k: 'synack', dir: 'sc', y: 360, label: 'SYN-ACK  seq=300, ack=101', tone: 'warning', step: 2 },
  { k: 'ack', dir: 'cs', y: 470, label: 'ACK  ack=301', tone: 'success', step: 3 },
];
const CLOSE: Msg[] = [
  { k: 'fin1', dir: 'cs', y: 240, label: 'FIN  "I am done sending"', tone: 'danger', step: 5 },
  { k: 'ack1', dir: 'sc', y: 330, label: 'ACK', tone: 'success', step: 5 },
  { k: 'fin2', dir: 'sc', y: 440, label: 'FIN  "me too"', tone: 'danger', step: 6 },
  { k: 'ack2', dir: 'cs', y: 530, label: 'ACK', tone: 'success', step: 6 },
];
const DROP = 55; // how far down an arrow lands: the trip takes time

const STATE: Record<number, [string, string]> = {
  0: ['closed', 'listening'],
  1: ['SYN sent', 'listening'],
  2: ['SYN sent', 'SYN received'],
  3: ['connected', 'connected'],
  5: ['closing', 'closing'],
  6: ['TIME_WAIT', 'closed'],
  7: ['TIME_WAIT', 'closed'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const opening = s <= 3;
  const closing = s >= 5 && s <= 7;
  const timelines = opening || closing;
  const msgs = opening ? OPEN : closing ? CLOSE : [];
  const [cState, sState] = STATE[s] ?? ['', ''];

  const msgEl = (m: Msg) => {
    const from: [number, number] = m.dir === 'cs' ? [CX, m.y] : [SX, m.y];
    const to: [number, number] = m.dir === 'cs' ? [SX, m.y + DROP] : [CX, m.y + DROP];
    const fresh = m.step === s;
    const order = msgs.filter((x) => x.step === s).indexOf(m);
    const d = fresh ? 0.4 + order * 2.2 : 0;
    return (
      <g key={m.k}>
        {fresh && <Travel key={`t${m.k}${s}`} path={[from, to]} label={m.label.split(' ')[0]} size="xs" tone={m.tone} absorb duration={1.4} delay={d} />}
        <Arrow from={from} to={to} tone={m.tone} label={m.label} labelSize="sm" labelOffset={m.dir === 'cs' ? 26 : -30} width="base" delay={fresh ? d + 1.3 : 0} show={m.step <= s} />
      </g>
    );
  };

  return (
    <>
      <SceneTitle sub="time runs down the page">TCP: open with three, close with four</SceneTitle>

      {/* timelines */}
      <Box x={CX} y={175} w={200} h={56} label="client" sub={cState} labelSize="sm" tone="info" fill="soft" show={timelines} glow={s === 3} glowTone="success" />
      <Box x={SX} y={175} w={200} h={56} label="server" sub={sState} labelSize="sm" tone="accent" fill="soft" show={timelines} glow={s === 3} glowTone="success" />
      <Arrow from={[CX, TOP]} to={[CX, BOTTOM]} tone="info" dashed head="none" width="hair" draw={false} show={timelines} />
      <Arrow from={[SX, TOP]} to={[SX, BOTTOM]} tone="accent" dashed head="none" width="hair" draw={false} show={timelines} />

      {msgs.map(msgEl)}

      {/* step 3: data may flow */}
      <Label x={500} y={600} size="sm" tone="success" show={s === 3} delay={1.8}>
        both numbers confirmed: data can flow
      </Label>

      {/* step 4: why three */}
      <Table
        x={70}
        y={200}
        columns={['starting number', 'sent in', 'confirmed in']}
        colW={[300, 280, 280]}
        rowH={60}
        rows={[
          ["client's 100", 'SYN', 'SYN-ACK'],
          ["server's 300", 'SYN-ACK', 'ACK'],
        ]}
        highlightRows={{ 0: 'info', 1: 'accent' }}
        show={s === 4}
      />
      <Box x={500} y={480} w={820} h={80} label="2 numbers × (send + confirm) = 4 messages" sub="the middle two ride together as SYN-ACK, so 3" labelSize="sm" tone="success" fill="soft" show={s === 4} delay={0.8} />
      <Label x={500} y={610} size="sm" tone="muted" wrap={820} show={s === 4} delay={1.6}>
        With only two, the server never learns that its 300 arrived, and an old delayed SYN could open a connection nobody wants.
      </Label>

      {/* step 6 and 7: TIME_WAIT on the side that closed first */}
      <Box x={CX} y={660} w={190} h={90} label="TIME_WAIT" sub="wait, then forget" labelSize="sm" tone="warning" fill="soft" glow={s === 7} glowTone="warning" show={s >= 6 && closing} delay={s === 6 ? 4.6 : 0} />
      <Label x={520} y={655} size="sm" tone="warning" wrap={380} show={s === 7} delay={0.6}>
        if the last ACK is lost, the server resends FIN and the client can still answer; stray late packets die out
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Open: SYN, SYN-ACK, ACK so both starting numbers are sent and confirmed. Close: FIN and ACK in each direction, then TIME_WAIT.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Open with three, close with four',
  steps: [
    { caption: 'TCP numbers every byte it sends, and each side picks its own **starting number**. Before any data moves, both sides must learn and confirm each other\'s number. Time runs down the page.', duration: 11000 },
    { caption: '**SYN** (synchronize): the client sends its starting number, `seq=100` (illustrative). The arrow slants because the trip takes time.', duration: 9000 },
    { caption: '**SYN-ACK**: the server confirms with `ack=101`, meaning "I have 100, next I expect 101", and in the same message sends its own starting number, `seq=300`.', duration: 11000 },
    {
      caption: '**ACK**: the client confirms with `ack=301`. Both numbers are now sent and confirmed, both sides are **connected**, and data can flow.',
      duration: 10000,
      checkpoint: {
        prompt: 'The server has sent SYN-ACK with its starting number 300. What must still happen before both sides can trust the connection?',
        options: ['Nothing, two messages are enough', 'The client confirms 300 with an ACK', 'The server sends its number again'],
        answer: 1,
        explanation: 'The server does not yet know its 300 arrived. The client\'s ACK (ack=301) confirms it: that is the third message.',
      },
    },
    { caption: '**Why three?** Two numbers, each needing a send and a confirmation, make four messages; the middle two travel together as SYN-ACK. Two messages would leave the server\'s number unconfirmed.', duration: 13000 },
    { caption: 'Closing goes **one direction at a time**. The client is done sending, so it sends **FIN** (finish). The server ACKs it, but may still send its remaining data.', duration: 11000 },
    { caption: 'When the server is done too, it sends its own **FIN** and the client ACKs it. Each direction closed with a FIN and an ACK. The client, which closed first, enters **TIME_WAIT**.', duration: 12000 },
    { caption: 'In **TIME_WAIT** the client waits about twice the longest time a packet can live in the network. If its last ACK was lost, the server resends FIN and still gets an answer; late stray packets die out before the ports are reused.', duration: 13500 },
    { caption: 'The interview answer: SYN, SYN-ACK, ACK so both sides send and confirm their starting sequence numbers. Close each direction with FIN and ACK; the side that closed first waits in TIME_WAIT.', duration: 11000 },
  ],
  Scene,
});

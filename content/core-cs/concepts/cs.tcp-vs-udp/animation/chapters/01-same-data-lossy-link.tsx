'use client';
import { Box, Cells, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   TCP lane info · UDP lane accent · packets in flight warning
 *   the lost packet danger · delivered-in-order success
 */

const TCP_Y = 290;
const UDP_Y = 560;
const SX = 160;
const RX = 590;
const CX = 615;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;
  const tcpCells = c.pick<(number | null)[]>({ 0: [], 2: [1, 2, null, 4, 5], 3: [1, 2, 3, 4, 5] });
  const udpCells = c.pick<(number | null)[]>({ 0: [], 2: [1, 2, 4, 5] });

  const send = (y: number, k: string) =>
    [1, 2, 3, 4, 5].map((n, i) => (
      <Travel key={`${k}${n}`} path={[[SX + 80, y], [RX - 20, y]]} until={n === 3 ? 0.5 : 1} label={String(n)} size="xs" tone={n === 3 ? 'danger' : 'warning'} absorb={n !== 3} delay={0.3 + i * 0.45} duration={1.6} />
    ));

  return (
    <>
      <SceneTitle sub="the same five packets over a link that loses one">TCP vs UDP</SceneTitle>

      <Swimlane x={50} y={160} w={900} h={250} title="TCP" sub="connection, acknowledgements, order" tone="info" active={s === 0 || s === 3} show={lanes} />
      <Swimlane x={50} y={430} w={900} h={250} title="UDP" sub="no setup, fire and forget" tone="accent" active={s === 2} show={lanes} />
      <Box x={SX} y={TCP_Y} w={150} h={70} label="sender" tone="info" fill="soft" show={lanes} />
      <Box x={SX} y={UDP_Y} w={150} h={70} label="sender" tone="accent" fill="soft" show={lanes} />
      <Label x={RX + 180} y={TCP_Y - 60} size="xs" tone="faint" show={lanes && s >= 2}>
        what the receiving app gets
      </Label>
      <Label x={RX + 180} y={UDP_Y - 60} size="xs" tone="faint" show={lanes && s >= 2}>
        what the receiving app gets
      </Label>

      {/* step 0: TCP connects first, UDP just starts */}
      {s === 0 && <Travel key="h1" path={[[SX + 80, TCP_Y - 15], [RX, TCP_Y - 15]]} label="hello?" size="xs" tone="info" absorb delay={0.4} duration={1.2} />}
      {s === 0 && <Travel key="h2" path={[[RX, TCP_Y + 15], [SX + 80, TCP_Y + 15]]} label="hello!" size="xs" tone="info" absorb delay={1.7} duration={1.2} />}
      {s === 0 && <Travel key="h3" path={[[SX + 80, TCP_Y - 15], [RX, TCP_Y - 15]]} label="ready" size="xs" tone="info" absorb delay={3} duration={1.2} />}
      <Label x={RX + 180} y={TCP_Y} size="sm" tone="info" show={s === 0} delay={4.3}>
        handshake done
      </Label>
      <Label x={RX + 180} y={UDP_Y} size="sm" tone="accent" show={s === 0} delay={1}>
        no setup needed
      </Label>

      {/* step 1: send five packets on both; number 3 is lost */}
      {s === 1 && send(TCP_Y, 't')}
      {s === 1 && send(UDP_Y, 'u')}
      <Label x={(SX + RX) / 2 + 40} y={TCP_Y + 45} size="sm" tone="danger" show={s === 1} delay={2.2}>
        3 lost
      </Label>
      <Label x={(SX + RX) / 2 + 40} y={UDP_Y + 45} size="sm" tone="danger" show={s === 1} delay={2.2}>
        3 lost
      </Label>

      {/* step 2: what the apps receive */}
      <Cells x={CX} y={TCP_Y + 10} cell={56} gap={8} indices={false} values={tcpCells} highlight={s === 3 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' } : { 0: 'success', 1: 'success', 2: 'danger' }} dim={s === 2 ? [3, 4] : []} show={lanes && s >= 2} stagger={0.1} />
      <Label x={RX + 180} y={TCP_Y + 80} size="xs" tone="info" show={s === 2} delay={0.8}>
        4 and 5 held back: "still missing 3"
      </Label>
      <Cells x={CX} y={UDP_Y + 10} cell={56} gap={8} indices={false} values={udpCells} highlight={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' }} show={lanes && s >= 2} stagger={0.1} />
      <Label x={RX + 180} y={UDP_Y + 80} size="xs" tone="accent" show={lanes && s >= 2} delay={0.8}>
        delivered at once, with a gap
      </Label>

      {/* step 3: TCP resends 3 */}
      {s === 3 && <Travel key="re3" path={[[SX + 80, TCP_Y], [RX - 20, TCP_Y]]} label="3 again" size="xs" tone="warning" absorb delay={0.3} duration={1.6} />}
      <Label x={RX + 180} y={TCP_Y + 80} size="xs" tone="success" show={s === 3} delay={1.9}>
        all five, in order, but later
      </Label>

      {/* step 4: the comparison */}
      <Table
        x={60}
        y={170}
        columns={['', 'TCP', 'UDP']}
        colW={[260, 310, 310]}
        rowH={60}
        rows={[
          ['setup', 'handshake first', 'none'],
          ['lost data', 'resent', 'stays lost'],
          ['order', 'guaranteed', 'not guaranteed'],
          ['overload', 'slows down', 'keeps sending'],
          ['cost', 'more waiting', 'light, quick'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 4}
      />

      {/* step 5: when to use which */}
      <Box x={270} y={380} w={420} h={260} tag="TCP: every byte, in order" label="web pages, APIs" sub="email · file downloads · databases" tone="info" fill="soft" show={s === 5} />
      <Box x={730} y={380} w={420} h={260} tag="UDP: late data is useless" label="video calls, games" sub="DNS lookups · live streams" tone="accent" fill="soft" show={s === 5} delay={0.3} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        TCP: connect, acknowledge, resend, keep order. Reliable but slower. UDP: just send. Fast and light, and gaps are the app's problem.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same data, lossy link',
  steps: [
    { caption: 'Two ways to send. **TCP** (Transmission Control Protocol) first sets up a connection with a short exchange, the **handshake**. **UDP** (User Datagram Protocol) skips that and is ready at once.', duration: 11500 },
    { caption: 'Both senders push packets 1 to 5 down the same unreliable link. Packet 3 is lost on the way in both lanes.', duration: 9000 },
    {
      caption: 'UDP\'s app gets 1, 2, 4, 5 straight away and must live with the gap. TCP\'s receiver has 4 and 5, but **holds them back**: it tells the sender it is still missing 3.',
      duration: 12000,
      checkpoint: {
        prompt: 'Packet 3 was lost on both links. What does each receiving app get right now?',
        options: ['Both get 1, 2, 4, 5', 'UDP app: 1, 2, 4, 5. TCP app: only 1, 2 until 3 arrives', 'Both wait for 3'],
        answer: 1,
        explanation: 'UDP delivers whatever arrives, gaps and all. TCP delivers only in order, so 4 and 5 wait until the missing 3 is resent.',
      },
    },
    { caption: 'TCP\'s sender resends packet 3. Now the app gets 1, 2, 3, 4, 5, all **in order**, but later. One lost packet stalled everything behind it.', duration: 9500 },
    { caption: 'Side by side: TCP sets up first, resends losses, keeps order and slows down when the network is overloaded. UDP does none of that, so it is lighter and quicker.', duration: 10000 },
    { caption: 'Choose **TCP** when every byte must arrive in order: web pages, APIs, email, files, databases. Choose **UDP** when late data is useless or the exchange is one small message: calls, games, DNS lookups.', duration: 11500 },
    { caption: 'The interview answer: TCP is connection-oriented and reliable, acknowledging, resending and ordering data at the cost of delay. UDP is connectionless and best-effort: fast and light, but the app handles gaps.', duration: 11000 },
  ],
  Scene,
});

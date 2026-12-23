'use client';
import { Cells, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sender and receiver ink · stream A warning · stream B info · stream C success
 *   the lost packet / blocked data danger · delivered to the app: solid stream tone
 */

const SND: [number, number] = [90, 250];
const RCV: [number, number] = [910, 250];
const PKTS = [
  { n: 1, s: 'A' },
  { n: 2, s: 'A' },
  { n: 3, s: 'B' },
  { n: 4, s: 'C' },
  { n: 5, s: 'A' },
  { n: 6, s: 'B' },
] as const;
const TONE: Record<string, Tone> = { A: 'warning', B: 'info', C: 'success' };
const lbl = (i: number) => `${PKTS[i]?.n ?? ''}${PKTS[i]?.s ?? ''}`;
const toneAt = (i: number): Tone => TONE[PKTS[i]?.s ?? 'A'] ?? 'warning';
const BX = 330;
const CELL = 84;
const GAP = 8;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tcp = s >= 1 && s <= 3;
  const quic = s >= 4 && s <= 5;

  // TCP receive buffer and what the app has received
  const buf = c.pick<(string | null)[]>({ 0: [], 2: [lbl(0), null, lbl(2), lbl(3), lbl(4), lbl(5)], 3: [lbl(0), lbl(1), lbl(2), lbl(3), lbl(4), lbl(5)] });
  const app = c.pick<(string | null)[]>({ 0: [], 2: [lbl(0), null, null, null, null, null], 3: PKTS.map((_, i) => lbl(i)) });
  const bufHi = Object.fromEntries(buf.map((v, i) => [i, v === null ? 'danger' : toneAt(i)])) as Record<number, Tone>;
  const appHi = Object.fromEntries(app.map((v, i) => [i, toneAt(i)]).filter(([i]) => app[i as number] !== null)) as Record<number, Tone>;

  // QUIC: one ordered line per stream
  const qa = s === 5 ? ['1A', '2A', '5A'] : ['1A', null, '5A'];

  return (
    <>
      <SceneTitle sub="a stuck first item makes everything behind it wait">Head-of-line blocking</SceneTitle>

      {/* step 0: the idea */}
      <Cells x={260} y={360} cell={110} gap={14} indices={false} values={['stuck', 'ready', 'ready', 'ready']} highlight={{ 0: 'danger', 1: 'success', 2: 'success', 3: 'success' }} show={s === 0} stagger={0.15} />
      <Label x={500} y={480} size="md" tone="danger" show={s === 0} delay={1}>
        the head of the line blocks the whole line
      </Label>

      {/* sender, receiver, the wire */}
      <NetNode kind="server" x={SND[0]} y={SND[1]} size={80} label="server" show={s >= 1 && s <= 5} />
      <NetNode kind="client" x={RCV[0]} y={RCV[1]} size={80} label="browser" show={s >= 1 && s <= 5} />
      <Label x={500} y={180} size="sm" tone="accent" show={s >= 1 && s <= 5}>
        {quic ? 'HTTP/3: streams A, B, C over QUIC' : 'HTTP/2: streams A, B, C over one TCP connection'}
      </Label>

      {/* step 1: six packets, number 2 lost */}
      {(s === 1 || s === 4) &&
        PKTS.map((p, i) => (
          <Travel key={`p${s}-${p.n}`} path={[[SND[0] + 45, SND[1]], [RCV[0] - 45, RCV[1]]]} until={p.n === 2 ? 0.45 : 1} label={lbl(i)} size="xs" tone={p.n === 2 ? 'danger' : toneAt(i)} absorb={p.n !== 2} delay={0.3 + i * 0.4} duration={1.6} />
        ))}
      <Label x={480} y={300} size="sm" tone="danger" show={s === 1 || s === 4} delay={1.6}>
        packet 2 lost
      </Label>

      {/* steps 2-3: TCP's single ordered buffer */}
      <Label x={BX - 20} y={410} size="sm" tone="muted" anchor="end" show={tcp && s >= 2}>
        TCP buffer
      </Label>
      <Cells x={BX} y={410} cell={CELL} gap={GAP} indices={false} values={buf} highlight={bufHi} show={tcp && s >= 2} stagger={0.08} />
      <Label x={BX - 20} y={560} size="sm" tone="muted" anchor="end" show={tcp && s >= 2}>
        app has
      </Label>
      <Cells x={BX} y={560} cell={CELL} gap={GAP} indices={false} values={app} highlight={appHi} show={tcp && s >= 2} delay={s === 3 ? 1.6 : 0.6} stagger={0.08} />
      <Label x={BX + 3 * (CELL + GAP) + 50} y={655} size="sm" tone="danger" wrap={460} show={s === 2} delay={1.4}>
        3 to 6 arrived, but wait behind the gap
      </Label>
      {s === 3 && <Travel key="re" path={[[SND[0] + 45, SND[1]], [RCV[0] - 45, RCV[1]]]} label="2A again" size="xs" tone="warning" absorb delay={0.2} duration={1.4} />}
      <Label x={500} y={655} size="sm" tone="muted" show={s === 3} delay={2.2}>
        one round trip later, everything comes out at once
      </Label>

      {/* steps 4-5: QUIC keeps order per stream */}
      <Swimlane x={150} y={360} w={700} h={100} title="stream A" tone="warning" active={s === 5} show={quic && s >= 4} delay={1.8} />
      <Swimlane x={150} y={470} w={700} h={100} title="stream B" tone="info" show={quic} delay={1.8} />
      <Swimlane x={150} y={580} w={700} h={100} title="stream C" tone="success" show={quic} delay={1.8} />
      <Cells x={430} y={410} cell={74} gap={8} indices={false} values={qa} highlight={{ 0: 'warning', 1: s === 5 ? 'warning' : 'danger', 2: 'warning' }} show={quic} delay={2.2} />
      <Cells x={430} y={520} cell={74} gap={8} indices={false} values={['3B', '6B']} highlight={{ 0: 'info', 1: 'info' }} show={quic} delay={2.6} />
      <Cells x={430} y={630} cell={74} gap={8} indices={false} values={['4C']} highlight={{ 0: 'success' }} show={quic} delay={2.8} />
      <Label x={760} y={520} size="xs" tone="info" show={s === 4} delay={3.2}>
        delivered now
      </Label>
      <Label x={760} y={630} size="xs" tone="success" show={s === 4} delay={3.4}>
        delivered now
      </Label>
      <Label x={760} y={410} size="xs" tone="danger" show={s === 4} delay={3.6}>
        only A waits
      </Label>
      {s === 5 && <Travel key="re3" path={[[SND[0] + 45, SND[1]], [RCV[0] - 45, RCV[1]]]} label="2A again" size="xs" tone="warning" absorb delay={0.2} duration={1.4} />}

      {/* step 6: summary */}
      <Label x={500} y={360} size="md" wrap={820} show={s === 6} delay={0.2}>
        TCP: one order for the whole connection, so one loss stalls every stream
      </Label>
      <Label x={500} y={500} size="md" tone="accent" wrap={820} show={s === 6} delay={0.9}>
        QUIC: one order per stream, so a loss stalls only its own stream
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One gap stalls the line',
  steps: [
    { caption: '**Head-of-line blocking**: the first item in a line is stuck, so everything behind it waits, even items that are ready. HTTP/2 removed this between HTTP responses. But it hides one level lower.', duration: 11000 },
    { caption: 'HTTP/2 sends three streams, A, B and C, over **one TCP connection**. Six packets leave, their streams mixed. Packet 2, part of stream A, is lost on the way.', duration: 11000 },
    {
      caption: 'TCP promises the app bytes **in order**. Packets 3 to 6 arrive, holding complete B and C data, but TCP sees a gap at 2. It keeps them in its buffer, and the app gets only packet 1.',
      duration: 13000,
      checkpoint: {
        prompt: 'Packets 3 to 6 have arrived; they include all of stream C\'s data. Does the browser get stream C now?',
        options: ['Yes, C has nothing to do with the lost packet', 'No, TCP holds everything after the gap until packet 2 arrives', 'Only if the browser asks again'],
        answer: 1,
        explanation: 'TCP knows nothing about HTTP/2 streams. It only sees one numbered byte stream, and it never delivers past a gap.',
      },
    },
    { caption: 'After a round trip the server resends packet 2. The gap closes and everything pours out at once. Streams B and C waited for a loss that was not theirs. On weak mobile signals this happens often.', duration: 13000 },
    { caption: '**HTTP/3** runs on **QUIC**, a transport on top of UDP that knows about streams and keeps order **per stream**. The same packet is lost, but B and C are handed to the browser immediately. Only A waits.', duration: 13500 },
    { caption: 'When packet 2 is resent, stream A fills its own gap and carries on. The loss cost one stream a round trip, not the whole connection.', duration: 9500 },
    { caption: 'Interview answer: HTTP/2 fixed head-of-line blocking at the HTTP level, but its streams share one ordered TCP byte stream, so one lost packet stalls them all. QUIC orders each stream separately, so a loss blocks only its stream.', duration: 13000 },
  ],
  Scene,
});

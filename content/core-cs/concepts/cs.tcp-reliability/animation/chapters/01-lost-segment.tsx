'use client';
import { Arrow, Box, Cells, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sender info · receiver accent
 *   segments in flight warning · ACKs in flight success
 *   the lost segment and its expiring timer danger · acknowledged data success
 * Segments are numbered 1, 2, 3… for simplicity (real TCP numbers bytes).
 */

const SND_X = 130;
const RCV_X = 870;
const DATA_Y = 235;
const ACK_Y = 315;
const FROM = SND_X + 95;
const TO = RCV_X - 95;
const SEGS = [1, 2, 3, 4, 5];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;

  // what the receiver holds, per step
  const rcv = c.pick<(number | null)[]>({ 0: [null, null, null, null, null], 1: [1, 2, null, null, null], 2: [1, 2, null, 4, 5], 4: [1, 2, 3, 4, 5] });
  const rcvHi: Record<number, Tone> = {};
  rcv.forEach((v, i) => {
    if (v !== null) rcvHi[i] = s === 2 && i >= 3 ? 'warning' : 'success';
  });
  if (s === 2 || s === 3) rcvHi[2] = 'danger';

  // sender: acknowledged = success, waiting for an ACK = warning
  const sndHi: Record<number, Tone> = {};
  SEGS.forEach((n, i) => {
    if (s >= 1 && n <= 2) sndHi[i] = 'success';
    if ((s === 2 || s === 3) && n >= 3) sndHi[i] = n === 3 && s === 3 ? 'danger' : 'warning';
    if (s >= 4) sndHi[i] = 'success';
  });

  const app = s >= 4 ? '1 2 3 4 5' : s >= 1 ? '1 2' : '';

  const seg = (n: number, i: number, lost = false) => (
    <Travel key={`seg${n}-${s}`} path={[[FROM, DATA_Y], [TO, DATA_Y]]} until={lost ? 0.45 : 1} label={String(n)} size="xs" tone={lost ? 'danger' : 'warning'} absorb={!lost} duration={1.5} delay={0.3 + i * 0.5} />
  );
  const ack = (label: string, i: number, base: number) => (
    <Travel key={`ack${label}${i}-${s}`} path={[[TO, ACK_Y], [FROM, ACK_Y]]} label={label} size="xs" tone="success" absorb duration={1.5} delay={base + i * 0.5} />
  );

  return (
    <>
      <SceneTitle sub="number it, acknowledge it, resend what goes missing">How TCP makes delivery reliable</SceneTitle>

      <Box x={SND_X} y={275} w={190} h={150} label="sender" labelSize="sm" tone="info" fill="soft" show={main} />
      <Box x={RCV_X} y={275} w={190} h={150} label="receiver" labelSize="sm" tone="accent" fill="soft" show={main} />
      <Arrow from={[FROM, DATA_Y]} to={[TO, DATA_Y]} tone="faint" dashed width="hair" show={main} label={s <= 1 ? 'segments' : undefined} labelSize="xs" />
      <Arrow from={[TO, ACK_Y]} to={[FROM, ACK_Y]} tone="faint" dashed width="hair" show={main} label={s <= 1 ? 'ACKs' : undefined} labelSize="xs" labelOffset={-24} />

      {/* traffic per step */}
      {s === 1 && [1, 2].map((n, i) => seg(n, i))}
      {s === 1 && ack('ACK 3', 0, 2.6)}
      {s === 2 && [3, 4, 5].map((n, i) => seg(n, i, n === 3))}
      {s === 2 && [0, 1].map((i) => ack('ACK 3', i, 2.8))}
      <Label x={500} y={DATA_Y - 45} size="sm" tone="danger" show={s === 2} delay={1.2}>
        3 lost
      </Label>
      {s === 3 && <Travel key="resend" path={[[FROM, DATA_Y], [TO, DATA_Y]]} label="3 again" size="xs" tone="warning" glow absorb duration={1.6} delay={2.8} />}
      {s === 4 && ack('ACK 6', 0, 0.4)}

      {/* the sender's copies and the receiver's buffer */}
      <Cells x={50} y={470} cell={68} gap={8} values={SEGS} highlight={sndHi} indices={false} label="sender keeps a copy until ACKed" show={main} />
      <Cells x={570} y={470} cell={68} gap={8} values={rcv} highlight={rcvHi} indices={false} label="receiver buffer" show={main} />
      <Meter x={50} y={560} w={372} value={s === 2 ? 0.55 : s === 3 ? 1 : 0} tone={s === 3 ? 'danger' : 'warning'} label="timer for segment 3" valueLabel={s === 3 ? 'expired' : ''} duration={s === 3 ? 2.4 : 3} delay={0.3} show={s === 2 || s === 3} />
      <Label x={760} y={560} size="sm" tone="warning" wrap={440} show={s === 2} delay={2}>
        4 and 5 held back: gap at 3
      </Label>
      <Box x={760} y={640} w={380} h={64} label={`app gets: ${app}`} labelSize="sm" mono tone="accent" fill={s === 4 ? 'soft' : 'surface'} glow={s === 4} glowTone="success" show={main && s >= 1} delay={s === 4 ? 1.4 : 0} />

      {/* step 5: fast retransmit */}
      {['ACK 3', 'ACK 3', 'ACK 3'].map((a, i) => (
        <Box key={i} x={180 + i * 170} y={300} w={150} h={70} label={a} labelSize="sm" mono tone="success" fill="soft" show={s === 5} delay={0.3 + i * 0.4} />
      ))}
      <Arrow from={[600, 300]} to={[700, 300]} tone="muted" show={s === 5} delay={1.6} />
      <Box x={810} y={300} w={190} h={70} label="resend 3 now" labelSize="sm" tone="warning" fill="soft" glow glowTone="warning" show={s === 5} delay={1.8} />
      <Label x={500} y={430} size="sm" tone="muted" wrap={820} show={s === 5} delay={2.3}>
        Repeated ACKs for the same number mean later segments are arriving but one is missing. No need to wait for the timer.
      </Label>

      {/* step 6: damage and duplicates */}
      <Box x={270} y={380} w={400} h={230} tag="damaged segment" label="checksum fails" sub="dropped, then treated as lost" labelSize="sm" tone="danger" fill="soft" show={s === 6} />
      <Box x={730} y={380} w={400} h={230} tag="segment arrives twice" label="same number seen" sub="the extra copy is discarded" labelSize="sm" tone="accent" fill="soft" show={s === 6} delay={0.4} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Number the data, ACK the next number expected, keep copies with a timer, resend on timeout or repeated ACKs.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A lost segment, recovered',
  steps: [
    { caption: 'TCP cuts the data into **segments** and gives each a **sequence number**. (Real TCP numbers every byte; we number whole segments to keep it simple.) The numbers let the receiver order the data and spot gaps.', duration: 12000 },
    { caption: 'Segments 1 and 2 arrive. The receiver replies **ACK 3**, meaning "I have everything before 3". The sender can now drop its copies of 1 and 2, and the app gets them.', duration: 11500 },
    { caption: 'Segments 3, 4 and 5 go out, and **3 is lost**. The receiver stores 4 and 5 but cannot hand them to the app: there is a gap. It keeps answering **ACK 3**.', duration: 12500 },
    {
      caption: 'The sender started a **timer** when it sent segment 3. No ACK beyond 3 arrives, the timer **runs out**, and the sender **retransmits** segment 3.',
      duration: 11500,
      checkpoint: {
        prompt: 'The sender keeps receiving "ACK 3" and segment 3 never arrived. What will make the sender resend it?',
        options: ['The receiver asks for a fresh connection', 'Its timer for segment 3 runs out', 'Nothing: segment 3 is lost for good'],
        answer: 1,
        explanation: 'Every sent segment has a timer. If no ACK covers it in time, the sender resends it from the copy it kept.',
      },
    },
    { caption: 'Segment 3 arrives. The receiver now has 1 to 5, hands them to the app **in order**, and sends **ACK 6**. Every copy on the sender side is acknowledged.', duration: 11000 },
    { caption: 'A faster trigger: **fast retransmit**. Several repeated ACKs for the same number, typically three, tell the sender a segment is missing while later ones arrive, so it resends at once.', duration: 11500 },
    { caption: 'Each segment also carries a **checksum**, a value computed from its contents. A damaged segment fails it and is dropped, then handled like a lost one. A duplicate copy is recognised by its number and discarded.', duration: 12500 },
    { caption: 'The interview answer: TCP numbers its data, the receiver ACKs the next number it expects, and the sender keeps each segment with a timer. A timeout or repeated ACKs trigger a retransmission.', duration: 10500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Ana's side info · Bo's side success · chat service and store ink
 *   the message in flight warning · acknowledgements and receipts accent
 *   offline or expired danger
 * Sequence numbers, the 30-second heartbeat and the 60-second expiry are illustrative.
 */

const Y = 430;
const ANA = 90;
const SA = 275;
const CHAT = 500;
const SB = 725;
const BO = 910;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 6;
  const boOffline = s === 5;
  const anaStatus = c.pick<string>({ 0: '', 1: 'hi ✓', 3: 'hi ✓✓', 4: 'hi ✓✓ read', 5: 'lunch? ✓' });
  const registry = boOffline ? 'ana → A · bo: none' : 'ana → A · bo → B';
  const presence = s >= 7;

  return (
    <>
      <SceneTitle sub="store first, then push, then acknowledge">Chat delivery and presence</SceneTitle>

      {/* actors */}
      <NetNode kind="client" x={ANA} y={Y} size={90} label="Ana" tone="info" show={flow} />
      <Box x={SA} y={Y} w={150} h={70} labelSize="sm" label="server A" tone="info" fill="soft" show={flow} />
      <Box x={CHAT} y={Y} w={170} h={70} labelSize="sm" label="chat service" show={flow} />
      <Box x={SB} y={Y} w={150} h={70} labelSize="sm" label="server B" tone={boOffline ? 'faint' : 'success'} fill={boOffline ? 'none' : 'soft'} dashed={boOffline} show={flow} />
      <NetNode kind="client" x={BO} y={Y} size={90} label="Bo" sub={boOffline ? 'offline' : undefined} tone={boOffline ? 'danger' : 'success'} show={flow} />
      <Arrow from={[ANA + 48, Y]} to={[SA - 78, Y]} head="both" tone="info" show={flow} />
      <Arrow from={[SA + 78, Y]} to={[CHAT - 88, Y]} head="both" tone="muted" show={flow} />
      <Arrow from={[CHAT + 88, Y]} to={[SB - 78, Y]} head="both" tone="muted" dashed={boOffline} show={flow} />
      <Arrow from={[SB + 78, Y]} to={[BO - 48, Y]} head="both" tone="success" dashed={boOffline} show={flow} />
      <Label x={(ANA + SA) / 2} y={Y - 75} size="xs" tone="faint" show={s === 0}>
        WebSocket
      </Label>
      <Label x={(SB + BO) / 2} y={Y - 75} size="xs" tone="faint" show={s === 0}>
        WebSocket
      </Label>
      <Box x={CHAT} y={240} w={380} h={74} label="registry" sub={registry} mono tone={boOffline ? 'danger' : 'muted'} fill="surface" show={flow} />
      <Arrow from={[CHAT, Y - 37]} to={[CHAT, 279]} head="both" tone="muted" dashed show={flow && s >= 2} />
      <NetNode kind="db" x={CHAT} y={630} size={80} label="message store" sub={s >= 5 ? 'seq 41, 42' : s >= 1 ? 'seq 41: "hi"' : undefined} show={flow} />
      <Arrow from={[CHAT, Y + 37]} to={[CHAT, 588]} tone="muted" show={flow} />
      <Label x={ANA} y={560} size="sm" mono tone="accent" show={flow && !!anaStatus} delay={s === 1 ? 1.8 : s === 3 ? 1.6 : s === 4 ? 1.6 : 1.8}>
        {anaStatus}
      </Label>

      {/* step 1: store first, then "sent" */}
      {s === 1 && <Travel key="m1" path={[[ANA + 48, Y], [CHAT, Y], [CHAT, 590]]} label="hi" tone="warning" absorb duration={1.4} />}
      {s === 1 && <Travel key="a1" path={[[CHAT - 88, Y + 20], [ANA + 48, Y + 20]]} label="✓" size="xs" tone="accent" absorb delay={1.5} duration={0.6} />}
      {/* step 2: route through the registry to Bo */}
      {s === 2 && <Travel key="m2" path={[[CHAT + 88, Y], [BO - 48, Y]]} label="hi" tone="warning" absorb delay={0.8} duration={1} />}
      <Label x={BO} y={560} size="sm" mono tone="success" show={s >= 2 && s <= 4} delay={s === 2 ? 1.8 : 0}>
        hi
      </Label>
      {/* step 3: device ack -> delivered */}
      {s === 3 && <Travel key="d3" path={[[BO - 48, Y + 20], [ANA + 48, Y + 20]]} label="✓✓" size="xs" tone="accent" absorb duration={1.4} />}
      {/* step 4: read receipt */}
      {s === 4 && <Travel key="r4" path={[[BO - 48, Y + 20], [ANA + 48, Y + 20]]} label="read" size="xs" tone="accent" absorb delay={0.2} duration={1.4} />}
      {/* step 5: Bo offline */}
      {s === 5 && <Travel key="m5" path={[[ANA + 48, Y], [CHAT, Y], [CHAT, 590]]} label="lunch?" tone="warning" absorb duration={1.4} />}
      <Label x={BO} y={300} size="xs" tone="danger" wrap={170} show={s === 5} delay={1.6}>
        push notification only
      </Label>
      {/* step 6: reconnect and sync by sequence number */}
      {s === 6 && <Travel key="q6" path={[[BO - 48, Y - 18], [CHAT + 88, Y - 18]]} label="after 41?" size="xs" tone="success" absorb duration={1} />}
      {s === 6 && <Travel key="g6" path={[[CHAT + 88, Y + 18], [BO - 48, Y + 18]]} label="42" size="xs" tone="warning" absorb delay={1.1} duration={1} />}
      <Label x={BO} y={575} size="sm" mono tone="success" show={s === 6} delay={2.1}>
        {'41 hi\n42 lunch?'}
      </Label>

      {/* steps 7-8: presence by heartbeat */}
      <NetNode kind="client" x={170} y={430} size={100} label="Bo's phone" sub={s === 8 ? 'silent' : undefined} tone={s === 8 ? 'faint' : 'success'} show={presence && s <= 8} />
      <Box x={640} y={430} w={380} h={110} label="presence service" sub="bo: online · expires in 60 s" mono tone="success" fill="soft" show={presence && s <= 8} />
      <Box x={640} y={430} w={380} h={110} label="presence service" sub="bo: offline · last seen 10:42" mono tone="danger" fill="surface" show={s === 8} delay={4} />
      {s === 7 && [0, 1, 2].map((k) => <Travel key={`hb${k}`} path={[[225, 430], [446, 430]]} label="♥" size="xs" tone="success" absorb delay={0.4 + k * 1.2} duration={0.8} />)}
      <Meter x={460} y={560} w={360} value={s === 7 ? 1 : 0} tone={s === 8 ? 'danger' : 'success'} label="time left before expiry" duration={s === 8 ? 4 : 0.4} show={presence && s <= 8} />
      <Label x={640} y={650} size="sm" tone="muted" wrap={520} show={s === 7} delay={1}>
        a heartbeat every 30 s renews the entry
      </Label>
      <Label x={640} y={650} size="sm" tone="danger" wrap={520} show={s === 8} delay={3.5}>
        no heartbeats: the entry expires on its own
      </Label>

      <Label x={500} y={390} size="md" wrap={840} show={s === 9} delay={0.2}>
        Store with a sequence number (sent), push over the recipient's open connection (delivered), acknowledge on open (read); offline users sync after their last number; presence is an expiring heartbeat.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sent, delivered, read',
  steps: [
    { caption: 'Each online phone keeps a **WebSocket** open to a connection server: a two-way connection that stays open, so the server can push messages instantly. A **registry** records which server holds each user.', duration: 11500 },
    { caption: 'Ana sends "hi". It travels through server A to the chat service, which **stores it first**, with sequence number 41. Only then does Ana get an acknowledgement: one tick, **sent**. From now on the message cannot be lost.', duration: 13000 },
    { caption: 'The chat service asks the registry where Bo is: server B. It pushes the message there, and server B pushes it down Bo\'s open connection to his phone.', duration: 10500 },
    { caption: 'Bo\'s phone acknowledges receipt, and that acknowledgement travels back to Ana: two ticks, **delivered**. Each state is just a small message going the other way.', duration: 10500 },
    { caption: 'Bo opens the chat. His phone sends a **read receipt**, and Ana sees "read". Sent, delivered and read are three acknowledgements from three different moments.', duration: 10500 },
    {
      caption: 'Now Bo is offline: the registry has no entry for him. Ana sends "lunch?". The chat service stores it as 42 and Ana sees sent; Bo\'s phone only gets a push notification, the phone\'s system alert.',
      duration: 13000,
      checkpoint: {
        prompt: 'Bo is offline when Ana sends message 42. What happens to it?',
        options: ['It is dropped, Ana must resend', 'It stays stored; Bo\'s app fetches it when it reconnects', 'The server keeps retrying Bo forever'],
        answer: 1,
        explanation: 'The message was stored before anything else. Delivery to Bo can happen any time later.',
      },
    },
    { caption: 'Bo reconnects. His app asks for "everything after 41", the last **sequence number** it has, and receives 42. Phones sort by these server-assigned numbers, never by their own clocks, so everyone sees the same order.', duration: 13000 },
    { caption: '**Presence**: phones lose signal without saying goodbye, so "online" comes from **heartbeats**. Bo\'s phone sends a tiny ping every 30 seconds (illustrative); each one renews `bo: online` with an expiry.', duration: 12000 },
    { caption: 'Bo\'s phone goes silent. No goodbye arrives, but nothing needs to: the entry simply expires, and Bo shows as offline with a "last seen" time. Presence changes go only to people currently looking at Bo.', duration: 12500 },
    { caption: 'The interview answer: store each message with a per-chat sequence number (sent), push it over the recipient\'s open connection (delivered), acknowledge on open (read). Offline users sync from their last number; presence is an expiring heartbeat.', duration: 12500 },
  ],
  Scene,
});

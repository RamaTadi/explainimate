'use client';
import { Arrow, Box, Label, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pipeline stages ink · the event in flight warning · channels: push info, email success, SMS muted
 *   a dropped duplicate or a failing provider danger · high-priority work accent
 * Keys, preferences and retry delays are illustrative.
 */

const Y = 400;
const EV = 105;
const DEDUP = 295;
const PREF = 480;
const QX = 680;
const PX = 885;
const CH: { id: string; y: number; tone: Tone }[] = [
  { id: 'push', y: 260, tone: 'info' },
  { id: 'email', y: 400, tone: 'success' },
  { id: 'SMS', y: 540, tone: 'muted' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = s >= 1 && s <= 5;
  const smsOff = s >= 3;
  const emailDown = s === 5;

  return (
    <>
      <SceneTitle sub="dedup, preferences, priority, retries">Notification pipelines</SceneTitle>

      <Box x={500} y={300} w={560} h={90} label="event: order 77 shipped" sub="published to a pub/sub topic" mono labelSize="sm" tone="warning" fill="soft" show={s === 0} />
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        Goal: Bo gets it on the right channels, exactly once, quickly, even when a provider is down.
      </Label>

      {/* the pipeline */}
      <Box x={EV} y={Y} w={150} h={80} label="event" sub="evt-77" labelSize="sm" tone="warning" fill="soft" show={pipe} />
      <Box x={DEDUP} y={Y} w={150} h={80} label="dedup" labelSize="sm" tone={s === 2 ? 'danger' : 'ink'} glow={s === 2} glowTone="danger" show={pipe} />
      <Box x={PREF} y={Y} w={170} h={80} label="preferences" labelSize="sm" glow={s === 3} show={pipe} />
      <Arrow from={[EV + 77, Y]} to={[DEDUP - 77, Y]} tone="muted" show={pipe} />
      <Arrow from={[DEDUP + 77, Y]} to={[PREF - 87, Y]} tone="muted" show={pipe} />
      {CH.map((ch) => (
        <Box key={`q${ch.id}`} x={QX} y={ch.y} w={150} h={70} label={`${ch.id} queue`} labelSize="sm" tone={ch.id === 'SMS' && smsOff ? 'faint' : ch.tone} fill={ch.id === 'SMS' && smsOff ? 'none' : 'soft'} dashed={ch.id === 'SMS' && smsOff} show={pipe} />
      ))}
      {CH.map((ch) => (
        <Arrow key={`a${ch.id}`} from={[PREF + 87, Y]} to={[QX - 78, ch.y]} tone={ch.id === 'SMS' && smsOff ? 'faint' : ch.tone} dashed={ch.id === 'SMS' && smsOff} show={pipe} />
      ))}
      {CH.map((ch) => (
        <Box key={`p${ch.id}`} x={PX} y={ch.y} w={170} h={70} label={`${ch.id} provider`} labelSize="xs" tone={emailDown && ch.id === 'email' ? 'danger' : ch.id === 'SMS' && smsOff ? 'faint' : ch.tone} fill="surface" show={pipe} />
      ))}
      {CH.map((ch) => (
        <Arrow key={`w${ch.id}`} from={[QX + 77, ch.y]} to={[PX - 87, ch.y]} tone="muted" show={pipe && s >= 1} />
      ))}
      <Label x={782} y={205} size="xs" tone="faint" show={pipe}>
        workers
      </Label>
      {s === 1 && <Travel key="e1" path={[[EV, Y], [PREF, Y], [QX - 78, 260]]} label="evt-77" size="xs" tone="warning" absorb duration={1.6} />}
      {s === 1 && <Travel key="e1b" path={[[EV, Y], [PREF, Y], [QX - 78, 400]]} label="evt-77" size="xs" tone="warning" absorb delay={0.2} duration={1.6} />}

      {/* step 2: duplicate dropped */}
      {s === 2 && <Travel key="d1" path={[[EV, Y], [DEDUP - 20, Y]]} label="evt-77 again" size="xs" tone="danger" absorb delay={0.3} duration={1} />}
      <Label x={DEDUP} y={Y + 80} size="xs" mono tone="danger" show={s === 2} delay={1.2}>
        seen: evt-77:bo
      </Label>
      <Label x={DEDUP} y={Y + 110} size="xs" tone="danger" show={s === 2} delay={1.4}>
        duplicate dropped
      </Label>

      {/* step 3: preferences */}
      <Label x={440} y={Y + 100} size="xs" mono tone="muted" show={s === 3} delay={0.4}>
        {'bo: push ✓ email ✓\nSMS ✗ · no night promos'}
      </Label>
      {s === 3 && <Travel key="p1" path={[[PREF + 87, Y], [QX - 78, 260]]} label="push" size="xs" tone="info" absorb delay={0.8} duration={0.9} />}
      {s === 3 && <Travel key="p2" path={[[PREF + 87, Y], [QX - 78, 400]]} label="email" size="xs" tone="success" absorb delay={1} duration={0.9} />}

      {/* step 4: priority queues */}
      <Queue x={60} y={620} slot={96} capacity={1} items={[{ id: 'otp', label: 'code', tone: 'accent' }]} label="high" show={s === 4} />
      <Queue x={200} y={620} slot={96} capacity={3} items={[1, 2, 3].map((k) => ({ id: `promo${k}`, label: 'promo', tone: 'muted' as Tone }))} label="low priority" show={s === 4} delay={0.3} />
      <Label x={760} y={650} size="sm" tone="accent" wrap={360} show={s === 4} delay={0.9}>
        workers drain high first: a promo blast never delays a login code
      </Label>

      {/* step 5: retries with backoff, then dead-letter */}
      {s === 5 && [0, 1, 2].map((k) => <Travel key={`r${k}`} path={[[QX + 77, 410], [PX - 87, 410]]} label={`try ${k + 1}`} size="xs" tone="danger" absorb delay={0.3 + [0, 1, 2.5][k]!} duration={0.7} />)}
      <Label x={PX} y={470} size="xs" tone="danger" show={s === 5} delay={0.6}>
        retry: 1 s, 2 s, 4 s
      </Label>
      <Box x={PX} y={680} w={190} h={70} label="dead-letter queue" labelSize="xs" tone="danger" dashed show={s === 5} delay={4} />
      <Arrow from={[985, 410]} to={[975, 642]} tone="danger" dashed show={s === 5} delay={4} />
      <Label x={QX - 120} y={660} size="xs" tone="info" wrap={260} show={s === 5} delay={1}>
        push keeps flowing meanwhile
      </Label>

      <Label x={500} y={390} size="md" wrap={840} show={s === 6} delay={0.2}>
        Publish events; dedup by event and user, apply preferences and rate limits, route to per-channel priority queues; workers retry with backoff and dead-letter what keeps failing.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From event to phone',
  steps: [
    { caption: 'Order 77 ships. The order service publishes an event to a **pub/sub** topic and moves on. A notification service must turn it into messages for Bo: the right channels, exactly once, quickly, even if a provider is down.', duration: 12000 },
    { caption: 'The **notification pipeline**: the event passes dedup and preferences, then lands in **per-channel queues**. Workers take messages from each queue and call the outside providers. Queues between stages let each part scale and fail on its own.', duration: 13000 },
    { caption: 'Delivery is at least once, so `evt-77` can arrive twice. **Dedup** builds a key from the event and the user, `evt-77:bo`, stored with an expiry. The key already exists, so the copy is dropped: one notification, not two.', duration: 13000 },
    { caption: '**Preferences**: Bo allows push and email, not SMS, and no promotions at night. The service only creates messages for allowed channels, and a per-user rate limit stops floods.', duration: 11000 },
    { caption: '**Priority**: each channel has a high and a low priority queue, and workers drain high first. A marketing blast to millions waits its turn, and someone\'s login code still arrives in seconds.', duration: 11500 },
    {
      caption: 'The email provider starts failing. The worker retries with **exponential backoff**, waiting 1, 2, then 4 seconds so it does not hammer the provider. After the last attempt, the message moves to a **dead-letter queue** for engineers to inspect. Push keeps flowing.',
      duration: 14500,
      checkpoint: {
        prompt: 'The email provider returns an error for Bo\'s message. What should the email worker do?',
        options: ['Retry immediately, in a tight loop, until it works', 'Drop the message', 'Retry with growing waits, then move it to a dead-letter queue'],
        answer: 2,
        explanation: 'Growing waits give the provider room to recover; a cap plus a dead-letter queue means nothing retries forever and nothing is silently lost.',
      },
    },
    { caption: 'The interview answer: publish events; a notification service deduplicates by event and user, applies preferences and rate limits, and routes to per-channel priority queues. Workers retry with backoff and dead-letter what keeps failing.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   payment provider info · your shop's server ink · events in flight warning
 *   failed deliveries and forged requests danger · accepted deliveries success · polling muted
 * Retry times are illustrative; real providers publish their own schedules.
 */

const PROV: [number, number] = [160, 300];
const SHOP: [number, number] = [840, 300];
const GO = (dy = 0): [number, number][] => [[PROV[0] + 60, PROV[1] + dy], [SHOP[0] - 60, SHOP[1] + dy]];
const BACK = (dy = 0): [number, number][] => [[SHOP[0] - 60, SHOP[1] + dy], [PROV[0] + 60, PROV[1] + dy]];

const EVENT = `POST /hooks/payments
Signature: 5f2a9c…
{"id": "evt_81", "type": "payment.succeeded"}`;

const HANDLER = `def handle_webhook(body, signature):
    expected = sign(SECRET, body)
    if not hmac.compare_digest(expected, signature):
        return 401                  # not the provider
    event = json.loads(body)
    if db.already_seen(event["id"]):
        return 200                  # duplicate
    db.save_for_processing(event)   # worker does the work
    return 200                      # reply fast`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pair = s <= 4;
  const attempts = c.pick<string[][]>({
    2: [['1', '0:00', '500 error'], ['2', '+1 min', 'timeout'], ['3', '+5 min', '200 OK']],
  });

  return (
    <>
      <SceneTitle sub="the provider calls you when something happens">Webhooks</SceneTitle>

      <NetNode kind="server" x={PROV[0]} y={PROV[1]} label="payment provider" size={100} tone="info" show={pair} />
      <NetNode kind="server" x={SHOP[0]} y={SHOP[1]} label="your shop" sub="/hooks/payments" size={100} tone={s === 2 ? 'danger' : 'ink'} show={pair} />

      {/* step 0: polling */}
      {s === 0 &&
        [0, 1, 2].map((i) => <Travel key={`poll${i}`} path={BACK(-20)} label="any news?" size="xs" tone="muted" absorb delay={0.2 + i * 1.6} duration={0.8} />)}
      {s === 0 &&
        [0, 1, 2].map((i) => <Travel key={`no${i}`} path={GO(20)} label={i === 2 ? 'paid!' : 'no'} size="xs" tone={i === 2 ? 'success' : 'muted'} absorb delay={1 + i * 1.6} duration={0.8} />)}
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 0} delay={5}>
        polling: most requests return nothing, and news waits for the next poll
      </Label>

      {/* step 1: the webhook */}
      {s === 1 && <Travel key="hook" path={GO()} label="POST evt_81" size="xs" tone="warning" absorb delay={0.6} duration={1.2} />}
      {s === 1 && <Travel key="ok" path={BACK(30)} label="200 OK" size="xs" tone="success" absorb delay={2.1} duration={0.9} />}
      <CodeBlock x={110} y={450} w={780} code={EVENT} lang="text" highlight={[3]} lineNumbers={false} show={s === 1} delay={0.4} />

      {/* step 2: retries */}
      {s === 2 &&
        [0, 1, 2].map((i) => <Travel key={`try${i}`} path={GO(-10 + i * 10)} label={`try ${i + 1}`} size="xs" tone={i === 2 ? 'success' : 'danger'} absorb delay={0.3 + i * 1.5} duration={1} />)}
      <Table x={210} y={440} columns={['attempt', 'when', 'result']} colW={[160, 180, 240]} rowH={50} rows={attempts} highlightRows={{ 0: 'danger', 1: 'danger', 2: 'success' }} show={s === 2} delay={0.6} stagger={0.5} />

      {/* step 3: the lost reply and dedup */}
      {s === 3 && <Travel key="d1" path={GO(-15)} label="evt_81" size="xs" tone="warning" absorb delay={0.2} duration={1} />}
      {s === 3 && <Travel key="lost" path={BACK(15)} until={0.45} label="200 OK" size="xs" tone="danger" delay={1.4} duration={1} />}
      {s === 3 && <Travel key="d2" path={GO(-15)} label="evt_81 again" size="xs" tone="warning" absorb delay={3} duration={1} />}
      <Label x={500} y={360} size="xs" tone="danger" show={s === 3} delay={2.2}>
        reply lost
      </Label>
      <Box x={760} y={490} w={240} h={70} label="seen: evt_81" mono labelSize="sm" tone="success" fill="soft" glow={s === 3} glowTone="success" show={s === 3} delay={1.2} />
      <Label x={760} y={560} size="xs" tone="success" show={s === 3} delay={4.2}>
        already seen: reply 200, do nothing
      </Label>

      {/* step 4: signatures */}
      <NetNode kind="user" x={PROV[0]} y={560} label="anyone" size={84} tone="danger" show={s === 4} />
      {s === 4 && <Travel key="real" path={GO()} label="body + signature" size="xs" tone="warning" absorb delay={0.3} duration={1.1} />}
      {s === 4 && <Travel key="fake" path={[[PROV[0] + 50, 560], [SHOP[0] - 60, 340]]} label="fake: paid!" size="xs" tone="danger" absorb delay={2.2} duration={1.2} />}
      <Box x={SHOP[0]} y={470} w={250} h={70} label="recompute and compare" labelSize="xs" tone="ink" fill="surface" show={s === 4} delay={0.6} />
      <Label x={SHOP[0]} y={540} size="xs" tone="success" show={s === 4} delay={1.5}>
        match: accept
      </Label>
      <Label x={SHOP[0]} y={575} size="xs" tone="danger" show={s === 4} delay={3.5}>
        no match: 401 rejected
      </Label>

      <CodeBlock x={30} y={175} w={940} code={HANDLER} highlight={c.pick({ 5: [2, 3, 4], 6: [6, 7], 7: [8, 9] })} show={s >= 5} />
      <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={s >= 5} delay={0.4}>
        {c.pick({ 5: 'verify first: only the provider knows the secret', 6: 'dedupe by event id: retries make repeats normal', 7: 'reply fast; slow work goes to a background worker' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Call me back',
  steps: [
    { caption: 'Your shop wants to know when a customer\'s payment succeeds. **Polling** means asking the payment provider "any news?" again and again. Most answers are "no", and the news waits until the next poll.', duration: 11500 },
    { caption: 'A **webhook** reverses it. You register a URL with the provider. When the event happens, the provider sends an HTTP `POST` to that URL with the event, here `evt_81`, and your server answers `200 OK` to confirm.', duration: 12000 },
    { caption: 'If your endpoint is down or slow, the delivery fails. The provider **retries** with growing waits until it gets a success reply. Retries are what make webhooks reliable, and what make repeats normal.', duration: 11500 },
    {
      caption: 'Your server handled `evt_81`, but its `200 OK` was lost on the way back. The provider retries and sends `evt_81` **again**. Your server finds the id in its list of seen events, replies 200 and does nothing.',
      duration: 13000,
      checkpoint: {
        prompt: 'You processed evt_81, but your 200 reply never reached the provider. What happens next?',
        options: ['Nothing: it was processed', 'The provider sends evt_81 again', 'The provider cancels the payment'],
        answer: 1,
        explanation: 'The provider only knows it got no success reply, so it retries. Your handler must recognise the repeated event id and skip it.',
      },
    },
    { caption: 'Your URL is public, so **anyone** can POST a fake "payment succeeded". The provider **signs** each body with a secret only you and it share. You recompute the signature: a match is accepted, a forgery is rejected with 401.', duration: 13000 },
    { caption: 'A good handler, step one: **verify the signature** before trusting anything in the body. A constant-time compare avoids leaking the secret through timing.', duration: 10000 },
    { caption: 'Step two: **deduplicate** by event id. Retries mean the same event can arrive more than once, and order is not guaranteed either.', duration: 9500 },
    { caption: 'Step three: store the event and **reply fast**, letting a background worker do the real work, so slow processing never causes timeouts and needless retries. That is the interview answer: verify, dedupe, acknowledge quickly.', duration: 12500 },
  ],
  Scene,
});

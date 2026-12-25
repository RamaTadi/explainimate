'use client';
import { CodeBlock, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client info · payments server ink · request in flight warning · lost reply muted
 *   double charge danger · idempotency key and saved result success
 */

const CLIENT: Point = [120, 300];
const SERVER: Point = [560, 300];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s >= 1 && s <= 5;
  const keyed = s >= 3;
  const charged = c.pick({ 0: 0, 1: 50, 2: 100, 3: 50 });
  const req = (k: string, d = 0.2) => <Travel key={k} path={[[CLIENT[0] + 50, 280], [SERVER[0] - 55, 280]]} label={keyed ? 'POST + key a1f9' : 'POST /payments'} size="xs" tone="warning" absorb delay={d} duration={1.2} />;
  const lostReply = (k: string, d: number) => <Travel key={k} path={[[SERVER[0] - 55, 330], [CLIENT[0] + 50, 330]]} label="201" size="xs" tone="muted" until={0.45} delay={d} duration={1.2} />;

  return (
    <>
      <SceneTitle sub="twice has the same effect as once">Idempotency</SceneTitle>

      {/* step 0: which methods are idempotent */}
      <Table
        x={60}
        y={170}
        columns={['request', 'run it twice', 'idempotent?']}
        colW={[330, 330, 220]}
        rowH={66}
        rows={[
          ['GET /users/7', 'read twice, no change', 'yes'],
          ['PUT /users/7 {name: Ana}', 'name is still Ana', 'yes'],
          ['DELETE /users/7', 'still deleted', 'yes'],
          ['POST /payments {$50}', 'two payments', 'no'],
        ]}
        highlightRows={{ 3: 'danger' }}
        show={s === 0}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.8}>
        setting a value is idempotent; adding or creating something is not
      </Label>

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={90} label="checkout app" tone="info" show={main} />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={96} label="payments API" tone="ink" show={main} />
      <Counter x={850} y={290} value={charged} size="lg" tone={charged > 50 ? 'danger' : charged > 0 ? 'success' : 'muted'} format={(v) => `$${Math.round(v)}`} show={main} delay={s === 1 || s === 2 ? 1.3 : 0} />
      <Label x={850} y={345} size="sm" tone="muted" show={main}>
        charged to the card
      </Label>

      {/* steps 1-2: no key */}
      {s === 1 && req('r1')}
      {s === 1 && lostReply('l1', 1.6)}
      <Label x={340} y={378} size="sm" tone="muted" show={s === 1 || s === 4} delay={2.4}>
        reply lost: timeout
      </Label>
      {s === 2 && req('r2')}
      <Label x={500} y={470} size="sm" tone="danger" weight={650} wrap={860} show={s === 2} delay={1.6}>
        the retry looks like a brand-new payment: charged twice
      </Label>

      {/* steps 3-5: with an idempotency key */}
      <CodeBlock x={60} y={450} w={420} lang="text" lineNumbers={false} code={'POST /payments\nIdempotency-Key: a1f9\n{"amount": 50}'} highlight={[2]} highlightTone="success" show={keyed && main} />
      <Table
        x={540}
        y={470}
        label="server: keys already handled"
        columns={['key', 'saved result']}
        colW={[140, 260]}
        rowH={58}
        rows={[['a1f9', '201 payment p77']]}
        highlightRows={s === 5 ? { 0: 'success' } : {}}
        show={keyed && main}
        delay={s === 3 ? 1.6 : 0}
      />
      {s === 3 && req('r3')}
      {s === 4 && req('r4')}
      {s === 4 && lostReply('l4', 1.6)}
      {s === 5 && req('r5')}
      {s === 5 && <Travel key="ok5" path={[[SERVER[0] - 55, 330], [CLIENT[0] + 50, 330]]} label="201 p77" size="xs" tone="success" absorb delay={1.8} duration={1.2} />}
      <Label x={740} y={630} size="sm" tone="success" weight={650} wrap={420} show={s === 5} delay={1.4}>
        key seen: return the saved result, charge nothing
      </Label>

      <Table
        x={60}
        y={170}
        columns={['rule', 'why']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['client makes one key per intended action', 'retries reuse it, new payments don\u2019t'],
          ['save key and result with the charge', 'a crash cannot split them'],
          ['same key, same saved response', 'the client cannot tell it was a repeat'],
          ['keep keys for a limited time', 'retries happen within minutes'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        An operation is idempotent if repeating it has the same effect as doing it once. POST is not, so payment APIs take an idempotency key and replay the saved result for a repeated key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Charge once',
  steps: [
    { caption: 'An operation is **idempotent** if doing it twice has the same effect as doing it once. Reading, setting a value, or deleting is idempotent: `GET`, `PUT` and `DELETE`. Creating something new with `POST` is not.', duration: 12500 },
    { caption: 'A checkout app sends `POST /payments` for $50. The server charges the card, but its reply is lost on the network. The app only sees a **timeout**: it cannot tell whether the charge happened.', duration: 11500 },
    { caption: 'The app does the sensible thing and **retries**. To the server the retry looks like a brand-new payment, so it charges again: $100 for one purchase.', duration: 10000 },
    { caption: 'Replay the purchase with the fix: an **idempotency key**. The app creates one unique key, `a1f9`, per payment it intends to make, and sends it in a header. The server charges once and saves the key with its result.', duration: 12000 },
    {
      caption: 'The reply is lost again, and the app retries with the **same** key `a1f9`.',
      duration: 8000,
      checkpoint: {
        prompt: 'The retry carries key a1f9, which the server has already saved. What does the server do?',
        options: ['Charges again: it is a new request', 'Returns the saved result without charging', 'Rejects the request with an error'],
        answer: 1,
        explanation: 'Seeing a known key means "I already did this". The server replays the stored response, so the client gets its answer and the card is charged once.',
      },
    },
    { caption: 'The server finds `a1f9`, skips the charge and returns the **saved result**, the same "201 payment p77". The card shows $50, and the app gets its answer. Retrying is now safe.', duration: 11500 },
    { caption: 'The rules: one key per intended action, reused only by retries; save the key and result in the same database transaction as the charge; return the same response for the same key; expire old keys after a while.', duration: 12500 },
    { caption: 'The interview answer: an operation is idempotent if repeating it changes nothing more. POST is not idempotent, so payment APIs accept an idempotency key, store it with the result and replay that result when the same key arrives again.', duration: 12000 },
  ],
  Scene,
});

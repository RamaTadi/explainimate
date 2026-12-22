'use client';
import { Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client 1 info · client 2 success · the lock service accent
 *   storage ink · the stale write danger · the pause warning
 */

const LOCK: [number, number] = [500, 215];
const C1: [number, number] = [150, 420];
const C2: [number, number] = [150, 620];
const STORE: [number, number] = [850, 520];

const CODE = `def write(self, data, token):
    if token < self.max_token:
        raise StaleLockError(token)   # an old lock holder
    self.max_token = token
    self.data = data`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const holder = s >= 3 ? 'client 2' : s >= 1 ? 'client 1' : '';
  const token = s >= 3 ? 34 : 33;

  return (
    <>
      <SceneTitle sub="a lock that expires, a holder that does not know">Fencing tokens</SceneTitle>

      {/* lock service with its TTL */}
      <Box x={LOCK[0]} y={LOCK[1]} w={330} h={80} label="lock service" sub={holder ? `held by ${holder} · token ${token}` : 'free'} labelSize="sm" tone="accent" fill="soft" glow={s === 3} show={main} />
      <Meter x={LOCK[0] - 150} y={300} w={300} value={s === 0 ? 0 : s === 2 ? 0 : 1} tone={s >= 3 ? 'success' : 'info'} label="TTL left" valueLabel={s === 0 ? '' : s === 2 ? 'expired' : '10 s'} duration={s === 2 ? 2.5 : 0.6} delay={s === 2 ? 0.5 : 0} show={main} />

      {/* clients and storage */}
      <NetNode kind="server" x={C1[0]} y={C1[1]} size={90} label="client 1" sub={s === 2 || s === 3 ? 'paused…' : s >= 1 ? 'token 33' : undefined} tone={s === 2 || s === 3 ? 'warning' : 'info'} glow={s === 2} show={main} />
      <NetNode kind="server" x={C2[0]} y={C2[1]} size={90} label="client 2" sub={s >= 3 ? 'token 34' : undefined} tone="success" show={main} />
      <NetNode kind="db" x={STORE[0]} y={STORE[1]} size={100} label="storage" sub={s >= 3 ? 'highest token: 34' : 'highest token: 0'} show={main} />

      {/* step 1: client 1 acquires */}
      {s === 1 && <Travel key="acq1" path={[[C1[0] + 45, C1[1] - 20], [LOCK[0] - 165, LOCK[1] + 20]]} label="acquire" tone="info" duration={0.8} absorb />}
      {s === 1 && <Travel key="tok1" path={[[LOCK[0] - 165, LOCK[1] + 40], [C1[0] + 45, C1[1]]]} label="33" tone="accent" delay={0.9} duration={0.8} absorb />}
      <Label x={225} y={420} size="sm" tone="warning" weight={650} anchor="start" wrap={330} show={s === 2 || s === 3}>
        frozen 15 s, thinks it still holds the lock
      </Label>

      {/* step 3: lock expires, client 2 takes it and writes */}
      {s === 3 && <Travel key="acq2" path={[[C2[0] + 45, C2[1] - 20], [LOCK[0] - 100, LOCK[1] + 40]]} label="acquire" tone="success" duration={0.9} absorb />}
      {s === 3 && <Travel key="tok2" path={[[LOCK[0] - 100, LOCK[1] + 40], [C2[0] + 45, C2[1] - 40]]} label="34" tone="accent" delay={1} duration={0.9} absorb />}
      {s === 3 && <Travel key="w2" path={[[C2[0] + 45, C2[1]], [STORE[0] - 50, STORE[1] + 20]]} label="write · 34" tone="success" delay={2} duration={1.1} absorb />}

      {/* step 4: client 1 wakes, its write is fenced off */}
      {s === 4 && <Travel key="w1" path={[[C1[0] + 45, C1[1]], [STORE[0] - 60, STORE[1] - 20], [STORE[0] - 140, STORE[1] - 110]]} label="write · 33" tone="danger" duration={1.6} absorb />}
      <Label x={640} y={390} size="sm" tone="danger" weight={650} show={s === 4} delay={1.2}>
        33 &lt; 34: rejected
      </Label>
      <Label x={620} y={690} size="sm" tone="muted" wrap={560} show={s === 4} delay={1.8}>
        without the token check, client 1 would overwrite client 2's data
      </Label>

      {/* the check, in code */}
      <CodeBlock x={40} y={160} w={920} code={CODE} highlight={[2, 3]} highlightTone="danger" title="storage: reject older tokens" show={s >= 5} />
      <Label x={500} y={495} size="sm" tone="ink" wrap={860} show={s >= 5} delay={0.4}>
        every grant gets a bigger token · every write carries it · storage keeps the highest
      </Label>
      <Label x={500} y={575} size="sm" tone="muted" wrap={860} show={s >= 6}>
        safety comes from the storage's check, not from the client's belief that it holds the lock
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The stale holder',
  steps: [
    { caption: 'Two servers must never write the same data at once. A **lock service** hands a lock to one client at a time. The lock has a **TTL** (time to live): it expires by itself, so a crashed holder cannot block everyone forever.', duration: 12000 },
    { caption: 'Client 1 acquires the lock, valid for 10 seconds. With it comes a **fencing token**: 33, a number the lock service increases on every grant.', duration: 9500 },
    { caption: 'Client 1 **pauses** for 15 seconds, for example a long garbage-collection pause or a slow network. It cannot notice. Meanwhile the TTL runs out and the lock expires.', duration: 11000 },
    { caption: 'Client 2 acquires the free lock and gets token **34**. It writes to storage with its token. Storage records 34 as the highest token it has seen.', duration: 10500 },
    {
      caption: 'Client 1 wakes up, still sure it holds the lock, and writes with token 33. Storage sees 33 is lower than 34 and **rejects** it. Without that check, client 1 would silently overwrite client 2\'s work.',
      duration: 12500,
      checkpoint: {
        prompt: 'Client 1 wakes up after its lock expired and client 2 has written. It now writes with token 33. With fencing, what happens?',
        options: ['The write succeeds: client 1 had the lock', 'Storage rejects it because 33 < 34', 'The lock service blocks client 1'],
        answer: 1,
        explanation: 'The storage remembers the highest token it accepted (34). Any write with an older token comes from a stale holder and is refused.',
      },
    },
    { caption: 'The check lives in the storage: reject a token lower than the highest seen, otherwise record it and write. Checking the lock in the client is not enough, because the pause can strike between the check and the write.', duration: 12000 },
    { caption: 'The interview answer: a distributed lock needs a TTL, but a paused holder can outlive it. Hand out increasing fencing tokens and have the storage reject writes with an older token.', duration: 10000 },
  ],
  Scene,
});

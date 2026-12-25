'use client';
import { Arrow, CodeBlock, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the user's requests info · servers ink · the shared store accent
 *   allowed success · over the limit / the race danger
 */

const USER: [number, number] = [90, 420];
const LB: [number, number] = [270, 420];
const SERVERS = [
  { k: 'A', y: 230 },
  { k: 'B', y: 420 },
  { k: 'C', y: 610 },
];
const SX = 530;
const STORE: [number, number] = [860, 420];

const CODE = `def allow(store, user, minute, limit=10):
    key = f"{user}:{minute}"
    count = store.incr(key)    # atomic +1, returns new value
    if count == 1:
        store.expire(key, 60)  # old windows expire
    return count <= limit`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 2;
  const local = s <= 1;
  const shared = s === 2;

  return (
    <>
      <SceneTitle sub="limit: 10 requests per minute per user">One shared count</SceneTitle>

      {/* the cluster */}
      <NetNode kind="user" x={USER[0]} y={USER[1]} size={90} label="user42" show={diagram} />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={90} label="load balancer" show={diagram} />
      {SERVERS.map((sv, i) => (
        <g key={sv.k}>
          <Arrow from={[LB[0] + 45, LB[1]]} to={[SX - 45, sv.y]} tone="faint" width="hair" show={diagram} />
          <NetNode kind="server" x={SX} y={sv.y} size={90} label={`server ${sv.k}`} show={diagram} />
          <Label x={SX + 70} y={sv.y - 10} size="sm" anchor="start" tone={s === 1 ? 'danger' : 'ink'} mono show={local} delay={s === 1 ? 1.4 : 0}>
            {s === 1 ? 'count 10/10' : 'count 0/10'}
          </Label>
          <Label x={SX + 70} y={sv.y + 22} size="xs" anchor="start" tone="faint" show={local}>
            in its own memory
          </Label>
          {s === 1 && <Travel key={`r${sv.k}`} path={[[LB[0] + 45, LB[1]], [SX - 45, sv.y]]} label="×10" tone="info" delay={0.3 + i * 0.2} duration={0.9} absorb />}
          <Arrow from={[SX + 45, sv.y]} to={[STORE[0] - 50, STORE[1]]} tone="accent" show={shared} delay={0.3 + i * 0.15} />
          {shared && <Travel key={`q${sv.k}`} path={[[SX + 45, sv.y], [STORE[0] - 50, STORE[1]]]} label="+1" tone="accent" delay={1 + i * 0.3} duration={0.8} absorb />}
        </g>
      ))}
      {s === 1 && <Travel key="burst" path={[[USER[0] + 45, USER[1]], [LB[0] - 45, LB[1]]]} label="30" tone="info" duration={0.5} absorb />}
      <Counter x={130} y={620} value={s === 1 ? 30 : 0} size="lg" label="allowed for user42" tone={s === 1 ? 'danger' : 'ink'} show={local} delay={1.6} />
      <NetNode kind="cache" x={STORE[0]} y={STORE[1]} size={100} label="shared store" tone="accent" glow show={shared} />
      <Label x={STORE[0]} y={545} size="sm" mono tone="accent" show={shared} delay={1.9}>
        user42:12:01 → 3
      </Label>

      {/* the race, then the atomic fix */}
      <Table
        x={40}
        y={170}
        columns={['', 'server A', 'server B', 'store']}
        colW={[110, 300, 300, 210]}
        rowH={60}
        rows={
          s === 3
            ? [
                ['1', 'read → 9', 'read → 9', '9'],
                ['2', '9 < 10: allow', '9 < 10: allow', '9'],
                ['3', 'write 10', 'write 10', '10'],
              ]
            : [
                ['1', 'incr → 10', '', '10'],
                ['2', '', 'incr → 11', '11'],
                ['3', '10 ≤ 10: allow', '11 > 10: reject', '11'],
              ]
        }
        rowKeys={s === 3 ? ['a', 'b', 'c'] : ['d', 'e', 'f']}
        highlightRows={s === 3 ? { 1: 'danger' } : { 2: 'success' }}
        show={s === 3 || s === 4}
      />
      <Label x={500} y={460} size="md" tone="danger" weight={650} show={s === 3} delay={1}>
        11 requests allowed, counter says 10
      </Label>
      <Label x={500} y={515} size="sm" tone="muted" wrap={860} show={s === 3} delay={1.4}>
        a race: both read before either wrote
      </Label>
      <Label x={500} y={442} size="md" tone="success" weight={650} show={s === 4} delay={0.8}>
        one indivisible step inside the store: no gap to race in
      </Label>
      <CodeBlock x={40} y={482} w={920} lineH={34} code={CODE} highlight={[3]} show={s === 4} delay={1.4} />

      {/* trade-offs */}
      <Table
        x={40}
        y={180}
        columns={['cost', 'what to do']}
        colW={[330, 590]}
        rowH={68}
        rows={[
          ['extra hop per request', 'keep the store close and fast'],
          ['store is down', 'choose: fail open or fail closed'],
          ['too many calls', 'count locally, sync each second'],
        ]}
        highlightRows={{ 1: 'warning' }}
        show={s >= 5}
      />
      <Label x={500} y={515} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        fail open = allow traffic (risk overload) · fail closed = reject traffic (risk an outage)
      </Label>
      <Label x={500} y={605} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.8}>
        token bucket: store tokens + last refill, update them in one atomic script
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One shared count',
  steps: [
    { caption: 'Limit: **10 requests per minute** for each user. The API runs on three servers behind a **load balancer**, and each server counts requests in its own memory.', duration: 9000 },
    {
      caption: 'user42 sends 30 requests. The balancer spreads them, so each server sees 10 and says "10 of 10, fine". The user got **30**: three servers, three times the limit.',
      duration: 11000,
      checkpoint: {
        prompt: 'Each server allows 10 per minute and the balancer spreads requests evenly. How many can user42 send per minute?',
        options: ['10', '30', 'It depends on the user'],
        answer: 1,
        explanation: 'Each server only sees its share, so each one allows 10. With N servers the real limit is N × 10.',
      },
    },
    { caption: 'Fix: keep the count in one **shared store** that every server asks, usually a fast in-memory store. One key per user per minute: `user42:12:01`.', duration: 10000 },
    { caption: 'But careful how you update it. Read-then-write: A and B both read 9, both see "under 10" and allow, both write 10. Eleven requests passed. This is a **race condition**.', duration: 12000 },
    { caption: 'Use an **atomic** increment: the store adds one and returns the new value in a single step nothing can interleave with. A gets 10 and allows; B gets 11 and rejects. An expiry cleans up old windows.', duration: 12000 },
    { caption: 'The costs: a network hop on every request, and a store you depend on. Decide in advance whether to **fail open** or **fail closed** when it is down. A token bucket works too, as one atomic script inside the store.', duration: 12000 },
    { caption: 'The interview answer: per-server counters give N times the limit, so keep the count in a shared store and update it atomically. Then plan for the extra hop and for the store going down.', duration: 9500 },
  ],
  Scene,
});

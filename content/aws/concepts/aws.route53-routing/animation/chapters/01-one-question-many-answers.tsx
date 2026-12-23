'use client';
import { Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · Route 53 accent · regions info · question in flight warning
 *   answer success · unhealthy region danger
 * Weights and TTLs are illustrative.
 */

const USERS = [
  { k: 'ny', name: 'user, New York', y: 250 },
  { k: 'lon', name: 'user, London', y: 420 },
  { k: 'mum', name: 'user, Mumbai', y: 590 },
];
const REG = [
  { k: 'us', name: 'US East', y: 250 },
  { k: 'eu', name: 'Europe', y: 420 },
  { k: 'as', name: 'Asia', y: 590 },
];
const UX = 110;
const RX = 490;
const RY = 420;
const GX = 870;
type Reg = 'us' | 'eu' | 'as';
const NAME: Record<Reg, string> = { us: 'US East', eu: 'Europe', as: 'Asia' };

// the answer each user gets, per step
const ANSWERS: Record<number, readonly Reg[]> = {
  1: ['us', 'us', 'us'],
  2: ['us', 'us', 'eu'],
  3: ['us', 'eu', 'as'],
  4: ['us', 'eu', 'as'],
  5: ['us', 'us', 'us'],
  6: ['eu', 'eu', 'eu'],
};
const POLICY: Record<number, string> = { 0: '', 1: 'simple', 2: 'weighted', 3: 'latency', 4: 'geolocation', 5: 'failover' };

const ask = (y: number): Point[] => [[UX + 44, y], [RX - 54, RY + (y - RY) * 0.15]];
const answer = (y: number): Point[] => [[RX - 54, RY + (y - RY) * 0.15 + 14], [UX + 140, y - 46]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 7;
  const ans = ANSWERS[s];
  const usDown = s >= 6 && s <= 7;
  const sub = (k: Reg): string | undefined => {
    if (s === 2) return k === 'us' ? 'weight 90' : k === 'eu' ? 'weight 10' : undefined;
    if (s === 4) return k === 'eu' ? 'rule: Europe' : k === 'as' ? 'rule: India' : 'default';
    if (s >= 5 && s <= 7) return k === 'us' ? (usDown ? 'primary · health ✗' : 'primary · health ✓') : k === 'eu' ? 'secondary' : undefined;
    return undefined;
  };
  const regDim = (k: Reg) => (s === 2 || s >= 5) && k === 'as';

  return (
    <>
      <SceneTitle sub={s >= 1 && s <= 7 ? `routing policy: ${c.pick(POLICY)}` : 'same name, different answers'}>Route 53 routing policies</SceneTitle>

      {USERS.map((u) => (
        <NetNode key={u.k} kind="user" x={UX} y={u.y} size={76} label={u.name} show={map} />
      ))}
      <NetNode kind="cloud" x={RX} y={RY} size={100} label="Route 53" tone="accent" show={map} />
      {REG.map((r) => {
        const k = r.k as Reg;
        const bad = usDown && k === 'us';
        return <NetNode key={r.k} kind="server" x={GX} y={r.y} size={86} label={r.name} sub={map ? sub(k) : undefined} tone={bad ? 'danger' : 'info'} show={map && !regDim(k)} glow={!!ans && ans.includes(k)} />;
      })}

      {/* step 0: the same question from everyone */}
      {s === 0 && USERS.map((u, i) => <Travel key={`q0-${u.k}`} path={ask(u.y)} label="app?" delay={0.3 + i * 0.4} duration={1.1} absorb />)}
      <Label x={RX} y={RY - 110} size="sm" tone="muted" wrap={300} show={s === 0} delay={1.6}>
        the policy decides each answer
      </Label>

      {/* steps 1-6: each user asks, then the answer lands beside them */}
      {ans && USERS.map((u, i) => <Travel key={`q-${s}-${u.k}`} path={ask(u.y)} label="app?" delay={0.2 + i * 0.3} duration={0.9} absorb />)}
      {ans && USERS.map((u, i) => (
        <Travel key={`a-${s}-${u.k}`} path={answer(u.y)} label={`→ ${NAME[ans[i]!]}`} w={170} tone="success" delay={1.6 + i * 0.35} duration={0.9} />
      ))}

      <Label x={RX} y={RY + 140} size="sm" tone="muted" wrap={300} show={s === 2} delay={2.6}>
        about 9 answers in 10 → US East (illustrative)
      </Label>
      <Label x={RX} y={RY + 140} size="sm" tone="muted" wrap={300} show={s === 3} delay={2.6}>
        each gets the region fastest for them
      </Label>
      <Label x={RX} y={RY + 140} size="sm" tone="muted" wrap={300} show={s === 4} delay={2.6}>
        chosen by where the user is, not by speed
      </Label>
      <Label x={RX} y={RY + 140} size="sm" tone="success" wrap={300} show={s === 6} delay={2.6}>
        health check failed → secondary
      </Label>

      {/* step 7: a cached answer still points at the dead region */}
      {s === 7 && <Travel key="stale" path={[[UX + 44, 250], [GX - 180, 250]]} label="cached: US East" w={210} tone="danger" delay={0.4} duration={2.2} />}
      <Label x={RX + 40} y={190} size="sm" weight={650} tone="danger" show={s === 7} delay={2.6}>
        old answer kept until its TTL runs out
      </Label>
      <Label x={RX} y={RY + 140} size="sm" tone="muted" wrap={300} show={s === 7} delay={3}>
        short TTL (e.g. 60 s) → faster switch, more lookups
      </Label>

      {/* step 8: summary */}
      <Table
        x={50}
        y={170}
        columns={['policy', 'answers by', 'typical use']}
        colW={[190, 370, 340]}
        rowH={64}
        rows={[
          ['simple', 'one fixed answer', 'a single target'],
          ['weighted', 'percent split', 'canary, migration'],
          ['latency', 'fastest region for user', 'speed'],
          ['geolocation', "user's country", 'law, language'],
          ['failover', 'health check', 'standby region'],
        ]}
        highlightRows={{ 2: 'accent', 3: 'accent', 4: 'success' }}
        show={s === 8}
      />
    </>
  );
}

export default defineChapter({
  title: 'One question, many answers',
  steps: [
    { caption: 'Three users in three cities ask Route 53 the same question: where is `app.example.com`? The app runs in three **regions**. The record\'s **routing policy** decides each answer.', duration: 10000 },
    { caption: '**Simple** routing: one record, one answer for everyone. All three users are sent to US East, however far away they are.', duration: 9000 },
    { caption: '**Weighted** routing: two records weighted 90 and 10. About 9 answers in 10 point at US East and 1 in 10 at Europe. Use it to send a small share of users to a new version first (a **canary**).', duration: 11500 },
    { caption: '**Latency** routing: Route 53 measures how fast each region answers each part of the world and returns the **fastest region for this user**. New York gets US East, London Europe, Mumbai Asia.', duration: 11500 },
    { caption: '**Geolocation** routing answers by **where the user is**: rules like "Europe → Europe region", plus a **default** for everywhere else. The answers match here, but the reason is law or language, not speed.', duration: 12000 },
    { caption: '**Failover** routing: US East is the **primary**, Europe the **secondary**. A **health check** sends test requests to US East every few seconds. While it passes, everyone gets the primary.', duration: 11000 },
    {
      caption: 'US East stops answering and its health check **fails**. Route 53 now answers every query with the **secondary**, Europe. No one changed a record by hand.',
      duration: 10000,
      checkpoint: {
        prompt: 'The US East health check fails. What does Route 53 answer for new queries?',
        options: ['Still US East', 'Europe, the secondary', 'No answer until someone fixes the record'],
        answer: 1,
        explanation: 'Failover routing returns the secondary record as soon as the primary\'s health check is unhealthy.',
      },
    },
    { caption: 'The catch is **caching**. A resolver that cached "US East" keeps using it until the record\'s **TTL** (time to live) runs out. Short TTLs make failover faster, at the cost of more lookups.', duration: 11000 },
    { caption: 'The interview answer: simple for one target, weighted to split traffic, **latency** for the fastest region, **geolocation** by the user\'s country, **failover** to a standby when a health check fails, all limited by TTL caching.', duration: 12000 },
  ],
  Scene,
});

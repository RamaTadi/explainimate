'use client';
import { Arrow, Box, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser (the asker) ink · resolver (does the walking) info
 *   root / TLD / authoritative servers muted, accent when being asked
 *   question in flight warning · referral reply muted · final answer success
 *   cache entry success, expired entry danger
 */

type P = readonly [number, number];
const BROWSER: P = [110, 300];
const RESOLVER: P = [400, 300];
const SERVERS = [
  { k: 'root', label: 'root server', sub: 'knows the TLDs', at: [830, 200] as P, reply: 'ask .com' },
  { k: 'tld', label: '.com TLD server', sub: 'knows .com domains', at: [830, 395] as P, reply: 'ask example.com NS' },
  { k: 'auth', label: 'authoritative', sub: "example.com's records", at: [830, 590] as P, reply: 'A 203.0.113.10' },
];
const R = 46; // half a node

// which server the resolver is asking at each step (-1 = none)
const ASKING: Record<number, number> = { 1: 0, 2: 1, 3: 2 };
// TTL left on the cached answer, per step (illustrative clock)
const TTL: Record<number, number> = { 4: 300, 5: 240, 6: 0, 7: 240 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const asking = ASKING[s] ?? -1;
  const cached = s >= 4;
  const ttl = TTL[s] ?? 0;
  const expired = s === 6;
  const walkDone = s >= 4;

  return (
    <>
      <SceneTitle sub="one recursive query, then the resolver walks">DNS resolution</SceneTitle>

      {/* actors */}
      <NetNode kind="client" x={BROWSER[0]} y={BROWSER[1]} size={92} label="browser" sub="www.example.com?" />
      <NetNode kind="server" x={RESOLVER[0]} y={RESOLVER[1]} size={92} label="resolver" sub="ISP / company" tone="info" active={s === 5} glow={s === 5} />
      {SERVERS.map((sv, i) => (
        <NetNode key={sv.k} kind="server" x={sv.at[0]} y={sv.at[1]} size={92} label={sv.label} sub={sv.sub} tone={asking === i ? 'accent' : walkDone ? 'faint' : 'muted'} glow={asking === i} />
      ))}

      {/* links */}
      <Arrow from={[BROWSER[0] + R, BROWSER[1]]} to={[RESOLVER[0] - R, RESOLVER[1]]} head="both" tone="muted" label="recursive" labelOffset={-22} />
      {SERVERS.map((sv, i) => (
        <Arrow key={sv.k} from={[RESOLVER[0] + R, RESOLVER[1]]} to={[sv.at[0] - R - 6, sv.at[1]]} head="both" tone={asking === i ? 'accent' : 'faint'} dashed={asking !== i} width="hair" />
      ))}
      <Label x={830} y={122} size="sm" tone="muted" show={s >= 1 && s <= 3}>
        asked iteratively
      </Label>

      {/* step 0 and 5: the browser asks the resolver */}
      {(s === 0 || s === 5) && <Travel key={`q${s}`} path={[[BROWSER[0] + R, BROWSER[1] - 26], [RESOLVER[0] - R, RESOLVER[1] - 26]]} label="www.example.com?" tone="warning" absorb duration={1.2} delay={0.3} />}

      {/* steps 1-3: question out, reply back */}
      {asking >= 0 && (
        <>
          <Travel key={`ask${s}`} path={[[RESOLVER[0] + R, RESOLVER[1] - 10], [SERVERS[asking]!.at[0] - R, SERVERS[asking]!.at[1] - 10]]} label="?" tone="warning" absorb duration={1.1} delay={0.2} />
          <Travel
            key={`rep${s}`}
            path={[[SERVERS[asking]!.at[0] - R, SERVERS[asking]!.at[1] + 22], [RESOLVER[0] + R + 150, RESOLVER[1] - 70]]}
            label={SERVERS[asking]!.reply}
            tone={asking === 2 ? 'success' : 'muted'}
            glow={asking === 2}
            duration={1.4}
            delay={1.6}
          />
        </>
      )}

      {/* step 4: answer to the browser; step 5: cache hit answer */}
      {(s === 4 || s === 5) && (
        <Travel key={`ans${s}`} path={[[RESOLVER[0] - R, RESOLVER[1] - 30], [BROWSER[0] + 40, BROWSER[1] - 90]]} label="203.0.113.10" tone="success" glow duration={1.2} delay={s === 5 ? 1.6 : 0.3} />
      )}

      {/* the resolver's cache */}
      <Table
        x={60}
        y={470}
        label="resolver cache"
        columns={['name', 'answer', 'TTL left']}
        colW={[250, 240, 130]}
        rowH={50}
        rows={cached ? [['www.example.com', expired ? '(dropped)' : 'A 203.0.113.10', expired ? '0 s' : `${ttl} s`]] : [['(empty)', '', '']]}
        rowKeys={cached ? ['hit'] : ['empty']}
        highlightRows={cached ? { 0: expired ? 'danger' : 'success' } : {}}
        dimRows={cached ? [] : [0]}
        show={s >= 1}
        delay={s === 4 ? 1.4 : 0}
      />
      <Counter x={250} y={655} value={ttl} label="seconds this answer may be reused" size="lg" tone={expired ? 'danger' : 'success'} show={cached && s <= 6} delay={s === 4 ? 1.8 : 0.2} />

      {/* step 5: zero servers contacted */}
      <Box x={620} y={170} w={300} h={66} label="0 servers asked" sub="answered from cache" labelSize="sm" tone="success" fill="soft" show={s === 5} delay={1.2} />

      {/* step 6: TTL expiry consequence */}
      <Label x={570} y={655} size="sm" tone="danger" wrap={250} show={s === 6} delay={0.6}>
        old IP lives on until TTL ends
      </Label>

      {/* step 7: summary */}
      <Box x={330} y={640} w={540} h={52} label="recursive: device to resolver" labelSize="sm" tone="info" fill="soft" show={s === 7} />
      <Box x={330} y={705} w={540} h={52} label="iterative: resolver to each server" labelSize="sm" tone="ink" fill="soft" show={s === 7} delay={0.3} />
    </>
  );
}

export default defineChapter({
  title: 'Walk the tree, then cache',
  steps: [
    {
      caption: 'The browser needs the IP address of `www.example.com`. Its own cache and the operating system cache are empty, so it sends **one recursive query** to a **resolver**: "do all the work and give me the final answer".',
      duration: 11000,
    },
    {
      caption: 'The resolver\'s cache is empty too, so it starts at the top. It asks a **root server**. The root does not know the address, but it replies with a **referral**: "ask the `.com` servers".',
      duration: 11000,
    },
    {
      caption: 'It asks a `.com` **TLD** server (top-level domain: the last part of the name). Another referral: "ask example.com\'s name servers". Each server only answers with what it knows.',
      duration: 11000,
    },
    {
      caption: 'Finally it asks the **authoritative** server, the one that holds example.com\'s records. It returns the answer: `A 203.0.113.10` with a **TTL** of 300 seconds. These three were **iterative** queries: the resolver did the walking.',
      duration: 12500,
    },
    {
      caption: 'The resolver hands the address to the browser and **caches** it for its TTL (time to live): 300 seconds. It caches the referrals too, so next time it can skip the root.',
      duration: 11000,
    },
    {
      caption: 'A minute later another user of the same resolver asks for `www.example.com`. The entry still has 240 seconds left, so the resolver answers **straight from cache**: no root, no TLD, no authoritative server.',
      duration: 12500,
      checkpoint: {
        prompt: 'Sixty seconds later a second user asks the same resolver for www.example.com. How many other DNS servers does the resolver contact?',
        options: ['Three: root, TLD and authoritative', 'One: only the authoritative server', 'None: it answers from its cache'],
        answer: 2,
        explanation: 'The cached answer still has 240 of its 300 seconds left, so the resolver replies from cache without asking anyone.',
      },
    },
    {
      caption: 'When the TTL reaches zero the entry is dropped, and the next lookup walks again. DNS never pushes changes: if you move the site to a new IP, caches keep the old one until their TTL ends. So **lower the TTL before a planned move**.',
      duration: 13000,
    },
    {
      caption: 'Interview answer: the device sends one **recursive** query to a resolver; on a miss the resolver **iteratively** asks root, TLD, then the authoritative server. Every answer is cached for its **TTL**, so repeats are fast and changes spread slowly.',
      duration: 12500,
    },
  ],
  Scene,
});

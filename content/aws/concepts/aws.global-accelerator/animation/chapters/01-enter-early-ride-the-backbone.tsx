'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   player ink · edge location accent · AWS backbone accent arrows · regions info
 *   packets in flight warning · public internet muted dashed · failed region danger
 * Delays are illustrative; the IP addresses are from documentation ranges.
 */

const U: Point = [110, 420];
const E: Point = [340, 420];
const US: Point = [860, 270];
const EU: Point = [860, 570];
const bumpy: Point[] = [[U[0] + 40, U[1] - 30], [200, 300], [300, 360], [420, 220], [560, 330], [680, 200], [US[0] - 50, US[1]]];
const toEdge: Point[] = [[U[0] + 40, U[1]], [E[0] - 50, E[1]]];
const edgeToUS: Point[] = [[E[0] + 50, E[1] - 10], [US[0] - 50, US[1] + 10]];
const edgeToEU: Point[] = [[E[0] + 50, E[1] + 10], [EU[0] - 50, EU[1] - 10]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 4;
  const ga = s >= 2 && net;
  const usDown = s === 4;

  return (
    <>
      <SceneTitle sub={s <= 1 ? 'live UDP traffic, nothing to cache' : s <= 4 ? 'two static anycast IPs' : 'not a cache: a faster path'}>Global Accelerator</SceneTitle>

      <NetNode kind="user" x={U[0]} y={U[1]} size={76} label="player" show={net} />
      <NetNode kind="server" x={US[0]} y={US[1]} size={90} label="US East" sub={usDown ? 'health ✗' : 'game servers'} tone={usDown ? 'danger' : 'info'} show={net} glow={s === 3} />
      <NetNode kind="server" x={EU[0]} y={EU[1]} size={90} label="Europe" sub="game servers" tone="info" show={net} glow={s === 4} />

      {/* steps 0-1: the public internet */}
      <Arrow from={[U[0] + 40, U[1] + 40]} to={[US[0] - 60, US[1] + 40]} tone="faint" dashed head="none" bend={-0.25} show={s <= 1} />
      {s <= 1 && <Travel key={`pub-${s}`} path={bumpy} label="UDP" tone="warning" delay={0.4} duration={3.2} absorb />}
      <Label x={480} y={640} size="sm" tone="muted" wrap={620} show={s === 0} delay={1}>
        many networks, long and jumpy delay
      </Label>
      <Label x={480} y={640} size="sm" tone="danger" wrap={620} show={s === 1} delay={0.6}>
        DNS failover waits for cached answers (TTL); customers allow-list fixed IPs
      </Label>
      <Meter x={300} y={700} w={360} value={s === 0 ? 0.9 : s === 3 ? 0.45 : 0} tone={s === 3 ? 'success' : 'warning'} label={s === 3 ? 'delay via backbone (illustrative)' : 'delay via public internet (illustrative)'} duration={s === 3 ? 1.2 : 2.6} show={s === 0 || s === 3} />

      {/* steps 2-4: anycast IPs, edge, backbone */}
      <NetNode kind="cloud" x={E[0]} y={E[1]} size={92} label="nearest edge" tone="accent" show={ga} glow={s === 2} />
      <Box x={E[0]} y={E[1] - 120} w={320} h={64} label="192.0.2.1 · 192.0.2.2" sub="same IPs at every edge" mono labelSize="xs" tone="accent" fill="soft" show={ga} delay={s === 2 ? 0.3 : 0} />
      {s === 2 && <Travel key="t2" path={toEdge} label="UDP" delay={0.8} duration={0.8} absorb />}
      <Arrow from={edgeToUS[0]!} to={edgeToUS[1]!} tone={usDown ? 'faint' : 'accent'} dashed={usDown} label="AWS backbone" labelOffset={-24} show={s >= 3 && net} />
      <Arrow from={edgeToEU[0]!} to={edgeToEU[1]!} tone="accent" show={s === 4} />
      {s === 3 && <Travel key="t3" path={[...toEdge, ...edgeToUS]} label="UDP" delay={0.3} duration={1.8} absorb />}
      {s === 4 && <Travel key="t4" path={[...toEdge, ...edgeToEU]} label="UDP" delay={0.8} duration={1.8} absorb />}
      <Label x={440} y={700} size="sm" weight={650} tone="success" wrap={640} show={s === 4} delay={2.4}>
        rerouted in seconds; the player's IPs never changed
      </Label>

      {/* steps 5-6: compared with CloudFront */}
      <Table
        x={50}
        y={180}
        columns={['', 'CloudFront', 'Global Accelerator']}
        colW={[190, 320, 400]}
        rowH={68}
        rows={[
          ['edge does', 'caches, answers', 'forwards packets'],
          ['traffic', 'HTTP(S)', 'any TCP or UDP'],
          ['entry point', 'DNS name', '2 static anycast IPs'],
          ['best for', 'sites, files, APIs', 'games, calls, fixed IPs'],
          ['failover', 'origin groups', 'seconds, no DNS wait'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s >= 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Enter early, ride the backbone',
  steps: [
    { caption: 'A multiplayer game runs in **US East** and **Europe**. Players send live **UDP** packets: nothing can be cached. Over the public internet each packet crosses many networks, so the delay is long and jumpy.', duration: 11500 },
    { caption: 'Two more problems. If US East fails, a DNS change helps slowly, because resolvers keep the old answer until its **TTL** runs out. And big customers want **fixed IP addresses** to allow in their firewalls.', duration: 11500 },
    { caption: '**Global Accelerator** gives you two **static anycast** IPs: the same addresses are announced from every AWS edge location, so a player\'s packets reach the **nearest edge** automatically.', duration: 11000 },
    { caption: 'From that edge, traffic rides AWS\'s private **backbone** to the nearest **healthy** endpoint, here US East. Fewer hops, steadier delay.', duration: 9500 },
    {
      caption: 'US East fails its health check. Global Accelerator moves traffic to **Europe** within seconds. The player keeps the same two IPs, so there is no DNS cache to wait for.',
      duration: 11000,
      checkpoint: {
        prompt: 'US East fails. What happens to a player connected through Global Accelerator?',
        options: ['They wait for the DNS TTL to expire', 'Traffic moves to Europe within seconds, same IPs', 'They must reconnect to a new IP address'],
        answer: 1,
        explanation: 'The anycast IPs stay the same; Global Accelerator\'s own health checks shift traffic to the healthy region, so DNS caching never comes into it.',
      },
    },
    { caption: 'Compared with **CloudFront**: CloudFront **caches** HTTP content and answers at the edge. Global Accelerator caches **nothing**; it forwards any TCP or UDP traffic over a faster path to your endpoints.', duration: 11500 },
    { caption: 'The interview answer: Global Accelerator gives two static anycast IPs; users enter AWS\'s backbone at the nearest edge and reach the nearest healthy region, with failover in seconds. Use CloudFront for cacheable HTTP content.', duration: 12000 },
  ],
  Scene,
});

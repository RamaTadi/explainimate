'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users and their requests info · DNS and its answers accent
 *   data centres ink (each has its own load balancer and servers inside) · a failed region danger
 *   the cached old answer warning
 */

type R = 'us' | 'eu' | 'asia';
const REG: R[] = ['us', 'eu', 'asia'];
const LX: Record<R, number> = { us: 30, eu: 350, asia: 670 };
const LW = 300;
const cx = (r: R) => LX[r] + LW / 2;
const USER_Y = 440;
const DC_Y = 610;
const DNS: Point = [500, 200];
const NAME: Record<R, string> = { us: 'North America', eu: 'Europe', asia: 'Asia' };
const CITY: Record<R, string> = { us: 'New York', eu: 'Paris', asia: 'Tokyo' };

const user = (r: R): Point => [cx(r), USER_Y];
const dc = (r: R): Point => [cx(r), DC_Y];
const req = (from: R, to: R): Point[] =>
  from === to
    ? [[cx(from), USER_Y + 50], [cx(to), DC_Y - 50]]
    : [[cx(from), USER_Y + 50], [cx(from), 520], [cx(to), 520], [cx(to), DC_Y - 50]];
const ask = (r: R): Point[] => [[cx(r), USER_Y - 50], [cx(r), 300], [DNS[0], DNS[1] + 50]];
const answer = (r: R): Point[] => [...ask(r)].reverse();

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const euDown = s >= 4;
  const geo = s >= 2;
  // where each user's requests go at this step
  const route: Record<R, R> = s === 1 ? { us: 'us', eu: 'us', asia: 'us' } : { us: 'us', eu: euDown ? 'us' : 'eu', asia: 'asia' };
  const ansLabel = (r: R) => (route[r] === 'us' ? 'US IP' : route[r] === 'eu' ? 'EU IP' : 'Asia IP');

  return (
    <>
      <SceneTitle sub="one name, a different answer depending on where you are">DNS and geographic routing</SceneTitle>

      <NetNode kind="cloud" x={DNS[0]} y={DNS[1]} size={84} tone="accent" label="DNS" sub={geo ? 'answers by location' : 'one answer for all'} glow={s === 2 || s === 4} />
      {REG.map((r) => (
        <Swimlane key={r} x={LX[r]} y={320} w={LW} h={390} title={NAME[r]} tone={r === 'eu' && euDown ? 'danger' : 'ink'} active={s === 4 && r === 'eu'} />
      ))}
      {REG.map((r) => (
        <NetNode key={`u${r}`} kind="user" x={user(r)[0]} y={USER_Y} size={70} tone="info" label={CITY[r]} />
      ))}
      {REG.map((r) => (
        <NetNode key={`d${r}`} kind="server" x={dc(r)[0]} y={DC_Y} size={70} tone={r === 'eu' && euDown ? 'danger' : 'ink'} label={r === 'eu' && euDown ? 'data centre: down' : 'data centre'} glow={s === 4 && r === 'eu'} />
      ))}

      {/* step 1: everyone goes to one region; the far ones travel much further */}
      {s === 1 && REG.map((r, i) => <Travel key={`far${r}`} path={req(r, 'us')} label="GET" tone="info" delay={0.3 + i * 0.2} duration={r === 'us' ? 0.8 : r === 'eu' ? 2 : 3} absorb />)}
      <Label x={500} y={732} size="sm" tone="muted" show={s === 1} delay={1.5}>
        far away = every request and reply crosses an ocean
      </Label>

      {/* steps 2 and 4: each user asks DNS, the answer depends on location (and health) */}
      {(s === 2 || s === 4) &&
        REG.filter((r) => s === 2 || r === 'eu').map((r, i) => [
          <Travel key={`q${s}${r}`} path={ask(r)} label="shop.example.com?" size="xs" tone="info" delay={0.3 + i * 0.4} duration={1.2} absorb />,
          <Travel key={`a${s}${r}`} path={answer(r)} label={ansLabel(r)} size="xs" tone="accent" delay={1.8 + i * 0.4} duration={1.2} absorb />,
        ])}

      {/* steps 3 and 4: requests go to the answered region */}
      {(s === 3 || s === 4) &&
        REG.filter((r) => s === 3 || r === 'eu').map((r, i) => <Travel key={`r${s}${r}`} path={req(r, route[r])} label="GET" tone="info" delay={s === 4 ? 3.4 : 0.3 + i * 0.3} duration={route[r] === r ? 0.9 : 2} absorb />)}
      <Label x={500} y={732} size="sm" tone="muted" show={s === 3} delay={1.2}>
        each user is served from their own region
      </Label>
      <Label x={500} y={732} size="sm" tone="danger" show={s === 4} delay={2.4}>
        health checks failed: DNS stops handing out the Europe address
      </Label>

      {/* step 5: cached answers outlive the failure */}
      {s === 5 && <Travel key="stale" path={[[cx('eu') - 120, USER_Y + 50], [cx('eu') - 120, DC_Y]]} until={0.85} label="✗" tone="warning" delay={1.4} duration={1.2} />}
      <Box x={cx('eu')} y={538} w={270} h={44} label="EU IP, cached 60s" labelSize="xs" mono tone="warning" fill="soft" show={s === 5} glow={s === 5} glowTone="warning" delay={0.3} />
      <Label x={500} y={732} size="sm" tone="warning" show={s === 5} delay={1.2}>
        short TTL = faster failover, but more DNS lookups
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The nearest data centre',
  steps: [
    {
      caption: 'One shop, three **data centres** (buildings full of servers), each with its own load balancer and servers. Users are in New York, Paris and Tokyo. How does each user reach the right one?',
      duration: 11000,
    },
    {
      caption: 'If `shop.example.com` always resolves to the North American address, Paris and Tokyo send every request across an ocean. Distance adds delay to every request and every reply.',
      duration: 11000,
    },
    {
      caption: '**Geographic DNS**: when a user looks up the name, the DNS server checks roughly where the lookup comes from and answers with the address of the **nearest** data centre. Same name, three different answers.',
      duration: 13000,
    },
    {
      caption: 'Each user now connects to the data centre in their own region, where the local load balancer spreads requests over servers. The DNS answer chose the region; the regional balancer chooses the server.',
      duration: 12000,
    },
    {
      caption: 'The Europe data centre fails. The DNS service health-checks every region, sees Europe failing and stops handing out its address. Paris now gets the North American address: slower, but working.',
      duration: 14000,
      checkpoint: {
        prompt: 'The Europe data centre goes down and the DNS service notices. Where does a new DNS lookup from Paris point now?',
        options: ['Still to Europe, until it is repaired', 'To the next nearest healthy region', 'Nowhere: Paris users get an error'],
        answer: 1,
        explanation: 'Geographic DNS only answers with healthy regions. Paris gets the closest healthy one, here North America.',
      },
    },
    {
      caption: 'The catch: DNS answers are **cached** by browsers and resolvers for their **TTL** (time to live). Paris users who looked up the name just before the failure keep trying Europe until the cached answer expires. Short TTLs make failover faster at the cost of more lookups.',
      duration: 15000,
    },
    {
      caption: 'The interview answer: run the service in several regions and use geographic DNS, which answers each lookup with the nearest healthy region\'s address; inside each region a load balancer spreads requests over servers. Keep DNS TTLs short so failover takes effect quickly.',
      duration: 14000,
    },
  ],
  Scene,
});

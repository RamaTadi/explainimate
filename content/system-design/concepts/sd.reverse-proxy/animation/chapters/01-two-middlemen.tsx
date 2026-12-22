'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   clients / users and their requests info · servers ink · the internet faint
 *   proxies accent · the side a proxy protects (its private network) success · blocked danger
 */

const FY = 290; // forward-proxy row
const RY = 600; // reverse-proxy row
const CLIENT_YS = [FY - 60, FY, FY + 60];
const SERVER_YS = [RY - 60, RY, RY + 60];

const F = { client: 110, proxy: 330, net: 570, site: 840 };
const R = { user: 110, net: 340, proxy: 610, srv: 860 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fwd = s >= 1;
  const rev = s >= 3;
  const dimTop = s === 3;
  const dimBottom = s === 1 || s === 2;
  const top = s !== 5;

  const fPath = (i: number, viaProxy: boolean, until = 1): { path: Point[]; until: number } => ({
    path: viaProxy
      ? [[F.client + 30, CLIENT_YS[i]!], [F.proxy - 44, FY], [F.proxy + 44, FY], [F.site - 48, FY]]
      : [[F.client + 30, CLIENT_YS[i]!], [F.site - 48, FY]],
    until,
  });
  const rPath = (i: number): Point[] => [[R.user + 30, SERVER_YS[i]!], [R.proxy - 44, RY], [R.proxy + 44, RY], [R.srv - 30, SERVER_YS[i]!]];

  return (
    <>
      <SceneTitle sub="who does the middleman work for?">Forward proxy vs reverse proxy</SceneTitle>

      {/* ── forward proxy: in front of the clients ── */}
      <Swimlane x={30} y={FY - 150} w={420} h={300} tone="success" title="office network" show={fwd && top} dim={dimTop} />
      {CLIENT_YS.map((y, i) => (
        <NetNode key={`c${i}`} kind="client" x={F.client} y={y} size={50} tone="info" show={top} />
      ))}
      <Label x={F.client} y={FY + 108} size="xs" tone="faint" show={top}>
        clients
      </Label>
      <NetNode kind="lb" x={F.proxy} y={FY} size={88} tone="accent" label="forward proxy" show={fwd && top} glow={s === 1} />
      <NetNode kind="cloud" x={F.net} y={FY} size={80} tone="faint" label="internet" show={fwd && top} />
      <NetNode kind="server" x={F.site} y={FY} size={88} label="any website" show={top} />
      <Box x={F.site} y={FY - 92} w={250} h={46} label="sees: the proxy" labelSize="xs" tone="accent" fill="soft" show={s >= 1 && s <= 2} delay={2.4} />

      {s === 0 && [0, 1, 2].map((i) => <Travel key={`d${i}`} {...fPath(i, false)} label="GET" tone="info" delay={0.3 + i * 0.6} duration={1.5} absorb />)}
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`f${i}`} {...fPath(i, true)} label="GET" tone="info" delay={0.3 + i * 0.6} duration={2} absorb />)}
      {s === 2 && <Travel key="blk" {...fPath(0, true, 0.33)} label="game site" size="xs" tone="danger" delay={0.3} duration={2} />}
      <Box x={F.proxy} y={FY + 118} w={250} h={40} label="blocked by policy" labelSize="xs" tone="danger" fill="soft" show={s === 2} delay={1.2} />
      <Label x={F.site} y={FY + 118} size="xs" tone="muted" show={s === 2} delay={1.6} lineHeight={1.4}>
        {'also: hide clients,\ncache popular pages'}
      </Label>

      {/* ── reverse proxy: in front of the servers ── */}
      <Swimlane x={500} y={RY - 130} w={470} h={265} tone="success" title="company network" show={rev} dim={dimBottom} />
      <Label x={R.user} y={RY - 100} size="xs" tone="faint" show={rev}>
        users
      </Label>
      {SERVER_YS.map((y, i) => (
        <NetNode key={`u${i}`} kind="user" x={R.user} y={y} size={50} tone="info" show={rev} />
      ))}
      <NetNode kind="cloud" x={R.net} y={RY} size={80} tone="faint" label="internet" show={rev} />
      <NetNode kind="lb" x={R.proxy} y={RY} size={88} tone="accent" label="reverse proxy" show={rev} glow={s === 3 || s === 5} />
      {SERVER_YS.map((y, i) => (
        <NetNode key={`s${i}`} kind="server" x={R.srv} y={y} size={50} show={rev} />
      ))}
      <Label x={R.srv} y={RY + 100} size="xs" tone="faint" show={rev}>
        app servers
      </Label>
      {s === 3 && [0, 1, 2].map((i) => <Travel key={`r${i}`} path={rPath(i)} label="GET" tone="info" delay={0.3 + i * 0.6} duration={2} absorb />)}
      <Box x={R.net} y={RY - 100} w={300} h={44} label="sees: shop.example.com" labelSize="xs" tone="accent" fill="soft" show={s === 3} delay={2.4} />

      {/* step 4: the mirror */}
      <Box x={F.site} y={FY - 92} w={250} h={46} label="hides the clients" labelSize="sm" tone="accent" fill="soft" show={s >= 4 && top} glow={s === 4} glowTone="accent" />
      <Box x={R.net} y={RY - 100} w={300} h={44} label="hides the servers" labelSize="sm" tone="accent" fill="soft" show={s >= 4} glow={s === 4} glowTone="accent" delay={0.8} />

      {/* step 5: what a reverse proxy does for the servers */}
      <Label x={500} y={290} size="sm" tone="ink" show={s === 5} delay={0.2} lineHeight={1.5}>
        {'what a reverse proxy can do for the servers:\nHTTPS termination · caching · compression\nrate limits · load balancing (spread over servers)'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two middlemen',
  steps: [
    {
      caption: 'Normally a client talks straight to a server. A **proxy** is a server in the middle that passes requests on for someone else. The question is: for whom?',
      duration: 9000,
    },
    {
      caption: 'A **forward proxy** sits in front of the **clients**, here inside an office network. Every request goes to the proxy, and the proxy fetches the page for them. The website sees the proxy\'s address, not the client\'s.',
      duration: 13000,
    },
    {
      caption: 'Because all traffic passes through it, a forward proxy can **block** sites by policy, hide who the clients are and cache popular pages. It works on behalf of the people browsing.',
      duration: 11000,
    },
    {
      caption: 'A **reverse proxy** sits in front of the **servers**, inside the company network. Users send requests to `shop.example.com`, which is the reverse proxy; it passes each request to an app server behind it.',
      duration: 13000,
    },
    {
      caption: 'The two are mirror images. A forward proxy hides the clients from the servers; a reverse proxy hides the servers from the clients. Users never learn how many servers there are or where they live.',
      duration: 13000,
      checkpoint: {
        prompt: 'A forward proxy hides the clients from the websites. What does a reverse proxy hide, and from whom?',
        options: ['The clients, from the servers', 'The servers, from the clients', 'Nothing: it only speeds things up'],
        answer: 1,
        explanation: 'A reverse proxy acts for the servers. Clients only ever talk to the proxy, so the servers behind it stay invisible.',
      },
    },
    {
      caption: 'Since every request passes through it, a reverse proxy can handle **HTTPS** (decrypt once, so servers don\'t have to), cache and compress responses, enforce rate limits and spread requests over servers. A **load balancer** is a reverse proxy whose main job is that last one.',
      duration: 15000,
    },
    {
      caption: 'The interview answer: a forward proxy acts for clients, sitting in front of them to filter, cache or hide them; a reverse proxy acts for servers, sitting in front of them to hide them and to handle HTTPS, caching and load balancing.',
      duration: 13000,
    },
  ],
  Scene,
});

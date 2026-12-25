'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   clients ink · forward proxy accent · reverse proxy info · websites and app servers muted
 *   request in flight warning · encrypted tunnel success · "hidden / unaware" faint
 */

const TOP = 320;
const BOT = 595;
const FW = { laptop: 260, proxy: 460, site: 860 } as const;
const RV = { user: 130, proxy: 430, app: 780 } as const;
const APPS = [535, 595, 655] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const fwdOn = s <= 2 || s === 4;
  const revOn = s === 0 || s >= 3;

  return (
    <>
      <SceneTitle sub="same box in the middle, opposite side, opposite job">Forward proxy vs reverse proxy</SceneTitle>

      <Swimlane x={30} y={150} w={940} h={270} title="forward proxy" sub="works for the clients" tone="accent" active={s === 1 || s === 2} dim={!fwdOn} show={lanes} />
      <Swimlane x={30} y={440} w={940} h={295} title="reverse proxy" sub="works for the servers" tone="info" active={s === 3} dim={!revOn} show={lanes} />

      {/* step 2: the CONNECT tunnel, drawn under the nodes */}
      <Box x={(FW.laptop + FW.site) / 2} y={TOP} w={FW.site - FW.laptop} h={26} tone="success" fill="soft" show={s === 2} delay={1.8} />

      {/* forward: office network = laptop + proxy */}
      <Box x={360} y={TOP + 5} w={340} h={150} dashed fill="none" tone="faint" tag="office network" show={lanes && s !== 4} />
      <NetNode kind="client" x={FW.laptop} y={TOP} size={70} label="laptop" show={lanes} />
      <NetNode kind="server" x={FW.proxy} y={TOP} size={70} label="proxy" tone="accent" glow={s === 1 || s === 2} show={lanes} />
      <NetNode kind="cloud" x={FW.site} y={TOP} size={70} label="news.example" tone="muted" show={lanes} />

      {s === 1 && <Travel key="f1" path={[[FW.laptop + 40, TOP - 10], [FW.proxy - 40, TOP - 10]]} label="GET http://news.example/" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />}
      {s === 1 && <Travel key="f2" path={[[FW.proxy + 40, TOP - 10], [FW.site - 40, TOP - 10]]} label="GET /" size="xs" tone="warning" absorb delay={1.8} duration={1.3} />}
      <Label x={(FW.proxy + FW.site) / 2} y={TOP - 55} size="xs" tone="muted" show={s === 1} delay={3.1}>
        site sees: the proxy's address
      </Label>

      {s === 2 && <Travel key="c1" path={[[FW.laptop + 40, TOP - 10], [FW.proxy - 40, TOP - 10]]} label="CONNECT news.example:443" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />}
      <Label x={700} y={TOP - 62} size="xs" tone="success" wrap={300} show={s === 2} delay={2.1}>
        encrypted tunnel: the proxy sees only the host name
      </Label>

      {/* reverse: company network = reverse proxy + app servers */}
      <NetNode kind="user" x={RV.user} y={BOT} size={70} label="you" show={lanes} />
      <Box x={RV.app} y={BOT} w={300} h={200} dashed fill="none" tone="faint" tag="private network" show={lanes} />
      <NetNode kind="lb" x={RV.proxy} y={BOT} size={70} label="shop.example.com" sub="reverse proxy" tone="info" glow={s === 3} show={lanes} />
      {APPS.map((y, i) => (
        <Box key={y} x={RV.app} y={y} w={150} h={48} label={`app ${i + 1}`} tone={s === 3 && i === 1 ? 'info' : 'muted'} fill={s === 3 && i === 1 ? 'soft' : 'surface'} show={lanes} />
      ))}
      {s === 3 && <Travel key="r1" path={[[RV.user + 40, BOT], [RV.proxy - 40, BOT]]} label="GET /cart" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />}
      {s === 3 && <Travel key="r2" path={[[RV.proxy + 40, BOT], [RV.app - 80, BOT]]} label="+ X-Forwarded-For" size="xs" tone="warning" absorb delay={1.8} duration={1.4} glow />}
      <Label x={(RV.user + RV.proxy) / 2} y={BOT - 45} size="xs" tone="muted" show={s === 3} delay={0.2}>
        DNS: the name points at the proxy
      </Label>

      {/* step 4: who knows the proxy is there */}
      <Label x={FW.laptop} y={TOP + 85} size="xs" tone="accent" show={s === 4} delay={0.2}>
        knows: set up to use it
      </Label>
      <Label x={FW.site} y={TOP + 85} size="xs" tone="faint" show={s === 4} delay={0.6}>
        never sees the laptop
      </Label>
      <Label x={RV.user + 40} y={BOT + 100} size="xs" tone="faint" show={s === 4} delay={1.2}>
        thinks it is the shop
      </Label>
      <Label x={RV.app} y={BOT + 120} size="xs" tone="info" show={s === 4} delay={1.6}>
        hidden behind the proxy
      </Label>

      {/* step 5: proxy vs VPN */}
      <Box x={270} y={400} w={420} h={260} tag="forward proxy" label="one app's web traffic" sub="the apps set to use it, e.g. the browser" tone="accent" fill="soft" show={s === 5} />
      <Box x={730} y={400} w={420} h={260} tag="VPN (virtual private network)" label="all the device's traffic" sub="every app, through one encrypted tunnel" tone="success" fill="soft" show={s === 5} delay={0.4} />

      {/* step 6: summary */}
      <Table
        x={90}
        y={190}
        columns={['', 'forward proxy', 'reverse proxy']}
        colW={[240, 290, 290]}
        rowH={70}
        rows={[
          ['works for', 'the clients', 'the servers'],
          ['set up by', 'client settings', 'the site\'s DNS'],
          ['hides', 'the clients', 'the servers'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info' }}
        show={s === 6}
        stagger={0.12}
      />
    </>
  );
}

export default defineChapter({
  title: 'Who the middle server works for',
  steps: [
    { caption: 'A **proxy** is a server in the middle that receives a request and sends it on for someone else. Both pictures have one; what differs is *whose side* it stands on.', duration: 10000 },
    { caption: '**Forward proxy.** The office sets every laptop to use the proxy, so the browser sends it the full URL, `GET http://news.example/`. The proxy fetches the page. The website sees only the proxy\'s address.', duration: 12500 },
    { caption: 'For HTTPS the laptop asks `CONNECT news.example:443`: "open a tunnel for me". The proxy then passes encrypted bytes both ways and sees only the host name, not the pages.', duration: 11500 },
    { caption: '**Reverse proxy.** The shop\'s DNS points its name at the proxy, so your browser sends a normal `GET /cart` to it. The proxy picks a hidden app server and adds `X-Forwarded-For` with your real address.', duration: 13000 },
    {
      caption: 'So who knows the proxy is there? The laptop was configured to use the forward proxy; the website is unaware. With a reverse proxy it flips: you think it is the shop, and the servers hide behind it.',
      duration: 12500,
      checkpoint: {
        prompt: 'With a reverse proxy, does your browser know there is a proxy at all?',
        options: ['Yes, it is configured in the browser settings', 'No, DNS sends it to the proxy and it looks like the website', 'Only for HTTPS'],
        answer: 1,
        explanation: 'The site owner set it up. The name resolves to the proxy, so to you the proxy simply is the website.',
      },
    },
    { caption: '**Proxy vs VPN.** A forward proxy handles the apps set to use it, often just the browser. A VPN (virtual private network) carries all of the device\'s traffic, from every app, through one encrypted tunnel.', duration: 11500 },
    { caption: 'Interview answer: a forward proxy acts for clients, who are configured to use it, and hides them from servers. A reverse proxy acts for servers, sits where DNS points, and hides them from clients.', duration: 11000 },
  ],
  Scene,
});

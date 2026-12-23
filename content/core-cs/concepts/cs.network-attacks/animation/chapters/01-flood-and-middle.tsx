'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   real user info · server / router accent · attacker and fake traffic danger
 *   normal messages warning · defences and encryption success
 */

const SERVER: [number, number] = [790, 250];
const BOTS = [230, 330, 430, 530];
const CLIENT: [number, number] = [140, 650];
const QX = 600;
const QY = 430;

const LAPTOP: [number, number] = [150, 300];
const MITM: [number, number] = [500, 500];
const ROUTER: [number, number] = [850, 300];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flood = s >= 1 && s <= 4;
  const middle = s >= 5 && s <= 7;

  const queue: (string | null)[] =
    s === 1 ? ['you', null, null, null, null, null] : s >= 2 ? ['?', '?', '?', '?', '?', '?'] : [];
  const qTone: Record<number, Tone> = s === 1 ? { 0: 'info' } : { 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger', 4: 'danger', 5: 'danger' };

  return (
    <>
      <SceneTitle sub="stop the service, or read the traffic">Common network attacks</SceneTitle>

      {/* step 0: the map */}
      {[
        ['DDoS', 'flood a server so real users cannot get in', 'danger'],
        ['spoofing', 'forge the sender address on a packet', 'warning'],
        ['man in the middle', 'secretly relay, read and change traffic', 'danger'],
        ['ARP poisoning', 'get into the middle on a local network', 'warning'],
      ].map(([t, sub, tone], i) => (
        <Box key={t} x={500} y={250 + i * 110} w={720} h={86} label={t} sub={sub} labelSize="sm" tone={tone as 'danger' | 'warning'} fill="soft" show={s === 0} delay={0.3 + i * 0.5} />
      ))}

      {/* steps 1-4: SYN flood */}
      <Box x={SERVER[0]} y={SERVER[1]} w={220} h={80} label="server" sub={s >= 2 ? 'overloaded' : 'listening'} labelSize="sm" tone="accent" fill="soft" show={flood} glow={s === 3} glowTone="danger" />
      <Cells values={queue} x={QX} y={QY} cell={56} indices={false} highlight={qTone} label="half-open queue" show={flood && s <= 3} delay={s === 2 ? 1.6 : s === 1 ? 1.4 : 0} stagger={s === 2 ? 0.25 : 0.04} />
      <Label x={786} y={510} size="sm" wrap={380} tone={s === 1 ? 'info' : 'danger'} show={flood && s <= 3} delay={s === 1 ? 1.8 : 3}>
        {s === 1 ? 'slot held until your ACK' : 'every slot waits for an ACK that never comes'}
      </Label>

      {BOTS.map((y, i) => (
        <g key={y}>
          <Box x={140} y={y} w={180} h={64} label="bot" sub="fake sender" labelSize="sm" tone="danger" fill="soft" show={flood && s >= 2} delay={s === 2 ? i * 0.2 : 0} />
          {s === 2 && [0, 1].map((r) => <Travel key={`b${i}${r}`} path={[[230, y], [680, SERVER[1]]]} label="SYN" size="xs" tone="danger" absorb duration={1.2} delay={0.4 + i * 0.25 + r * 1.3} />)}
        </g>
      ))}

      <Box x={CLIENT[0]} y={CLIENT[1]} w={180} h={64} label="real user" labelSize="sm" tone="info" fill="soft" show={flood} />
      {s === 1 && <Travel key="syn1" path={[[230, CLIENT[1]], [680, SERVER[1] + 20]]} label="SYN" size="xs" tone="warning" absorb duration={1.4} delay={0.3} />}
      {s === 3 && <Travel key="syn3" path={[[230, CLIENT[1]], [600, 360]]} label="SYN" size="xs" tone="info" absorb duration={1.4} delay={0.3} />}
      <Label x={560} y={600} size="md" tone="danger" weight={650} show={s === 3} delay={1.8}>
        queue full: SYN dropped
      </Label>

      {/* step 4: distributed, and the defences */}
      <Label x={50} y={178} size="sm" anchor="start" tone="danger" show={s === 4}>
        thousands of hijacked machines
      </Label>
      {[
        ['SYN cookies', 'keep no slot until a real ACK proves the user'],
        ['rate limits', 'cap SYNs per address and per second'],
        ['filtering networks / CDN', 'absorb and drop the flood upstream'],
      ].map(([t, sub], i) => (
        <Box key={t} x={700} y={400 + i * 100} w={480} h={80} label={t} sub={sub} labelSize="sm" tone="success" fill="soft" show={s === 4} delay={0.5 + i * 0.6} />
      ))}

      {/* steps 5-7: man in the middle on a local network */}
      <Box x={LAPTOP[0]} y={LAPTOP[1]} w={200} h={70} label="laptop" sub="192.168.1.20" labelSize="sm" tone="info" fill="soft" show={middle} />
      <Box x={ROUTER[0]} y={ROUTER[1]} w={220} h={70} label="router" sub="192.168.1.1" labelSize="sm" tone="accent" fill="soft" show={middle} />
      <Box x={MITM[0]} y={MITM[1]} w={220} h={70} label="attacker" sub="same Wi-Fi" labelSize="sm" tone="danger" fill="soft" show={middle} glow={s === 6} glowTone="danger" />

      <Arrow from={[250, 300]} to={[740, 300]} tone="faint" dashed show={s === 5} label="where frames should go" labelSize="sm" labelOffset={-26} />
      {s === 5 && <Travel key="arp" path={[[400, 500], [150, 340]]} label="fake ARP reply" size="xs" tone="danger" absorb duration={1.6} delay={0.4} />}
      <Table
        x={60}
        y={590}
        columns={["laptop's ARP table: IP", 'MAC (hardware address)']}
        colW={[330, 400]}
        rowH={52}
        rows={[['192.168.1.1', s >= 5 && s <= 7 ? 'ee:ee  (the attacker!)' : 'aa:aa  (router)']]}
        highlightRows={{ 0: 'danger' }}
        show={middle}
        delay={s === 5 ? 2 : 0}
      />

      <Arrow from={[200, 340]} to={[400, 470]} tone={s === 7 ? 'success' : 'danger'} show={s >= 6 && middle} />
      <Arrow from={[600, 470]} to={[800, 340]} tone={s === 7 ? 'success' : 'danger'} show={s >= 6 && middle} />
      {s === 6 && <Travel key="pw" path={[[200, 340], [400, 470], [600, 470], [800, 340]]} label="password=hunter2" size="xs" tone="danger" duration={3} delay={0.3} />}
      {s === 7 && <Travel key="enc" path={[[200, 340], [400, 470], [600, 470], [800, 340]]} label="x9$Qz…" size="xs" tone="success" duration={3} delay={0.3} />}
      <Label x={500} y={420} size="sm" tone="danger" show={s === 6} delay={1.6}>
        reads it, relays it
      </Label>
      <Label x={500} y={390} size="sm" tone="success" wrap={340} show={s === 7} delay={1.8}>
        HTTPS: only gibberish, and no valid certificate to fake the site
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        DDoS floods from many machines; spoofing forges senders; a man in the middle relays and reads. Defend with SYN cookies, rate limits, filtering, and TLS everywhere.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Flood the server, sit in the middle',
  steps: [
    { caption: 'Most network attacks either **stop a service from answering** or **read and change traffic** meant for someone else. Four classic names cover both.', duration: 9000 },
    { caption: 'A normal TCP start: your **SYN** arrives and the server keeps a slot in its **half-open queue** while it waits for your final ACK. When the ACK comes, the slot is freed.', duration: 11000 },
    { caption: 'A **SYN flood**: bots send SYN after SYN with **spoofed** (forged) sender addresses. The server answers the fake addresses, which never reply, so every slot waits for an ACK that never comes.', duration: 12000 },
    {
      caption: 'Now a real user sends a SYN. The queue is full, so it is **dropped**: the service is down for real users without anyone breaking in. That is **denial of service**.',
      duration: 11000,
      checkpoint: {
        prompt: 'The half-open queue is full of fake SYNs. What happens to the real user\'s SYN?',
        options: ['It replaces the oldest fake entry', 'It is dropped, so the user cannot connect', 'The server asks the bots to stop'],
        answer: 1,
        explanation: 'With no free slot, new connection attempts are dropped. The attacker only had to keep the queue full.',
      },
    },
    { caption: 'A **DDoS** (distributed) sends the flood from thousands of hijacked machines, so blocking one address is useless. Defences: **SYN cookies** store nothing until a real ACK returns, rate limits, and large networks that filter the flood upstream.', duration: 14000 },
    { caption: 'Now a man in the middle. On café Wi-Fi, ARP maps the router\'s IP to its hardware (MAC) address, and replies are **not checked**. The attacker sends a fake reply: "the router\'s IP is at my MAC". That is **ARP poisoning**.', duration: 14000 },
    { caption: 'The laptop now sends every frame to the attacker, who **reads** it and relays it to the real router. Nobody notices. Over plain HTTP, the password is visible.', duration: 11000 },
    { caption: 'With **HTTPS**, the attacker still relays the bytes but sees only encrypted gibberish, and cannot pose as the site because it has no valid certificate and private key for it. The browser warns instead.', duration: 12000 },
    { caption: 'The interview answer: DDoS overwhelms a server from many machines, spoofing forges sender addresses, a man in the middle relays and reads traffic, often via ARP poisoning. Defend with SYN cookies, rate limits, filtering, and TLS.', duration: 12000 },
  ],
  Scene,
});

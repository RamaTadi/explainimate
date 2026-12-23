'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client info · server accent
 *   handshake messages warning · shared secret / checks passed success
 *   encrypted traffic success · attacker danger
 * Time runs downwards; a message is a slanted arrow because it takes time to arrive.
 */

const CX = 260;
const SX = 740;
const TOP = 205;
const BOTTOM = 720;
const DROP = 45;

interface Msg {
  k: string;
  dir: 'cs' | 'sc';
  y: number;
  label: string;
  tag: string;
  tone: Tone;
  step: number;
}

const MSGS: Msg[] = [
  { k: 'ch', dir: 'cs', y: 235, label: 'ClientHello: my options + key share', tag: 'hello', tone: 'warning', step: 1 },
  { k: 'sh', dir: 'sc', y: 315, label: 'ServerHello: my choice + key share', tag: 'hello', tone: 'warning', step: 2 },
  { k: 'cert', dir: 'sc', y: 395, label: 'certificate + signature + Finished', tag: 'cert', tone: 'warning', step: 3 },
  { k: 'fin', dir: 'cs', y: 475, label: 'Finished (encrypted)', tag: 'fin', tone: 'success', step: 5 },
  { k: 'get', dir: 'cs', y: 565, label: 'GET /account  (encrypted)', tag: 'data', tone: 'success', step: 6 },
  { k: 'resp', dir: 'sc', y: 625, label: '200 OK + page  (encrypted)', tag: 'data', tone: 'success', step: 6 },
];

const CHECKS = [
  'signed by a CA I trust?',
  'name is bank.example?',
  'not expired?',
  'signature verifies with its public key?',
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const timeline = s <= 6;
  const attack = s === 7;

  const msgEl = (m: Msg) => {
    if (s === 4 && m.step > 3) return null;
    const from: [number, number] = m.dir === 'cs' ? [CX, m.y] : [SX, m.y];
    const to: [number, number] = m.dir === 'cs' ? [SX, m.y + DROP] : [CX, m.y + DROP];
    const fresh = m.step === s;
    const order = MSGS.filter((x) => x.step === s).indexOf(m);
    const d = fresh ? 0.4 + order * 2 : 0;
    return (
      <g key={m.k}>
        {fresh && <Travel key={`t${m.k}${s}`} path={[from, to]} label={m.tag} size="xs" tone={m.tone} absorb duration={1.4} delay={d} />}
        <Arrow from={from} to={to} tone={m.tone} label={m.label} labelSize="sm" labelOffset={m.dir === 'cs' ? 24 : -28} width="base" delay={fresh ? d + 1.3 : 0} show={m.step <= s} />
      </g>
    );
  };

  return (
    <>
      <SceneTitle sub="HTTPS = HTTP inside TLS · time runs down the page">TLS handshake</SceneTitle>

      {/* timelines */}
      <Box x={CX} y={170} w={200} h={56} label="browser" sub={s >= 5 ? 'secure' : 'TCP connected'} labelSize="sm" tone="info" fill="soft" show={timeline} glow={s === 5} glowTone="success" />
      <Box x={SX} y={170} w={220} h={56} label="bank.example" sub={s >= 5 ? 'secure' : 'TCP connected'} labelSize="sm" tone="accent" fill="soft" show={timeline} glow={s === 5} glowTone="success" />
      <Arrow from={[CX, TOP]} to={[CX, BOTTOM]} tone="info" dashed head="none" width="hair" draw={false} show={timeline} />
      <Arrow from={[SX, TOP]} to={[SX, BOTTOM]} tone="accent" dashed head="none" width="hair" draw={false} show={timeline} />

      {timeline && MSGS.map(msgEl)}

      {/* step 2: the same secret appears on both sides */}
      <Box x={105} y={365} w={150} h={70} label="secret" sub="computed" labelSize="sm" tone="success" fill="soft" show={timeline && s >= 2 && s !== 4} delay={s === 2 ? 2 : 0} glow={s === 2} glowTone="success" />
      <Box x={895} y={365} w={150} h={70} label="secret" sub="computed" labelSize="sm" tone="success" fill="soft" show={timeline && s >= 2 && s !== 4} delay={s === 2 ? 2 : 0} glow={s === 2} glowTone="success" />
      <Label x={500} y={490} size="sm" tone="muted" wrap={420} show={s === 2} delay={2.6}>
        an eavesdropper who copied both key shares still cannot compute it
      </Label>

      {/* step 4: the client's checks */}
      {CHECKS.map((t, i) => (
        <Box key={t} x={500} y={505 + i * 56} w={600} h={46} label={`✓  ${t}`} labelSize="sm" tone="success" fill="soft" show={s === 4} delay={0.4 + i * 0.7} glow={i === 3} glowTone="success" />
      ))}

      {/* step 6: bulk data uses symmetric keys */}
      <Label x={500} y={712} size="sm" tone="success" show={s === 6} delay={4.4}>
        symmetric keys from the secret
      </Label>

      {/* step 7: a man in the middle */}
      <Box x={140} y={330} w={180} h={80} label="browser" labelSize="sm" tone="info" fill="soft" show={attack} />
      <Box x={500} y={330} w={200} h={80} label="attacker" sub="in the middle" labelSize="sm" tone="danger" fill="soft" show={attack} />
      <Box x={860} y={330} w={200} h={80} label="bank.example" labelSize="sm" tone="accent" fill="soft" show={attack} />
      <Arrow from={[400, 330]} to={[230, 330]} tone="danger" show={attack} delay={1.6} />
      <Label x={315} y={262} size="sm" tone="danger" show={attack} delay={1.6}>
        fake certificate
      </Label>
      <Arrow from={[770, 330]} to={[600, 330]} tone="faint" dashed head="none" show={attack} />
      {attack && <Travel key="fake" path={[[400, 330], [230, 330]]} label="cert" size="xs" tone="danger" absorb duration={1.4} delay={0.4} />}
      <Box x={200} y={490} w={380} h={110} label="✗ not trusted" sub="no CA signed it for bank.example" labelSize="sm" tone="danger" fill="soft" show={attack} delay={2.2} glow glowTone="danger" />
      <Label x={700} y={490} size="sm" tone="muted" wrap={400} show={attack} delay={3}>
        It could forward the real certificate, but it cannot sign with the bank&apos;s private key, so that fails too.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Key shares give both sides a secret nobody else can compute; the certificate and signature prove the server; then everything is encrypted with fast symmetric keys.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hello, prove it, then encrypt',
  steps: [
    { caption: '**HTTPS** is HTTP inside **TLS** (Transport Layer Security). The TCP connection is already open. TLS must now make the traffic unreadable to others and prove the server really is `bank.example`.', duration: 11000 },
    { caption: '**ClientHello**: the browser lists the encryption methods it supports and sends its half of a **key exchange**, called a *key share*.', duration: 9000 },
    { caption: '**ServerHello**: the server picks a method and sends its own key share. From the two shares, each side computes the **same secret**, and someone who copied both shares still cannot (that is the maths of key exchange).', duration: 13000 },
    { caption: 'The server sends its **certificate** ("this public key belongs to bank.example", signed by a certificate authority) and a **signature** over the handshake made with its private key, then its Finished message.', duration: 12000 },
    {
      caption: 'The browser **checks**: a trusted authority signed the certificate, the name matches, it is in date, and the signature verifies with the certificate\'s public key. Only the holder of the private key could have made that signature.',
      duration: 13500,
      checkpoint: {
        prompt: 'An attacker can copy the real bank\'s certificate, which is public. Which check stops them from posing as the bank?',
        options: ['The certificate name check', 'The signature over this handshake, made with the private key', 'The expiry date check'],
        answer: 1,
        explanation: 'A copied certificate passes the name and date checks. But the signature over this handshake needs the bank\'s private key, which never leaves the bank.',
      },
    },
    { caption: 'The browser sends its own **Finished**: an encrypted summary of the whole handshake. If anyone altered a hello on the way, the summaries would not match. The connection is now **secure**.', duration: 11000 },
    { caption: 'Now the real HTTP request and response flow, **encrypted**. Bulk data uses **symmetric keys** (one shared key) derived from the secret, because public-key maths is far too slow for every byte.', duration: 12000 },
    { caption: 'A **man in the middle** can relay messages, but it cannot present a certificate for `bank.example` signed by a trusted authority, nor sign with the bank\'s private key. The browser stops with a warning.', duration: 12000 },
    { caption: 'The interview answer: key shares let both sides agree on a secret, the certificate plus signature prove the server\'s identity, Finished messages detect tampering, and symmetric keys encrypt the traffic.', duration: 11000 },
  ],
  Scene,
});

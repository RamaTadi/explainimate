'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   people, browser, messages ink · hash fingerprint muted · private key / signature info
 *   public key success · certificate authority accent · attacker and failures danger
 */

const L: [number, number] = [110, 250];
const R: [number, number] = [890, 250];
const XS = [140, 375, 615, 855] as const;
const SIGN_Y = 420;
const VER_Y = 590;

const row = (y: number, labels: readonly [string, string, string, string], tones: readonly ('ink' | 'muted' | 'info' | 'success' | 'danger' | 'accent')[], show: boolean, tag: string, base = 0.2) => (
  <>
    <Label x={40} y={y - 70} size="xs" tone="faint" anchor="start" show={show} delay={base}>
      {tag}
    </Label>
    {labels.map((t, i) => (
      <Box key={`${tag}${i}`} x={XS[i] ?? 0} y={y} w={200} h={70} label={t} mono={i === 1 || i === 0} labelSize="xs" tone={tones[i]} fill="soft" show={show} delay={base + i * 0.6} glow={i === 3 && (tones[3] === 'success' || tones[3] === 'danger')} glowTone={tones[3] === 'danger' ? 'danger' : 'success'} />
    ))}
    {[0, 1, 2].map((i) => (
      <Arrow key={`${tag}a${i}`} from={[(XS[i] ?? 0) + 102, y]} to={[(XS[i + 1] ?? 0) - 102, y]} tone="faint" show={show} delay={base + i * 0.6 + 0.3} />
    ))}
  </>
);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const msg = s <= 3;
  const cert = s >= 4 && s <= 6;

  return (
    <>
      <SceneTitle sub="who sent it, was it changed, and whose key is this?">Digital signatures and certificates</SceneTitle>

      {/* steps 0-3: Alice signs a payment, the bank verifies */}
      <NetNode kind="user" x={L[0]} y={L[1]} size={80} label="Alice" show={msg} />
      <NetNode kind="server" x={R[0]} y={R[1]} size={80} label="bank" show={msg} />
      <Arrow from={[L[0] + 50, L[1]]} to={[R[0] - 50, R[1]]} head="none" tone="faint" width="hair" show={msg} />
      {s === 0 && <Travel key="m0" path={[[L[0] + 50, L[1]], [R[0] - 50, R[1]]]} label="pay Bob 100" size="xs" tone="ink" absorb delay={0.3} duration={1.8} />}
      <Label x={500} y={400} size="md" tone="muted" wrap={760} show={s === 0} delay={1.8}>
        did Alice really send this? was it changed on the way?
      </Label>

      {row(SIGN_Y, ['pay Bob 100', 'hash 514cb056', 'sign: private key', 'signature'], ['ink', 'muted', 'info', 'info'], s >= 1 && s <= 3, 'Alice signs')}
      {s === 1 && <Travel key="m1" path={[[L[0] + 50, L[1]], [R[0] - 50, R[1]]]} label="message + signature" size="xs" tone="info" absorb delay={2.8} duration={1.8} />}

      {row(VER_Y, ['pay Bob 100', 'hash 514cb056', 'check: public key', 'match: accept'], ['ink', 'muted', 'success', 'success'], s === 2, 'the bank verifies')}

      {/* step 3: tampered in transit */}
      <NetNode kind="user" x={500} y={L[1] + 10} size={64} label="attacker" tone="danger" show={s === 3} />
      {s === 3 && <Travel key="m3" path={[[500, L[1] - 40], [R[0] - 50, R[1] - 40]]} label="pay Eve 900 + same signature" size="xs" tone="danger" absorb delay={0.4} duration={1.6} />}
      {row(VER_Y, ['pay Eve 900', 'hash 743377d9', 'check: public key', 'mismatch: reject'], ['danger', 'muted', 'success', 'danger'], s === 3, 'the bank verifies', 1.6)}

      {/* steps 4-6: whose public key is it? */}
      <NetNode kind="client" x={L[0]} y={L[1]} size={80} label="browser" show={cert} />
      <NetNode kind="server" x={R[0]} y={R[1]} size={80} label="bank.example" show={cert} />
      <Arrow from={[L[0] + 50, L[1]]} to={[R[0] - 50, R[1]]} head="none" tone="faint" width="hair" show={cert} />
      <NetNode kind="user" x={500} y={420} size={70} label="attacker in the middle" tone="danger" show={s === 4} delay={0.3} />
      {s === 4 && <Travel key="fake" path={[[470, 380], [L[0] + 50, L[1] + 20]]} label="'my key is the bank's'" size="xs" tone="danger" absorb delay={1.2} duration={1.6} />}
      <Label x={500} y={560} size="md" tone="danger" show={s === 4} delay={2.8}>
        a signature check is only as good as the key
      </Label>

      {/* step 5: the certificate */}
      {s === 5 && <Travel key="cert" path={[[R[0] - 50, R[1]], [L[0] + 50, L[1]]]} label="certificate" size="xs" tone="accent" absorb delay={0.3} duration={1.6} />}
      <Box x={500} y={490} w={480} h={250} tone="accent" fill="surface" tag="certificate" show={s === 5} delay={1.6}>
        <Label x={-210} y={-80} size="sm" anchor="start" mono>
          name: bank.example
        </Label>
        <Label x={-210} y={-30} size="sm" anchor="start" mono tone="success">
          public key: (the bank's)
        </Label>
        <Label x={-210} y={20} size="sm" anchor="start" mono tone="muted">
          valid until: a date
        </Label>
        <Label x={-210} y={70} size="sm" anchor="start" mono tone="accent">
          signed by: a CA
        </Label>
      </Box>

      {/* step 6: the browser checks the chain up to a trusted root */}
      <Box x={300} y={380} w={300} h={64} label="root CA" sub="in the browser's trust store" labelSize="sm" tone="accent" fill="soft" show={s === 6} />
      <Box x={300} y={500} w={300} h={64} label="intermediate CA" labelSize="sm" tone="accent" show={s === 6} delay={0.4} />
      <Box x={300} y={620} w={300} h={64} label="bank.example" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={0.8} />
      <Arrow from={[300, 412]} to={[300, 468]} tone="accent" label="signs" labelSize="xs" labelOffset={34} show={s === 6} delay={0.6} />
      <Arrow from={[300, 532]} to={[300, 588]} tone="accent" label="signs" labelSize="xs" labelOffset={34} show={s === 6} delay={1} />
      <Label x={560} y={420} size="sm" tone="success" anchor="start" show={s === 6} delay={1.6}>
        signatures check out to a root
      </Label>
      <Label x={560} y={500} size="sm" tone="success" anchor="start" show={s === 6} delay={2.2}>
        name matches the site
      </Label>
      <Label x={560} y={580} size="sm" tone="success" anchor="start" show={s === 6} delay={2.8}>
        not expired
      </Label>
      <Label x={560} y={650} size="sm" tone="accent" anchor="start" show={s === 6} delay={3.4}>
        → trust the bank's public key
      </Label>

      {/* step 7: summary */}
      <Label x={500} y={360} size="md" wrap={820} show={s === 7} delay={0.2}>
        signature: a hash signed with a private key, checked with the public key: proves sender and integrity
      </Label>
      <Label x={500} y={510} size="md" tone="accent" wrap={820} show={s === 7} delay={0.9}>
        certificate: "this key belongs to this name", signed by a CA the browser already trusts
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sign, verify, vouch',
  steps: [
    { caption: 'Alice sends her bank `pay Bob 100`. The bank has two questions: did Alice really send it, and was it changed on the way? Encryption hides a message; it does not answer these.', duration: 10500 },
    { caption: 'To **sign**, Alice hashes the message into a short fingerprint, then signs that hash with her **private key**. The result, the **signature**, travels with the message.', duration: 12000, notes: 'Hash values shown are the first 8 hex digits of the SHA-256 hash of each message.' },
    { caption: 'To **verify**, the bank hashes what it received and uses Alice\'s **public key** to check the signature against that hash. They match: only Alice\'s private key could have made it, and the message is unchanged.', duration: 13000 },
    {
      caption: 'An attacker changes the message to `pay Eve 900` and keeps the signature. The new hash is completely different, so the check fails and the bank rejects it. The attacker cannot re-sign without Alice\'s private key.',
      duration: 13500,
      checkpoint: {
        prompt: 'The attacker changes the amount but keeps Alice\'s signature. What does the bank\'s check say?',
        options: ['Valid: the signature is genuine', 'Invalid: the new message has a different hash', 'Valid, unless the message is encrypted'],
        answer: 1,
        explanation: 'The signature covers the hash of the original message. Any change gives a new hash, which the old signature does not match.',
      },
    },
    { caption: 'But whose public key are we using? When your browser visits `bank.example`, an attacker in the middle could hand it their own key and claim it is the bank\'s. Every check would then "pass".', duration: 11500 },
    { caption: 'A **certificate** fixes this. It is a small document: a name, that name\'s public key, a validity date, and a signature from a **certificate authority** (CA), an organisation that checks who controls the domain.', duration: 13000 },
    { caption: 'The browser ships with trusted root CA keys, the **trust store**. It checks the signatures up the chain to a root, that the name matches the site, and that the certificate has not expired. Only then does it trust the key.', duration: 13500 },
    { caption: 'Interview answer: a digital signature is a hash signed with a private key and verified with the public key, proving sender and integrity. A certificate binds a name to a public key and is signed by a CA the browser trusts.', duration: 12500 },
  ],
  Scene,
});

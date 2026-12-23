'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Alice, Bob and readable text ink · shared / session key accent · public key success
 *   private key info · ciphertext in flight warning · eavesdropper and leaks danger
 */

const A: [number, number] = [110, 280];
const B: [number, number] = [890, 280];
const EVE: [number, number] = [500, 500];
const WIRE = A[1];
const right = (label: string, k: string, tone: 'ink' | 'warning' | 'accent' | 'success' = 'warning', delay = 0.3) => (
  <Travel key={k} path={[[A[0] + 50, WIRE], [B[0] - 50, WIRE]]} label={label} size="xs" tone={tone} absorb delay={delay} duration={1.8} />
);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const people = s <= 4 || s === 6;
  const sym = s === 1 || s === 2;
  const asym = s === 3 || s === 4;
  const https = s === 6;

  return (
    <>
      <SceneTitle sub="one shared key, or a public and a private key">Symmetric vs asymmetric encryption</SceneTitle>

      <NetNode kind="user" x={A[0]} y={A[1]} size={80} label="Alice" show={people} />
      <NetNode kind="user" x={B[0]} y={B[1]} size={80} label={https ? 'server' : 'Bob'} show={people} />
      <Arrow from={[A[0] + 50, WIRE]} to={[B[0] - 50, WIRE]} head="none" tone="faint" width="hair" show={people} />
      <NetNode kind="user" x={EVE[0]} y={EVE[1]} size={70} label="eavesdropper" tone="danger" show={people && !https} />
      <Arrow from={[EVE[0], EVE[1] - 45]} to={[EVE[0], WIRE + 6]} head="none" tone="danger" dashed width="hair" show={people && !https} />

      {/* step 0: plain text leaks */}
      {s === 0 && right('meet at 5', 'p0', 'ink')}
      <Label x={EVE[0]} y={EVE[1] + 110} size="sm" tone="danger" show={s === 0} delay={1.4}>
        reads: meet at 5
      </Label>

      {/* steps 1-2: symmetric, one shared key */}
      <Box x={A[0]} y={A[1] + 120} w={110} h={50} label="key K" labelSize="sm" tone="accent" fill="soft" show={sym} />
      <Box x={B[0]} y={B[1] + 120} w={110} h={50} label="key K" labelSize="sm" tone="accent" fill="soft" show={s === 1} />
      {s === 1 && right('Qm9!vT2z', 's1')}
      <Box x={A[0] + 60} y={A[1] - 100} w={300} h={56} label="meet at 5 → Qm9!vT2z" mono labelSize="xs" tone="warning" fill="soft" show={s === 1} delay={0.1} tag="lock with K" />
      <Box x={B[0] - 60} y={B[1] - 100} w={300} h={56} label="Qm9!vT2z → meet at 5" mono labelSize="xs" tone="success" fill="soft" show={s === 1} delay={2.2} tag="unlock with the same K" />
      <Label x={EVE[0]} y={EVE[1] + 110} size="sm" tone="faint" show={s === 1} delay={1.4}>
        sees only: Qm9!vT2z
      </Label>
      {s === 2 && right('key K', 'k2', 'accent')}
      <Label x={EVE[0]} y={EVE[1] + 110} size="sm" tone="danger" wrap={420} show={s === 2} delay={1.4}>
        copies K: can now read everything
      </Label>
      <Label x={500} y={170} size="sm" tone="danger" show={s === 2} delay={0.2}>
        how does Bob get K safely?
      </Label>

      {/* steps 3-4: asymmetric, a key pair */}
      <Box x={B[0] - 120} y={B[1] + 120} w={115} h={50} label="public" labelSize="sm" tone="success" fill="soft" show={asym} />
      <Box x={B[0] + 5} y={B[1] + 120} w={115} h={50} label="private" labelSize="sm" tone="info" fill="soft" glow={s === 4} glowTone="info" show={asym} />
      <Label x={B[0] + 5} y={B[1] + 170} size="xs" tone="info" show={s === 3} delay={0.4}>
        never leaves Bob
      </Label>
      {s === 3 && <Travel key="pub" path={[[B[0] - 50, WIRE], [A[0] + 50, WIRE]]} label="public key" size="xs" tone="success" absorb delay={0.6} duration={1.8} />}
      <Box x={A[0]} y={A[1] + 120} w={120} h={50} label="public" labelSize="sm" tone="success" fill="soft" show={asym} delay={s === 3 ? 2.4 : 0} />
      <Label x={EVE[0]} y={EVE[1] + 110} size="sm" tone="muted" wrap={440} show={s === 3} delay={1.6}>
        a copy of the public key is fine
      </Label>
      {s === 4 && right('Qm9!vT2z', 's4', 'warning', 0.6)}
      <Box x={A[0] + 60} y={A[1] - 100} w={300} h={56} label="lock with Bob's public key" labelSize="xs" tone="success" fill="soft" show={s === 4} delay={0.1} />
      <Box x={B[0] - 60} y={B[1] - 100} w={300} h={56} label="only the private key unlocks" labelSize="xs" tone="info" fill="soft" show={s === 4} delay={2.4} />
      <Label x={EVE[0]} y={EVE[1] + 110} size="sm" tone="faint" wrap={460} show={s === 4} delay={1.6}>
        has the public key and the message: still can't read it
      </Label>

      {/* step 5: speed */}
      <Meter x={200} y={330} w={600} h={30} value={1} tone="accent" label="symmetric: one shared key" valueLabel="fast" duration={0.8} delay={0.3} show={s === 5} />
      <Meter x={200} y={460} w={600} h={30} value={1} tone="success" label="asymmetric: key pair" valueLabel="much slower" duration={5} delay={0.3} show={s === 5} />
      <Label x={500} y={580} size="xs" tone="faint" show={s === 5} delay={1}>
        time to encrypt the same data (relative, illustrative)
      </Label>

      {/* step 6: HTTPS uses both */}
      <Box x={500} y={180} w={640} h={60} label="1. public-key math: agree on a session key" labelSize="sm" tone="success" fill="soft" show={https} />
      <Box x={A[0]} y={A[1] + 120} w={150} h={50} label="session key" labelSize="xs" tone="accent" fill="soft" show={https} delay={1.4} />
      <Box x={B[0]} y={B[1] + 120} w={150} h={50} label="session key" labelSize="xs" tone="accent" fill="soft" show={https} delay={1.4} />
      <Label x={500} y={WIRE + 120} size="xs" tone="muted" show={https} delay={1.6}>
        the session key itself never crosses the wire
      </Label>
      <Box x={500} y={520} w={640} h={60} label="2. symmetric: every byte with the session key" labelSize="sm" tone="accent" fill="soft" show={https} delay={2.2} />
      {https && [0, 1, 2, 3].map((i) => right('data', `d${i}`, 'warning', 2.8 + i * 0.35))}

      {/* step 7: summary */}
      <Table
        x={110}
        y={190}
        columns={['', 'symmetric', 'asymmetric']}
        colW={[220, 280, 280]}
        rowH={70}
        rows={[
          ['keys', 'one shared', 'public + private'],
          ['speed', 'fast', 'slow'],
          ['solves', 'bulk data', 'sharing a key'],
          ['in HTTPS', 'the data', 'the key setup'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'success' }}
        show={s === 7}
        stagger={0.12}
      />
    </>
  );
}

export default defineChapter({
  title: 'One key or a key pair',
  steps: [
    { caption: 'Alice sends Bob a message across a network anyone can listen to. Sent as plain text, an eavesdropper on the path reads it. **Encryption** scrambles it with a **key** so only the right key turns it back.', duration: 11500 },
    { caption: '**Symmetric** encryption: Alice and Bob share one secret key K. Alice locks the message with K, the eavesdropper sees only scrambled text, and Bob unlocks it with the **same** K. It is fast.', duration: 12000 },
    { caption: 'The catch: how does Bob get K? If Alice sends it over the network, the eavesdropper copies it and can read everything after. This is the **key-sharing problem**.', duration: 11000 },
    { caption: '**Asymmetric** encryption: Bob makes a linked key pair. The **public key** he hands to anyone, even the eavesdropper. The **private key** never leaves him.', duration: 10500 },
    {
      caption: 'Alice locks her message with Bob\'s public key. What the public key locks, only the private key unlocks. So the eavesdropper, holding the public key and the message, still cannot read it. Only Bob can.',
      duration: 13000,
      checkpoint: {
        prompt: 'The eavesdropper has Bob\'s public key and the locked message. Can they read it?',
        options: ['Yes, they have the key it was locked with', 'No, only Bob\'s private key unlocks it', 'Only if the message is short'],
        answer: 1,
        explanation: 'The public key can only lock. Unlocking needs the private key, which never leaves Bob.',
      },
    },
    { caption: 'So why not use key pairs for everything? Asymmetric encryption is **much slower** than symmetric. Fine for a small secret, too slow for a whole video or web page.', duration: 10500 },
    { caption: '**HTTPS uses both.** First, public-key math lets browser and server agree on a fresh **session key** that never crosses the wire readable. Then every byte is encrypted with that key, using fast symmetric encryption.', duration: 14000 },
    { caption: 'Interview answer: symmetric uses one shared key and is fast, but sharing the key is the problem. Asymmetric uses a public key to lock and a private key to unlock; it solves sharing but is slow. HTTPS combines them.', duration: 12500 },
  ],
  Scene,
});

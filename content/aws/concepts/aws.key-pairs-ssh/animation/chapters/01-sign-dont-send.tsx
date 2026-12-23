'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   laptop lane info · instance lane ink · private key accent · public key success
 *   challenge and signature in flight warning · lost / leaked key danger
 * Steps: 0 hook · 1 key pair created · 2 public key placed on instance · 3 challenge
 *        4 checkpoint: what goes back? · 5 signature checked, shell opens · 6 lost / leaked key · 7 summary
 */

const LX = 215;
const IX = 785;
const PAIR: [number, number] = [500, 250];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const keysPlaced = s >= 2 && main;

  return (
    <>
      <SceneTitle sub="the secret key signs; it never travels">Key pairs and SSH</SceneTitle>

      <Swimlane x={50} y={150} w={330} h={570} title="your laptop" tone="info" show={main} />
      <Swimlane x={620} y={150} w={330} h={570} title="EC2 instance" tone="ink" show={main} />

      {/* step 0: the question */}
      <Label x={500} y={430} size="sm" wrap={220} tone="muted" show={s === 0} delay={0.4}>
        how does the server know it is you, with no password sent?
      </Label>

      {/* step 1: AWS creates a matched pair */}
      <Box x={PAIR[0]} y={PAIR[1]} w={200} h={90} tone="muted" label="key pair" sub="created in EC2" show={s === 1} />
      {s === 1 && <Travel key="prv" path={[[PAIR[0] - 60, PAIR[1] + 45], [LX, 320]]} label="private" size="xs" tone="accent" absorb duration={1.2} delay={0.6} />}
      {s === 1 && <Travel key="pub" path={[[PAIR[0] + 60, PAIR[1] + 45], [IX, 320]]} label="public" size="xs" tone="success" absorb duration={1.2} delay={0.6} />}

      <Box x={LX} y={320} w={270} h={90} tone={s === 6 ? 'danger' : 'accent'} fill="soft" tag="private key" label="my-key.pem" mono labelSize="sm" glow={s === 1 || s === 6} glowTone={s === 6 ? 'danger' : 'accent'} show={main && s >= 1} delay={s === 1 ? 1.6 : 0} />
      <Label x={LX} y={405} size="xs" tone="faint" wrap={280} show={main && s >= 1} delay={s === 1 ? 1.8 : 0}>
        downloaded once; AWS keeps no copy
      </Label>

      <Box x={IX} y={320} w={270} h={90} tone="success" fill="soft" tag="~/.ssh/authorized_keys" label="public key" labelSize="sm" glow={s === 2} glowTone="success" show={keysPlaced} />
      <Label x={IX} y={395} size="xs" tone="faint" show={keysPlaced}>
        keys allowed to log in
      </Label>
      <Label x={500} y={250} size="xs" tone="muted" wrap={200} show={s === 2} delay={0.4}>
        written at launch for the default user
      </Label>

      {/* the handshake */}
      {s === 3 && <Travel key="ch" path={[[IX - 160, 470], [LX + 160, 470]]} label="random challenge" size="xs" tone="warning" duration={1.6} delay={0.4} />}
      {s === 4 && <Box x={LX} y={470} w={270} h={60} tone="warning" fill="soft" label="random challenge" labelSize="sm" />}
      {s === 5 && <Travel key="sig" path={[[LX + 160, 470], [IX - 160, 470]]} label="signature" size="xs" tone="warning" absorb duration={1.6} delay={0.3} />}
      <Label x={LX} y={545} size="xs" tone="accent" wrap={280} show={s === 4}>
        laptop signs it with the private key
      </Label>
      <Box x={IX} y={490} w={300} h={80} tone="success" label="check with public key" sub="match" labelSize="sm" glow show={s === 5} delay={2} />
      <Box x={LX} y={620} w={270} h={60} tone="success" label="ec2-user@server:~$" mono labelSize="xs" show={s === 5} delay={2.8} />
      <Label x={500} y={700} size="xs" tone="faint" wrap={560} show={s === 5} delay={3}>
        only the challenge and the signature crossed the network
      </Label>

      {/* step 6: lost or leaked */}
      <Box x={LX} y={560} w={290} h={180} tone="danger" fill="soft" tag="lost?" show={s === 6} />
      <Label x={LX} y={560} size="sm" wrap={250} show={s === 6} delay={0.2}>
        cannot download it again: get in another way
      </Label>
      <Box x={IX} y={560} w={290} h={180} tone="danger" fill="soft" tag="leaked?" show={s === 6} delay={0.5} />
      <Label x={IX} y={560} size="sm" wrap={250} show={s === 6} delay={0.7}>
        anyone can log in: remove its public key everywhere
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Public key on the instance, private key on your laptop. The server sends a challenge, your laptop signs it, the server checks it with the public key. The private key never leaves your machine.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sign the challenge, never send the key',
  steps: [
    { caption: 'You want a command line on your EC2 instance using **SSH** (Secure Shell). How can the server know it is you, without a password travelling over the network?', duration: 9500 },
    { caption: 'You create a **key pair** in EC2: two matched keys. The **private key** is downloaded to your laptop once, and AWS keeps no copy. What the private key signs, the **public key** can check.', duration: 12500 },
    { caption: 'When you launch the instance with that key pair, the public key is written into `authorized_keys`, the file listing which keys may log in as the default user.', duration: 11000 },
    { caption: 'You run `ssh -i my-key.pem ec2-user@<address>`. The server replies with a **random challenge**, a value that is different every time.', duration: 10000 },
    {
      caption: 'Your laptop must now prove it holds the private key.',
      duration: 6500,
      checkpoint: {
        prompt: 'What does the laptop send back to the server?',
        options: ['The private key file', 'The challenge, signed with the private key', 'The public key'],
        answer: 1,
        explanation: 'It sends a signature made with the private key. The server checks it with the public key. The private key itself never leaves the laptop.',
      },
    },
    { caption: 'The laptop sends back the challenge **signed** with the private key. The server checks the signature with the public key: it matches, and the shell opens. The private key never crossed the network.', duration: 13000 },
    { caption: 'Because AWS keeps no copy, a **lost** private key cannot be downloaded again: you get in another way, such as a keyless login service or by moving the disk to another instance. A **leaked** key lets anyone in, so remove its public key.', duration: 14000 },
    { caption: 'The interview answer: a key pair is a public key placed on the instance and a private key you keep. On SSH the server sends a challenge, your laptop signs it with the private key and the server verifies it with the public key, so the private key never leaves your machine.', duration: 14000 },
  ],
  Scene,
});

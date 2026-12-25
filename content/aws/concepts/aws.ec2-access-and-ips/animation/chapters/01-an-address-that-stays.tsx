'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your laptop info · instances ink (failed instance danger) · auto-assigned public IP muted
 *   Elastic IP accent · private IP faint/muted · SSH traffic in flight warning · failed connection danger
 * Steps: 0 hook · 1 two addresses · 2 SSH works · 3 stop-start (checkpoint) · 4 new public IP, SSH fails
 *        5 Elastic IP survives · 6 move it to a standby · 7 summary
 * All IP addresses are illustrative.
 */

const LAP: [number, number] = [150, 400];
const A: [number, number] = [520, 400];
const B: [number, number] = [520, 620];
const TAG_X = 790;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const eip = s >= 5 && main;
  const pubIp = c.pick<string>({ 0: '3.8.14.2', 4: '18.20.5.9' });
  const sshIp = s >= 5 ? '52.1.2.3' : '3.8.14.2';

  return (
    <>
      <SceneTitle sub="a key to get in, an address to find the server">Reaching an EC2 instance</SceneTitle>

      <CodeBlock x={60} y={150} w={880} lang="bash" code={`ssh -i my-key.pem ec2-user@${sshIp}`} lineNumbers={false} highlight={s === 4 ? [1] : s === 2 || s >= 5 ? [1] : []} highlightTone={s === 4 ? 'danger' : 'accent'} show={main} />

      <NetNode kind="client" x={LAP[0]} y={LAP[1]} size={100} label="your laptop" sub="holds my-key.pem" tone="info" show={main} />
      <NetNode kind="server" x={A[0]} y={A[1]} size={100} label="instance A" tone={s === 6 ? 'danger' : 'ink'} glow={s === 3} show={main} />
      <Label x={A[0]} y={A[1] - 80} size="xs" tone="muted" show={s === 3} delay={0.2}>
        stop … start
      </Label>
      <NetNode kind="server" x={B[0]} y={B[1]} size={100} label="standby B" tone="ink" show={s === 6} />
      <Label x={A[0]} y={A[1] + 105} size="xs" tone="danger" show={s === 6} delay={0.3}>
        failed
      </Label>

      {/* addresses */}
      <Box key="priv" x={TAG_X} y={A[1] + 40} w={250} h={56} tag="private IP" label="10.0.1.25" mono labelSize="sm" tone="muted" show={s >= 1 && s <= 5} glow={s === 4} glowTone="success" />
      <Box key={`pub-${pubIp}`} x={TAG_X} y={A[1] - 60} w={250} h={56} tag="public IP (auto)" label={pubIp} mono labelSize="sm" tone={s === 4 ? 'danger' : 'muted'} glow={s === 4} glowTone="danger" show={main && s >= 1 && s <= 4} delay={s === 4 ? 0.6 : 0} />
      <Box key="eip" x={TAG_X} y={s === 6 ? B[1] : A[1] - 60} w={250} h={56} tag="Elastic IP" label="52.1.2.3" mono labelSize="sm" tone="accent" fill="soft" glow={s === 5 || s === 6} show={eip} delay={s === 6 ? 0.8 : 0} />
      <Label x={TAG_X} y={A[1] + 110} size="xs" tone="faint" show={s >= 1 && s <= 5} wrap={260}>
        private IP: inside AWS, never changes
      </Label>

      {/* SSH traffic */}
      {s === 2 && <Travel key="ssh1" path={[[LAP[0] + 55, LAP[1]], [A[0] - 55, A[1]]]} label="SSH" size="xs" tone="warning" absorb duration={1.2} delay={0.4} />}
      {s === 2 && <Label x={335} y={370} size="xs" tone="success" delay={1.7}>shell open</Label>}
      {s === 4 && <Travel key="ssh2" path={[[LAP[0] + 55, LAP[1]], [A[0] - 55, A[1]]]} until={0.65} label="SSH to 3.8.14.2" size="xs" tone="danger" duration={1.4} delay={1.2} />}
      {s === 4 && <Label x={335} y={320} size="xs" tone="danger" wrap={300} delay={2.4}>timed out: not our address any more</Label>}
      {s === 5 && <Travel key="ssh3" path={[[LAP[0] + 55, LAP[1]], [A[0] - 55, A[1]]]} label="SSH" size="xs" tone="warning" absorb duration={1.2} delay={0.6} />}
      {s === 6 && <Travel key="ssh4" path={[[LAP[0] + 55, LAP[1]], [330, B[1]], [B[0] - 55, B[1]]]} label="same address" size="xs" tone="warning" absorb duration={1.4} delay={1.8} />}
      <Label x={335} y={320} size="xs" tone="accent" show={s === 5} delay={0.6} wrap={300}>
        reserved in your account: survives stop and start
      </Label>
      <Label x={TAG_X} y={B[1] + 80} size="xs" tone="faint" show={s === 6} delay={2} wrap={260}>
        billed while held: release unused ones
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        SSH needs the private key, the public IP and port 22 open. The auto public IP changes on stop and start; an Elastic IP stays and can move to another instance.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'An address that stays',
  steps: [
    { caption: 'Yesterday this command logged you in to your server. This morning, after the server was stopped overnight, the same command just times out. Why?', duration: 9000 },
    { caption: 'An instance has two addresses. The **private IP** is used inside your AWS network and never changes. The **public IP** is its address on the internet, given automatically at launch.', duration: 12000 },
    { caption: '**SSH** (Secure Shell) opens a command line on the server. It needs the public IP, the **private key** file from the key pair you chose at launch, and a security group rule (the instance\'s firewall) allowing port 22.', duration: 13500 },
    {
      caption: 'The instance is **stopped**, then **started** again.',
      duration: 6500,
      checkpoint: {
        prompt: 'After a stop and start, what is the instance\'s public IP?',
        options: ['The same address as before', 'A new, different address', 'It has no public IP any more'],
        answer: 1,
        explanation: 'The auto-assigned public IP is released on stop, and a different one is given on start. The private IP stays.',
      },
    },
    { caption: 'The auto-assigned public IP was **released on stop**, and start gave a **new** one. The private IP stayed. Your saved command still points at the old address, so it times out. (A reboot would have kept it.)', duration: 13500 },
    { caption: 'An **Elastic IP** is a fixed public address you **reserve** in your account and attach to the instance. It survives stop and start, so the command keeps working.', duration: 11000 },
    { caption: 'It can also **move**. Instance A fails; you attach the Elastic IP to standby B in seconds, and clients keep using the same address. Elastic IPs are billed while you hold them, so release unused ones.', duration: 13000 },
    { caption: 'The interview answer: you SSH in with the private key and the instance\'s public IP, with port 22 open. The auto-assigned public IP changes on stop and start; the private IP doesn\'t. An Elastic IP is a reserved public address that stays and can be moved to another instance.', duration: 14000 },
  ],
  Scene,
});

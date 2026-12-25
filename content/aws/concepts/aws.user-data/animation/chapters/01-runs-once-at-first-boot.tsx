'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user data script accent · instance ink (ready = success) · OS boot muted
 *   things in flight (script, web request) warning · secrets / problems danger
 * Steps: 0 hook · 1 attach script · 2 first boot runs it · 3 ready · 4 reboot (checkpoint)
 *        5 reveal: not rerun · 6 user data vs baked AMI · 7 summary
 * Boot times are illustrative.
 */

const SCRIPT = `#!/bin/bash
dnf install -y nginx
systemctl enable --now nginx
cd /usr/share/nginx/html
echo hello > index.html`;

const CX = 60;
const CY = 160;
const SRV: [number, number] = [790, 290];

const FIRST: Lane = {
  id: 'first',
  label: 'first launch',
  segments: [
    { start: 0, end: 2, tone: 'muted', label: 'OS boots' },
    { start: 2, end: 6, tone: 'accent', label: 'user data runs' },
    { start: 6, end: 10, tone: 'success', label: 'ready' },
  ],
};
const REBOOT: Lane = {
  id: 'reboot',
  label: 'reboot',
  segments: [
    { start: 0, end: 2, tone: 'muted', label: 'OS boots' },
    { start: 2, end: 10, tone: 'success', label: 'ready (script skipped)' },
  ],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const ready = s === 3 || s === 5;
  const lanes: Lane[] = s >= 5 ? [FIRST, REBOOT] : [FIRST];
  const status = c.pick<string>({ 0: 'plain OS, no web server', 1: 'launching…', 2: 'installing nginx…', 3: 'serving "hello"', 4: 'rebooting…', 5: 'serving "hello"' });

  return (
    <>
      <SceneTitle sub="a launch-time script that sets the server up">User data</SceneTitle>

      <CodeBlock x={CX} y={CY} w={540} lang="bash" code={SCRIPT} title="user data" highlight={c.pick({ 0: [], 2: [2, 3, 4, 5], 3: [] })} focus={s === 2} show={main && s >= 1} />

      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={110} label="new EC2 instance" tone={ready ? 'success' : 'ink'} glow={s === 3} show={main} />
      <Label x={SRV[0]} y={SRV[1] + 120} size="sm" tone={ready ? 'success' : 'muted'} show={main} delay={s === 3 ? 0.4 : 0} wrap={380}>
        {status}
      </Label>

      {s === 1 && <Travel key="ud" path={[[CX + 540, CY + 120], [SRV[0] - 60, SRV[1]]]} label="user data" size="xs" tone="warning" absorb duration={1.4} delay={0.5} />}
      {s === 3 && <Travel key="req" path={[[980, 420], [SRV[0] + 50, SRV[1] + 30]]} label="GET /" size="xs" tone="warning" absorb duration={1} delay={0.6} />}

      <Timeline x={60} y={510} w={880} laneH={80} labelW={190} domain={[0, 10]} ticks={[0, 5, 10]} tickFormat={(v) => `${v} min`} lanes={lanes} until={s === 2 ? 6 : undefined} show={main && s >= 2} />
      <Label x={60} y={482} size="xs" tone="faint" anchor="start" show={main && s >= 2}>
        boot timeline (illustrative)
      </Label>
      <Label x={790} y={462} size="sm" tone="accent" wrap={360} show={s === 5} delay={0.8}>
        by default it runs once: on the first boot only
      </Label>

      {/* user data vs baked AMI */}
      <Box x={280} y={350} w={420} h={260} tone="accent" fill="soft" tag="user data at boot" show={s === 6} />
      <Label x={280} y={350} size="sm" wrap={360} show={s === 6} delay={0.3}>
        {'+ flexible, always latest\n\n- every boot spends time installing\n- a failed download = broken server'}
      </Label>
      <Box x={720} y={350} w={420} h={260} tone="success" fill="soft" tag="baked into an AMI" show={s === 6} delay={0.4} />
      <Label x={720} y={350} size="sm" wrap={360} show={s === 6} delay={0.7}>
        {'+ boots fast, identical every time\n\n- rebuild the image to change anything'}
      </Label>
      <Box x={500} y={600} w={760} h={80} tone="danger" fill="soft" label="never put passwords or keys in user data" labelSize="sm" show={s === 6} delay={1.2} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        User data is a launch-time script that runs once, as root, on the first boot. Bake slow setup into an AMI for fast scaling, and keep secrets out of it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A script that runs once at first boot',
  steps: [
    { caption: 'A new EC2 instance starts from a plain image: an operating system and nothing else. How do ten servers launched at 3 a.m. come up ready to serve, with nobody logging in?', duration: 10000 },
    { caption: '**User data**: a script you hand to EC2 when you launch the instance. It travels with the launch request and waits on the instance.', duration: 9500 },
    { caption: 'On the **first boot**, the operating system starts, then a startup program runs the user data as **root**, the administrator account. Here it installs the nginx web server, starts it and writes a page.', duration: 13000 },
    { caption: 'The script finishes and the server is ready: a request for `/` gets `hello`. Nobody logged in. Setting a server up automatically at boot is called **bootstrapping**.', duration: 11000 },
    {
      caption: 'Later you reboot the instance.',
      duration: 6000,
      checkpoint: {
        prompt: 'The instance reboots. Does the user data script run again?',
        options: ['Yes, on every boot', 'No, by default it runs only on the first boot', 'Only if the script failed'],
        answer: 1,
        explanation: 'By default user data runs once, on the very first boot. Reboots and stop-starts skip it.',
      },
    },
    { caption: 'The reboot skips the script: by default user data runs **once**, on the first boot only. Write it to set up a fresh server, not as something to run on every start.', duration: 11000 },
    { caption: 'The trade-off: user data is flexible but every new server spends boot time installing. Baking the setup into an **AMI**, a saved template disk, boots fast but needs a rebuild to change. And never put secrets in user data: anyone on the instance can read it.', duration: 15000 },
    { caption: 'The interview answer: user data is a script passed at launch that runs once, as root, on the first boot, so servers configure themselves. For fast scaling, bake slow setup into an AMI and keep user data small; never put secrets in it.', duration: 13000 },
  ],
  Scene,
});

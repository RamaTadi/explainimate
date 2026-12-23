'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   AWS's side info · your side accent · the dividing line ink
 *   a patch in flight warning · a leak danger
 */

// bottom → top
const LAYERS = ['hardware, buildings', 'virtualization', 'operating system', 'database / runtime software', 'network rules', 'your code', 'access rules (who may use what)', 'your data'];
const BX = 300;
const W = 460;
const rowY = (i: number) => 650 - i * 60;
const lineY = (k: number) => rowY(k) + 30;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const svc = c.pick<'none' | 'EC2' | 'RDS'>({ 0: 'none', 1: 'EC2', 3: 'RDS' });
  const k = svc === 'RDS' ? 4 : 2;
  const split = s >= 1;
  const always = s >= 4;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'the layers under every app' : s >= 4 ? 'what never moves' : svc === 'EC2' ? 'on EC2, a virtual server' : 'on RDS, a managed database'}>
        Shared responsibility
      </SceneTitle>

      {LAYERS.map((ly, i) => {
        const aws = split && i < k;
        const fixed = always && i >= 4;
        return (
          <Box
            key={ly}
            x={BX}
            y={rowY(i)}
            w={W}
            h={50}
            label={ly}
            labelSize="sm"
            tone={!split ? 'muted' : aws ? 'info' : 'accent'}
            fill={split ? 'soft' : 'surface'}
            show
            delay={s === 0 ? 0.15 + i * 0.12 : 0}
            from="up"
            glow={(s === 2 && i === 2) || (s === 3 && (i === 2 || i === 3)) || (fixed && s === 4) || (s === 5 && i >= 6)}
            glowTone={s === 5 ? 'danger' : aws ? 'info' : 'accent'}
          />
        );
      })}

      {/* the line */}
      <Arrow from={[BX - W / 2 - 30, lineY(k)]} to={[BX + W / 2 + 30, lineY(k)]} tone="ink" width="bold" dashed head="none" show={split} />
      <Label x={BX + W / 2 + 70} y={lineY(k) - 40} size="sm" weight={650} tone="accent" anchor="start" show={split}>
        you: security IN the cloud
      </Label>
      <Label x={BX + W / 2 + 70} y={lineY(k) + 40} size="sm" weight={650} tone="info" anchor="start" show={split}>
        AWS: security OF the cloud
      </Label>
      <Label x={BX + W / 2 + 70} y={lineY(k) + 75} size="xs" tone="faint" anchor="start" show={split}>
        {svc === 'RDS' ? 'line moved up for RDS' : 'line for EC2'}
      </Label>

      {/* step 2: who installs the OS patch on EC2 */}
      {s === 2 && <Travel key="p-ec2" path={[[BX + W / 2 + 30, 160], [BX + W / 2 + 30, rowY(2)], [BX + W / 2 + 4, rowY(2)]]} label="OS patch" delay={0.4} duration={1.6} absorb />}
      <Label x={500} y={170} size="sm" tone="accent" show={s === 2} delay={2}>
        you install it, on your schedule
      </Label>

      {/* step 3: RDS */}
      {s === 3 && <Travel key="p-rds" path={[[BX + W / 2 + 30, 720], [BX + W / 2 + 30, rowY(3)], [BX + W / 2 + 4, rowY(3)]]} label="DB patch" tone="info" delay={1.4} duration={1.6} absorb />}
      <Label x={500} y={170} size="sm" tone="info" show={s === 3} delay={2.6}>
        AWS patches it; you pick the maintenance window
      </Label>

      {/* step 4: always yours */}
      <Label x={500} y={170} size="sm" tone="accent" weight={650} show={s === 4} delay={0.4}>
        on every service: data, access, network rules stay yours
      </Label>

      {/* step 5: public bucket */}
      <Label x={500} y={170} size="sm" tone="danger" weight={650} wrap={860} show={s === 5} delay={0.4}>
        a bucket set to public leaks: your setting, your breach
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The moving line',
  steps: [
    { caption: 'Every app sits on a stack of layers, from buildings and hardware at the bottom up to your data at the top. Someone must keep each layer secure.', duration: 8500 },
    { caption: 'The **shared responsibility model** draws a line. Below it AWS secures the cloud itself: **security OF the cloud**. Above it you secure what you put in: **security IN the cloud**. Here is the line for EC2, a virtual server.', duration: 12000 },
    { caption: 'On EC2, AWS stops at **virtualization**. A security update for the operating system comes out: installing it on your server is **your** job.', duration: 9500 },
    {
      caption: 'On **RDS**, AWS\'s managed database, the line moves up. AWS patches the operating system **and** the database software. You only choose the weekly maintenance window.',
      duration: 11000,
      checkpoint: {
        prompt: 'Your database runs on RDS, a managed database service. Is patching the database software your job?',
        options: ['Yes, the same as on EC2', 'No: AWS patches it; you choose when', 'Nobody patches managed databases'],
        answer: 1,
        explanation: 'A managed service moves the line up: AWS handles the operating system and database software patches.',
      },
    },
    { caption: 'Some layers never cross the line: your **data**, your **access rules** and your **network rules** are yours on every service, however managed.', duration: 9500 },
    { caption: 'So if you make an S3 bucket, a folder of files in AWS storage, public by mistake and it leaks, the breach is yours. AWS kept the storage secure; the setting was yours.', duration: 10000 },
    { caption: 'The interview answer: AWS secures the cloud (facilities, hardware, network, virtualization); I secure what I put in it (data, access, network rules, settings). The line moves by service: I patch the OS on EC2, AWS does on RDS.', duration: 12500 },
  ],
  Scene,
});

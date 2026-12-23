'use client';
import { Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   base OS layer faint · your setup layers accent · the AMI (image) info
 *   launched copies success · other Region warning
 */

const SRC: [number, number] = [190, 400];
const AMI: [number, number] = [500, 400];
const COPY_X = 830;
const COPY_Y = [240, 400, 560];
const LAYERS = ['web server', 'your app', 'settings'];

/** A server drawn as a box with its disk layers stacked inside. */
function Server({ x, y, layers, label, tone, delay = 0, show = true }: { x: number; y: number; layers: number; label: string; tone: 'ink' | 'success'; delay?: number; show?: boolean }) {
  return (
    <>
      <Box x={x} y={y} w={220} h={250} tone={tone} fill="none" tag={label} show={show} delay={delay} />
      <Box x={x} y={y + 85} w={180} h={46} label="Linux" labelSize="xs" tone="faint" fill="soft" show={show} delay={delay} />
      {LAYERS.map((l, i) => (
        <Box key={l} x={x} y={y + 30 - i * 54} w={180} h={46} label={l} labelSize="xs" tone="accent" fill="soft" show={show && i < layers} delay={delay + (layers === 3 && tone === 'ink' ? 0.6 + i * 0.6 : 0)} />
      ))}
    </>
  );
}

function SmallServer({ x, y, delay, show }: { x: number; y: number; delay: number; show: boolean }) {
  return (
    <>
      <Box x={x} y={y} w={230} h={120} tone="success" fill="none" show={show} delay={delay} />
      <Box x={x} y={y - 22} w={190} h={40} label="web, app, settings" labelSize="xs" tone="accent" fill="soft" show={show} delay={delay} />
      <Box x={x} y={y + 28} w={190} h={36} label="Linux" labelSize="xs" tone="faint" fill="soft" show={show} delay={delay} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;

  return (
    <>
      <SceneTitle sub="configure once, launch identical copies">AMIs: machine images</SceneTitle>

      {/* the hand-configured server */}
      <Server x={SRC[0]} y={SRC[1]} layers={s === 0 ? 0 : 3} label="instance A (set up by hand)" tone="ink" show={main} />
      <Label x={SRC[0]} y={580} size="sm" tone="muted" show={s === 1} delay={2.4}>
        an hour of setup
      </Label>
      <Label x={SRC[0]} y={580} size="sm" tone="muted" show={s === 0} delay={0.6}>
        launched from plain Linux
      </Label>

      {/* step 2: create image */}
      {s === 2 && <Travel key="snap" path={[[SRC[0] + 110, SRC[1]], [AMI[0] - 110, AMI[1]]]} label="snapshot disk" size="xs" tone="info" absorb delay={0.4} duration={1.4} />}
      <Box x={AMI[0]} y={AMI[1]} w={220} h={140} label="web-v1" sub="disk + settings" tag="AMI" labelSize="md" mono tone="info" fill="soft" glow={s === 2} glowTone="info" show={main && s >= 2} delay={s === 2 ? 1.8 : 0} />
      <Label x={AMI[0]} y={510} size="sm" tone="info" wrap={240} show={s === 2} delay={2.4}>
        a golden image
      </Label>

      {/* step 3: launch three copies */}
      {s === 3 && COPY_Y.map((y, i) => <Travel key={`l-${i}`} path={[[AMI[0] + 110, AMI[1]], [COPY_X - 115, y]]} label="launch" size="xs" tone="success" absorb delay={0.4 + i * 0.3} duration={1.2} />)}
      {COPY_Y.map((y, i) => (
        <SmallServer key={i} x={COPY_X} y={y} show={main && s >= 3} delay={s === 3 ? 1.6 + i * 0.3 : 0} />
      ))}
      <Label x={AMI[0]} y={640} size="sm" tone="success" weight={650} wrap={420} show={s === 3} delay={2.8}>
        3 identical servers, ready at boot, no setup
      </Label>

      {/* step 4: another Region */}
      <Box x={AMI[0]} y={640} w={300} h={70} label="web-v1 copy" sub="eu Region" labelSize="sm" mono tone="warning" fill="soft" show={s === 4} delay={1.4} />
      {s === 4 && <Travel key="copy" path={[[AMI[0], AMI[1] + 70], [AMI[0], 605]]} label="copy" size="xs" tone="warning" absorb delay={0.4} duration={1} />}
      <Label x={AMI[0]} y={215} size="sm" tone="muted" wrap={300} show={s === 4} delay={0.3}>
        an AMI lives in one Region
      </Label>

      {/* step 5: bake vs bootstrap */}
      <Table
        x={60}
        y={200}
        columns={['', 'bake into AMI', 'bootstrap at boot']}
        colW={[250, 310, 330]}
        rowH={68}
        rows={[
          ['boot speed', 'fast', 'slower'],
          ['consistency', 'identical', 'can drift or fail'],
          ['a change needs', 'a new image', 'an edited script'],
        ]}
        highlightCols={{ 1: 'info', 2: 'warning' }}
        show={s === 5}
      />
      <Label x={500} y={550} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        Common mix: bake the slow, stable parts; configure the rest at boot.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Image once, launch many',
  steps: [
    {
      caption: 'Every EC2 instance boots from an **AMI** (Amazon Machine Image): a template holding a saved disk and a few launch settings. Instance A started from a plain Linux AMI, so its disk has only the operating system.',
      duration: 11500,
    },
    {
      caption: 'You set it up by hand: a web server, your app, its settings. It works, but it took an hour. Now you need three more servers exactly like it.',
      duration: 9500,
    },
    {
      caption: '**Create an image** from instance A. AWS takes a **snapshot** (a point-in-time copy) of its disk and registers a new AMI, `web-v1`. Teams call this a **golden image**.',
      duration: 11000,
    },
    {
      caption: 'Launch three instances from `web-v1`. Each one boots with the app, web server and settings already on its disk: identical copies, with no setup to repeat or get wrong.',
      duration: 11000,
      checkpoint: {
        prompt: 'You launch 3 instances from web-v1, the image made from the configured server. What is on their disks at boot?',
        options: ['Plain Linux; the setup must be redone', 'Everything instance A had: OS, web server, app, settings', 'Only the app, not the OS'],
        answer: 1,
        explanation: 'An AMI holds a full copy of the disk, so every instance launched from it starts as a copy of the original.',
      },
    },
    {
      caption: 'One catch: an AMI belongs to **one Region**. To launch the same server in another Region, first **copy** the image there.',
      duration: 9000,
    },
    {
      caption: 'Baking everything into the image gives fast, identical boots, but each change means a new image. Installing at boot with a startup script is flexible but slower and can fail. Many teams mix the two.',
      duration: 12000,
    },
    {
      caption: 'The interview answer: an AMI is the disk template an instance boots from. Configure one server, create an image, launch identical copies. AMIs are regional, and Auto Scaling launches new servers from them.',
      duration: 11000,
    },
  ],
  Scene,
});

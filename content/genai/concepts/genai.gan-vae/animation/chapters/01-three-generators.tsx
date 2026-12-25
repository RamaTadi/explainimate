'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   GAN warning · VAE info · diffusion accent · strengths success · weaknesses danger
 *   images in flight take their family's tone
 */

const LANE_Y = 150;
const LANE_H = 400;
const GAN_X = 180;
const VAE_X = 500;
const DIF_X = 820;

const ROWS = [
  ['GAN', 'fast', 'sharp', 'low', 'fragile'],
  ['VAE', 'fast', 'blurry', 'good', 'stable'],
  ['diffusion', 'slow', 'best', 'high', 'stable'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const lanes = s <= 5;
  const gan = s === 1 || s === 2;
  const vae = s === 3 || s === 4;
  const dif = s === 5;
  const dimLane = (on: boolean) => s >= 1 && !on;

  return (
    <>
      <SceneTitle sub="same goal, new images; three very different machines">GANs, VAEs and diffusion</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={lanes}>
          <Swimlane x={30} y={LANE_Y} w={300} h={LANE_H} title="GAN" tone="warning" active={gan} dim={dimLane(gan)} />
          <Swimlane x={350} y={LANE_Y} w={300} h={LANE_H} title="VAE" tone="info" active={vae} dim={dimLane(vae)} />
          <Swimlane x={670} y={LANE_Y} w={300} h={LANE_H} title="diffusion" tone="accent" active={dif} dim={dimLane(dif)} />

          {/* GAN: generator vs discriminator */}
          <Dim when={dimLane(gan)} to={0.3}>
            <Box x={GAN_X} y={240} w={220} h={60} label="generator" sub="noise → image" labelSize="sm" tone="warning" fill="soft" />
            <Box x={GAN_X - 70} y={340} w={120} h={50} label="fake" labelSize="sm" tone="warning" fill="surface" />
            <Box x={GAN_X + 70} y={340} w={120} h={50} label="real" labelSize="sm" tone="ink" fill="surface" />
            <Arrow from={[GAN_X - 50, 272]} to={[GAN_X - 70, 313]} tone="faint" />
            <Box x={GAN_X} y={450} w={220} h={60} label="discriminator" sub="real or fake?" labelSize="sm" tone="warning" fill="soft" />
            <Arrow from={[GAN_X - 70, 367]} to={[GAN_X - 40, 418]} tone="faint" />
            <Arrow from={[GAN_X + 70, 367]} to={[GAN_X + 40, 418]} tone="faint" />
            <Label x={GAN_X} y={525} size="xs" tone="muted">trained against each other</Label>
          </Dim>
          {s === 1 && <Travel key="g1" path={[[GAN_X - 70, 340], [GAN_X - 30, 450]]} tone="warning" label="?" w={36} duration={0.9} delay={0.5} absorb />}

          {/* VAE: encoder, small code, decoder */}
          <Dim when={dimLane(vae)} to={0.3}>
            <Box x={VAE_X} y={225} w={160} h={46} label="image" labelSize="sm" tone="ink" fill="surface" />
            <Box x={VAE_X} y={295} w={200} h={46} label="encoder" labelSize="sm" tone="info" fill="soft" />
            <Box x={VAE_X} y={365} w={110} h={46} label="code" labelSize="sm" mono tone="info" fill="solid" glow={s === 3} glowTone="info" />
            <Box x={VAE_X} y={435} w={200} h={46} label="decoder" labelSize="sm" tone="info" fill="soft" />
            <Box x={VAE_X} y={505} w={160} h={46} label="rebuilt" labelSize="sm" tone="ink" fill="surface" />
            {[248, 318, 388, 458].map((y) => (
              <Arrow key={y} from={[VAE_X, y]} to={[VAE_X, y + 24]} tone="faint" />
            ))}
          </Dim>
          {s === 3 && <Travel key="v1" path={[[VAE_X + 170, 365], [VAE_X + 60, 365]]} tone="info" label="random code" w={130} duration={1} delay={1.4} absorb />}

          {/* diffusion: denoise many times */}
          <Dim when={dimLane(dif)} to={0.3}>
            <Box x={DIF_X} y={240} w={180} h={56} label="noise" labelSize="sm" tone="ink" fill="surface" dashed />
            <Arrow from={[DIF_X, 270]} to={[DIF_X, 318]} tone="faint" />
            <Box x={DIF_X} y={360} w={220} h={70} label="denoise" sub="× tens of steps" labelSize="sm" tone="accent" fill="soft" glow={dif} />
            <Arrow from={[DIF_X + 112, 380]} to={[DIF_X + 112, 340]} bend={1.2} tone="accent" show={dif} delay={0.5} />
            <Arrow from={[DIF_X, 397]} to={[DIF_X, 445]} tone="faint" />
            <Box x={DIF_X} y={480} w={180} h={56} label="image" labelSize="sm" tone="ink" fill="surface" />
          </Dim>
        </Place>

        {/* per-step notes under the lanes */}
        <Place show={s === 1}>
          <Label x={500} y={610} size="sm" wrap={900}>the generator learns to fool the discriminator; the discriminator learns to catch it</Label>
        </Place>
        <Place show={s === 2}>
          <Label x={260} y={600} size="sm" tone="success">sharp images, one fast pass</Label>
          <Label x={260} y={650} size="sm" tone="danger" delay={0.5}>fragile training that can fall apart</Label>
          {['cat', 'cat', 'cat'].map((t, i) => (
            <Box key={i} x={660 + i * 100} y={625} w={86} h={56} label={t} labelSize="sm" tone="danger" fill="soft" delay={1 + i * 0.2} />
          ))}
          <Label x={760} y={700} size="sm" tone="danger" delay={1.6}>mode collapse: little variety</Label>
        </Place>
        <Place show={s === 3}>
          <Label x={500} y={610} size="sm" wrap={900}>squeeze to a small code and rebuild; to generate, decode a random code</Label>
        </Place>
        <Place show={s === 4}>
          <Label x={300} y={610} size="sm" tone="success">stable training, one fast pass</Label>
          <Label x={300} y={660} size="sm" tone="success" delay={0.4}>a smooth space of codes</Label>
          <Label x={740} y={630} size="sm" tone="danger" wrap={380} delay={0.9}>blurry: the decoder averages the many images a code could mean</Label>
        </Place>
        <Place show={s === 5}>
          <Label x={300} y={610} size="sm" tone="success" wrap={480}>best quality and variety, stable training, easy text control</Label>
          <Label x={760} y={630} size="sm" tone="danger" wrap={380} delay={0.6}>slow: tens of network passes per image</Label>
        </Place>

        {/* step 6: side by side */}
        <Table columns={['', 'speed', 'quality', 'variety', 'training']} rows={ROWS} x={60} y={230} colW={[200, 160, 170, 160, 170]} rowH={70} highlightRows={{ 2: 'accent' }} show={s === 6} stagger={0.15} />
        <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 6} delay={1}>diffusion loses only on speed</Label>

        {/* step 7: latent diffusion combines them */}
        <Place show={s === 7}>
          <Label x={500} y={220} size="sm" weight={650}>Latent diffusion: the families combined</Label>
          <Box x={140} y={360} w={170} h={70} label="VAE encoder" labelSize="sm" tone="info" fill="soft" />
          <Arrow from={[227, 360]} to={[298, 360]} tone="faint" delay={0.3} />
          <Box x={500} y={360} w={380} h={100} label="diffusion" sub="on the small compressed code" labelSize="sm" tone="accent" fill="soft" glow delay={0.4} />
          <Arrow from={[692, 360]} to={[763, 360]} tone="faint" delay={0.7} />
          <Box x={860} y={360} w={180} h={70} label="VAE decoder" labelSize="sm" tone="info" fill="soft" delay={0.8} />
          <Label x={500} y={490} size="sm" tone="success" delay={1.2}>far fewer numbers per step, so far faster</Label>
          <Label x={500} y={570} size="sm" tone="warning" wrap={820} delay={1.8}>GANs remain where one-pass speed matters, e.g. real-time upscaling</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={270} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>Three generators, three trade-offs</Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="warning">GAN: sharp, fast; unstable, low variety</Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="info">VAE: stable, fast; blurry</Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="accent">diffusion: best quality and control; slow</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to make an image',
  steps: [
    { caption: 'Three families of neural networks can generate new images: **GANs**, **VAEs** and **diffusion models**. Same goal, very different machines, and each trades speed, quality and variety differently.', duration: 10500 },
    { caption: 'A **GAN** (generative adversarial network): a **generator** turns random noise into an image; a **discriminator** judges real or fake. They train against each other until the fakes pass.', duration: 11000 },
    { caption: 'GAN trade-off: sharp images in one fast pass. But training is a fragile balancing act, and the generator can fall into **mode collapse**: a few outputs that fool the judge, made again and again.', duration: 12000 },
    { caption: 'A **VAE** (variational autoencoder): an **encoder** squeezes an image into a small code, a **decoder** rebuilds it. Codes live in a smooth space, so to generate you decode a random code.', duration: 11500 },
    { caption: 'VAE trade-off: stable training and one fast pass. But images come out **blurry**: the decoder learns to average over the many images a code could mean.', duration: 10500 },
    {
      caption: '**Diffusion**: start from noise and remove predicted noise, step after step. Best quality and variety, stable training, easy to steer with text, but **slow**: tens of passes per image.',
      checkpoint: {
        prompt: 'Of GAN, VAE and diffusion, which one needs many network passes to make a single image?',
        options: ['GAN', 'VAE', 'Diffusion'],
        answer: 2,
        explanation: 'GANs and VAEs generate in one pass. Diffusion removes noise over tens of steps, one network pass each.',
      },
      duration: 12000,
    },
    { caption: 'Side by side, diffusion wins on quality, variety and reliable training, and loses only on speed.', duration: 9000 },
    { caption: 'And the speed gap was largely closed by combining families. **Latent diffusion**: a VAE compresses the image, diffusion runs on the small code, and the VAE decoder turns it back into pixels.', duration: 12000 },
    { caption: 'Interview answer: GANs generate in one pass by fooling a discriminator, sharp and fast but unstable with low variety. VAEs encode and decode, stable but blurry. Diffusion removes noise step by step, best quality and control but slow, so it usually runs in a VAE’s compressed space.', duration: 13000 },
  ],
  Scene,
});

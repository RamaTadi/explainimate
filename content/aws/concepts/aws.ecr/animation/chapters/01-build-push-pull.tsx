'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   build machine info · ECR registry accent · servers running containers ink
 *   image in flight warning · version drift danger · the fix success
 * Digests are shortened and illustrative.
 */

const CI: [number, number] = [140, 300];
const ECR: [number, number] = [480, 300];
const SRV_X = 850;
const SRV_Y = [200, 330, 460];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const pushed = s >= 2;
  const moved = s >= 4;
  // which image each server runs
  const runs = (i: number) => (s >= 4 && i === 2 ? 'latest → 9f2c…' : 'latest → 3a7e…');

  const rows: string[][] = [['1.4', 'sha256:3a7e…']];
  if (pushed) rows[0] = ['1.4, latest', 'sha256:3a7e…'];
  if (moved) {
    rows[0] = ['1.4', 'sha256:3a7e…'];
    rows.push([s >= 5 ? '1.5' : '1.5, latest', 'sha256:9f2c…']);
  }

  return (
    <>
      <SceneTitle sub="a private store for container images">ECR: build, push, pull</SceneTitle>

      {/* build machine */}
      <NetNode kind="client" x={CI[0]} y={CI[1]} size={100} label="build pipeline" sub="docker build" tone="info" show={diagram} />
      <Box x={CI[0]} y={CI[1] + 150} w={190} h={56} label={moved ? 'orders:1.5' : 'orders:1.4'} mono labelSize="sm" tone="warning" glow={s === 0 || s === 4} show={diagram} />
      <Label x={CI[0]} y={CI[1] - 90} size="xs" tone="muted" show={s === 0} delay={0.6}>ten servers need this image</Label>

      {/* the registry */}
      <Box x={ECR[0]} y={ECR[1]} w={260} h={160} tone="accent" fill="soft" glow={s === 1} show={s >= 1 && diagram} />
      <Label x={ECR[0]} y={ECR[1] - 50} size="sm" tone="accent" weight={650} show={s >= 1 && diagram}>Amazon ECR</Label>
      <Box x={ECR[0]} y={ECR[1] + 15} w={200} h={60} label="repository" sub="orders" tone="accent" show={s >= 1 && diagram} />
      <Label x={ECR[0]} y={ECR[1] + 110} size="xs" tone="muted" show={s === 1} delay={0.5}>login and access through IAM</Label>
      <Arrow from={[CI[0] + 55, CI[1]]} to={[ECR[0] - 135, ECR[1]]} tone="muted" label="push" show={s >= 2 && diagram} />

      {/* step 2: push */}
      <Travel key={`push${s}`} path={[[CI[0] + 55, CI[1] - 20], [ECR[0] - 135, ECR[1] - 20]]} label={moved ? '1.5' : '1.4'} size="xs" tone="warning" absorb show={s === 2 || s === 4} delay={0.3} duration={1.4} />
      <Table x={260} y={480} colW={[200, 240]} columns={['tags', 'digest']} rows={rows} rowKeys={rows.map((r) => r[1]!)} highlightRows={s === 4 ? { 1: 'danger' } : {}} label="orders repository" show={pushed && diagram} delay={s === 2 ? 1.6 : 0} stagger={0.2} />

      {/* step 3: pull by servers */}
      {SRV_Y.map((y, i) => (
        <NetNode key={`srv${i}`} kind="server" x={SRV_X} y={y} size={80} tone={s === 4 && i === 2 ? 'danger' : 'ink'} show={s >= 3 && diagram} delay={i * 0.15} />
      ))}
      {SRV_Y.map((y, i) => (
        <Arrow key={`pa${i}`} from={[ECR[0] + 135, ECR[1]]} to={[SRV_X - 50, y]} tone="muted" show={s >= 3 && diagram} />
      ))}
      {SRV_Y.map((y, i) => (
        <Travel key={`pull${i}-${s}`} path={[[ECR[0] + 135, ECR[1]], [SRV_X - 50, y]]} label="pull" size="xs" tone="warning" absorb show={s === 3 || (s === 4 && i === 2)} delay={s === 4 ? 2 : 0.3 + i * 0.3} duration={1.2} />
      ))}
      {SRV_Y.map((y, i) => (
        <Label key={`run${i}`} x={SRV_X + 50} y={y + 58} size="xs" mono tone={moved && i === 2 ? 'danger' : 'muted'} anchor="end" show={s >= 3 && s <= 4} delay={s === 4 && i === 2 ? 3 : 0}>
          {runs(i)}
        </Label>
      ))}
      <Label x={SRV_X} y={110} size="xs" tone="muted" show={s === 3} delay={0.4}>task role allows ecr pull</Label>

      {/* step 5: the fix */}
      <Label x={500} y={690} size="sm" tone="success" wrap={860} show={s === 5}>unique tag per build + tag immutability, or deploy by digest</Label>
      {SRV_Y.map((y, i) => (
        <Label key={`fix${i}`} x={SRV_X + 50} y={y + 58} size="xs" mono tone="success" anchor="end" show={s === 5} delay={0.3}>
          orders:1.5
        </Label>
      ))}

      {/* step 6: extras */}
      <Box x={330} y={330} w={340} h={110} label="scan on push" sub="flags known software flaws" tone="accent" show={s === 6} />
      <Box x={690} y={330} w={340} h={110} label="lifecycle policy" sub="e.g. keep the last 30 images" tone="accent" show={s === 6} delay={0.4} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Build an image, push it to an ECR repository, let ECS, EKS or Lambda pull it; IAM controls both. Pin unique tags or digests.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Build, push, pull',
  steps: [
    { caption: 'The build pipeline has produced an image, `orders:1.4`. Ten servers now need exactly this image. They need a **container registry**: a server that stores images by name and version.', duration: 11000 },
    { caption: '**Amazon ECR** (Elastic Container Registry) is AWS\'s private registry. You create one **repository** per app, here `orders`. There is no separate password: logging in and permissions use **IAM**.', duration: 11500 },
    { caption: '**Push**: the pipeline uploads the image. ECR records its **tags**, labels you choose like `1.4` and `latest`, and its **digest**, a fingerprint of the exact contents.', duration: 11000 },
    { caption: '**Pull**: when ECS, EKS or Lambda start a container, each server downloads the image from ECR, using an IAM role that allows pulling. All three run the `latest` image, digest `3a7e…`.', duration: 12000 },
    {
      caption: 'Someone pushes `1.5` and also tags it `latest`, so the tag **moves**. Server 3 restarts, pulls `latest` again and now runs different code. Nobody deployed anything, yet two versions are live.',
      duration: 13500,
      checkpoint: {
        prompt: 'Servers run `orders:latest`. A new image is pushed as `latest`, then server 3 restarts and pulls `latest`. Does it run the same code as servers 1 and 2?',
        options: ['Yes, a tag always means the same image', 'No, the tag now points at the new image'],
        answer: 1,
        explanation: 'A tag is just a movable pointer. Only the digest is tied to exact contents.',
      },
    },
    { caption: 'The fix: give every build a **unique tag**, such as a version or commit ID, and turn on **tag immutability** so a tag can never be reused. Or deploy by **digest**. Then every server runs exactly what you chose.', duration: 12500 },
    { caption: 'Two extras worth naming: ECR can **scan** images for known security flaws when they are pushed, and **lifecycle policies** delete old images so the repository does not grow forever.', duration: 10500 },
    { caption: 'The interview answer: images live in ECR, AWS\'s private registry. Build, push to a repository, and ECS, EKS or Lambda pull it, with IAM controlling both. Use unique immutable tags or digests, never a moving `latest`.', duration: 12500 },
  ],
  Scene,
});

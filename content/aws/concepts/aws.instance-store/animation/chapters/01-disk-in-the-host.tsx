'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   host computers ink / muted · instance ink · instance store info · EBS volume accent
 *   data in flight warning · lost data danger · good uses success
 * Steps: 0 two disks · 1 why it is fast · 2 reboot keeps it · 3 stop-start (checkpoint)
 *        4 new host, empty disk · 5 other ways to lose it · 6 what it is for · 7 summary
 */

const H1 = 250;
const H2 = 750;
const INST_Y = 260;
const STORE_Y = 440;
const EBS: [number, number] = [500, 650];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const moved = s >= 4 && main;
  const hx = moved ? H2 : H1;

  return (
    <>
      <SceneTitle sub="fast, free with the instance, and temporary">Instance store</SceneTitle>

      <Swimlane x={40} y={150} w={420} h={390} title="host computer 1" tone="ink" dim={moved} show={main} />
      <Swimlane x={540} y={150} w={420} h={390} title="host computer 2" tone="ink" show={moved} />

      <NetNode key="inst" kind="server" x={hx} y={INST_Y} size={90} label="your instance" tone="ink" glow={s === 2} show={main} />
      {/* instance store on host 1 */}
      <Box x={H1} y={STORE_Y} w={250} h={90} tag="instance store" label={moved ? 'wiped' : 'cache.db'} mono labelSize="sm" tone={moved ? 'danger' : 'info'} fill="soft" dashed={moved} show={main} delay={s === 4 ? 0.8 : 0} />
      <Box x={H2} y={STORE_Y} w={250} h={90} tag="instance store" label="empty" mono labelSize="sm" tone="info" fill="soft" glow={s === 4} glowTone="danger" show={moved} delay={1} />

      {/* EBS over the network */}
      <Box x={EBS[0]} y={EBS[1]} w={260} h={80} tag="EBS volume (over the network)" label="orders.db" mono labelSize="sm" tone="accent" fill="soft" glow={s === 4} show={main} />
      <Arrow key={`net-${hx}`} from={[hx + (moved ? -60 : 60), INST_Y]} to={[EBS[0] + (moved ? 40 : -40), EBS[1] - 45]} tone="accent" dashed head="both" show={main} delay={s === 4 ? 1.2 : 0} />

      {s === 0 && <Travel key="w1" path={[[H1 - 30, INST_Y + 50], [H1 - 30, STORE_Y - 45]]} label="write" size="xs" tone="warning" absorb duration={0.5} delay={0.5} />}
      {s === 0 && <Travel key="w2" path={[[H1 + 60, INST_Y], [EBS[0] - 40, EBS[1] - 45]]} label="write" size="xs" tone="warning" absorb duration={1.6} delay={0.5} />}

      <Meter x={560} y={250} w={360} value={0.12} tone="info" label="delay: instance store" valueLabel="tiny" show={s === 1} />
      <Meter x={560} y={330} w={360} value={0.45} tone="accent" label="delay: EBS" valueLabel="network hop" show={s === 1} delay={0.3} />
      <Label x={740} y={420} size="sm" wrap={380} show={s === 1} delay={0.8}>
        no network hop · included in the instance price · size fixed by the instance type
      </Label>

      <Label x={740} y={320} size="sm" tone="success" wrap={380} show={s === 2} delay={0.6}>
        reboot: same host, both disks keep their data
      </Label>
      <Label x={740} y={INST_Y} size="sm" tone="muted" show={s === 3}>
        stop … start
      </Label>
      <Label x={H1} y={STORE_Y + 75} size="xs" tone="danger" wrap={360} show={s === 4} delay={1}>
        old disk wiped for the next customer
      </Label>
      <Label x={820} y={EBS[1]} size="xs" tone="success" wrap={300} show={s === 4} delay={1.6}>
        EBS reattached: orders.db is still there
      </Label>
      <Box x={500} y={400} w={800} h={170} tone="danger" fill="soft" label="also lost on: hibernate · terminate · host or disk failure" sub="and it can never be detached or moved to another instance" labelSize="sm" show={s === 5} />

      {/* uses */}
      <Box x={280} y={400} w={420} h={300} tone="success" fill="soft" tag="good for: data you can lose" show={s === 6} />
      <Label x={280} y={400} size="sm" wrap={360} show={s === 6} delay={0.2}>
        {'caches and temp files\nscratch space for big jobs\ndata copied on other machines'}
      </Label>
      <Box x={720} y={400} w={420} h={300} tone="danger" fill="soft" tag="never: the only copy" show={s === 6} delay={0.4} />
      <Label x={720} y={400} size="sm" wrap={360} show={s === 6} delay={0.6}>
        {"a single database's files\nuser uploads\nlogs you must keep\n→ EBS or S3"}
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Instance store is a disk inside the host: very fast and included in the price, but data is lost on stop, hibernate, terminate or host failure. Caches and scratch only.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A disk that belongs to the host',
  steps: [
    { caption: 'This instance has two disks. The **instance store** is physically inside the host computer. The **EBS volume** lives on storage servers across the network. The app writes a cache file to one and its orders database to the other.', duration: 13000 },
    { caption: 'The instance store has **no network hop**, so it has tiny delay and handles a huge number of reads and writes per second. It comes with the instance price, but only some instance types have one, and its size is fixed.', duration: 13000 },
    { caption: 'A **reboot** keeps the instance on the same host, so both disks keep their data.', duration: 7500 },
    {
      caption: 'Now the instance is **stopped**, then **started** again.',
      duration: 6500,
      checkpoint: {
        prompt: 'After stop and start, what is on the instance store?',
        options: ['cache.db, unchanged', 'Nothing: it is empty', 'A copy restored from EBS'],
        answer: 1,
        explanation: 'The instance usually starts on a different host, whose instance store is empty. The old disk is wiped.',
      },
    },
    { caption: 'The instance starts on **host computer 2**. Its instance store is **empty**, and the old one is wiped for the next customer. The EBS volume simply reattaches over the network, data intact.', duration: 12500 },
    { caption: 'Instance-store data is also lost on **hibernate**, **terminate**, or if the host or its disk fails. And the disk can never be detached or moved. That is what **ephemeral** means.', duration: 11500 },
    { caption: 'So use it for data you can lose or rebuild: caches, temporary files, scratch space, and data already copied on other machines. Never keep the only copy of anything there; that belongs on EBS or S3.', duration: 12500 },
    { caption: 'The interview answer: instance store is a disk inside the host, very fast and included in the price, but ephemeral. Data survives a reboot and is lost on stop, hibernate, termination or host failure. Use it for caches, scratch and replicated data; keep anything you need on EBS or S3.', duration: 15000 },
  ],
  Scene,
});

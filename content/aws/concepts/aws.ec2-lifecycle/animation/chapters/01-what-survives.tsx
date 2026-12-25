'use client';
import { Arrow, Box, Label, Meter, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   current state accent · other states muted · kept data success · lost data danger
 *   things in flight (state change, memory copy) warning · billing info
 * Steps: 0 hook · 1 running · 2 stop (checkpoint) · 3 reveal · 4 start · 5 hibernate · 6 terminate · 7 summary
 * IP addresses are illustrative.
 */

const SY = 220;
const STATES = [
  { id: 'running', x: 200 },
  { id: 'stopped', x: 500 },
  { id: 'terminated', x: 800 },
] as const;
const PART_Y = 500;
const PARTS = [
  { id: 'ram', x: 175, title: 'memory (RAM)' },
  { id: 'ebs', x: 395, title: 'EBS root volume' },
  { id: 'store', x: 615, title: 'instance store' },
  { id: 'ip', x: 835, title: 'public IP' },
] as const;
type PartId = (typeof PARTS)[number]['id'];
type Status = 'live' | 'kept' | 'lost' | 'saved';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const current = c.pick<string>({ 0: 'running', 3: 'stopped', 4: 'running', 5: 'stopped', 6: 'terminated' });

  const statusOf = (p: PartId): Status => {
    if (s <= 2) return 'live';
    if (s === 3) return p === 'ebs' ? 'kept' : 'lost';
    if (s === 4) return 'live';
    if (s === 5) return p === 'ram' ? 'saved' : p === 'ebs' ? 'kept' : 'lost';
    return 'lost';
  };
  const toneOf = (st: Status): Tone => (st === 'kept' || st === 'saved' ? 'success' : st === 'lost' ? 'danger' : 'ink');
  const content = (p: PartId): string => {
    const st = statusOf(p);
    if (p === 'ram') return st === 'live' ? (s === 4 ? 'boots fresh' : 'programs') : st === 'saved' ? 'copied to EBS' : 'erased';
    if (p === 'ebs') return s === 6 ? 'deleted' : s === 5 ? 'files + RAM' : 'OS + files';
    if (p === 'store') return st === 'live' ? (s === 4 ? 'empty' : 'temp files') : 'wiped';
    return st === 'live' ? (s === 4 ? '18.20.5.9' : '3.8.14.2') : 'released';
  };

  return (
    <>
      <SceneTitle sub="what you keep, what you lose, what you pay for">EC2 instance states</SceneTitle>

      {STATES.map((st) => (
        <Box key={st.id} x={st.x} y={SY} w={210} h={70} label={st.id} mono tone={current === st.id ? 'accent' : 'muted'} fill={current === st.id ? 'soft' : 'surface'} glow={current === st.id && s >= 1} show={diagram} />
      ))}
      <Arrow from={[305, SY - 14]} to={[395, SY - 14]} label="stop" labelSize="xs" tone="muted" show={diagram} />
      <Arrow from={[395, SY + 18]} to={[305, SY + 18]} label="start" labelSize="xs" labelOffset={22} tone="muted" show={diagram} />
      <Arrow from={[605, SY]} to={[695, SY]} label="terminate" labelSize="xs" labelOffset={30} tone="muted" show={diagram} />
      <Label x={500} y={SY + 66} size="xs" tone="faint" show={diagram}>
        hibernate = stop that saves memory first · reboot = stays running
      </Label>

      {s === 2 && <Travel key="t-stop" path={[[305, SY - 14], [395, SY - 14]]} tone="warning" size="xs" absorb duration={1} />}
      {s === 4 && <Travel key="t-start" path={[[395, SY + 18], [305, SY + 18]]} tone="warning" size="xs" absorb duration={1} />}
      {s === 6 && <Travel key="t-term" path={[[605, SY], [695, SY]]} tone="warning" size="xs" absorb duration={1} />}

      <Swimlane x={60} y={330} w={880} h={300} title="the instance and what it holds" tone="ink" show={diagram} />
      {PARTS.map((p, i) => {
        const st = statusOf(p.id);
        const tone = toneOf(st);
        return (
          <Box
            key={p.id}
            x={p.x}
            y={PART_Y}
            w={196}
            h={110}
            tag={p.title}
            label={content(p.id)}
            mono={p.id === 'ip'}
            labelSize="sm"
            tone={tone}
            fill={st === 'live' ? 'surface' : 'soft'}
            dashed={st === 'lost'}
            glow={(s === 3 || s === 5) && p.id === 'ebs'}
            glowTone="success"
            show={diagram && s >= 1}
            delay={s === 1 ? i * 0.25 : s === 3 || s === 6 ? 1.1 : 0}
          />
        );
      })}
      <Label x={PARTS[0].x} y={590} size="xs" tone="faint" show={diagram && s >= 1} wrap={190}>
        on the host
      </Label>
      <Label x={PARTS[1].x} y={590} size="xs" tone="faint" show={diagram && s >= 1} wrap={190}>
        network disk
      </Label>
      <Label x={PARTS[2].x} y={590} size="xs" tone="faint" show={diagram && s >= 1} wrap={190}>
        on the host
      </Label>
      <Label x={PARTS[3].x} y={590} size="xs" tone="faint" show={diagram && s >= 1} wrap={190}>
        given at launch
      </Label>
      {s === 5 && <Travel key="hib" path={[[175, 440], [285, 400], [395, 440]]} label="RAM copy" size="xs" tone="warning" absorb duration={1.6} delay={0.4} />}

      <Meter x={100} y={672} w={360} value={current === 'running' ? 1 : 0} tone="info" label="compute charge" duration={0.8} delay={s === 3 ? 1.2 : 0} show={diagram && s >= 1} />
      <Meter x={540} y={672} w={360} value={s === 6 ? 0 : 1} tone="info" label="EBS storage charge" duration={0.8} delay={s === 6 ? 1.2 : 0} show={diagram && s >= 1} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Stop keeps EBS but loses memory, instance store and the public IP. Hibernate also saves memory to EBS. Terminate deletes the instance and its root volume by default.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What survives each state',
  steps: [
    { caption: 'An EC2 instance is always in a **state**: running, stopped or terminated. You stop a server overnight and start it in the morning. What is still there?', duration: 9000 },
    { caption: 'While **running**, the instance holds four things: programs in **memory**, an **EBS root volume** (a network disk with the OS and files), an **instance store** (a disk inside the host computer) and a **public IP**. You pay for compute and storage.', duration: 14000 },
    {
      caption: 'You press **stop**. The instance shuts down but is kept, so it can be started again.',
      duration: 8000,
      checkpoint: {
        prompt: 'After a stop, which of the four survives?',
        options: ['Memory contents', 'The EBS root volume', 'Instance-store data', 'The public IP'],
        answer: 1,
        explanation: 'Only the EBS volume, a network disk that lives apart from the host, keeps its data. Memory, instance store and the auto-assigned public IP are gone.',
      },
    },
    { caption: 'Only the **EBS volume** survives, because it lives on the network, not in the machine. Memory is erased, the instance store is wiped and the public IP is released. Compute billing stops, but EBS storage is still billed.', duration: 14000 },
    { caption: 'Now **start**. AWS usually places the instance on a **different host computer**. That is why host-bound things are gone: programs boot fresh, the instance store is empty and a new public IP is assigned.', duration: 13000 },
    { caption: '**Hibernate** is a stop with one extra step: memory is copied to the EBS root volume first. On start it is read back, so programs continue where they left off instead of booting fresh.', duration: 12500 },
    { caption: '**Terminate** deletes the instance for good: it can never start again. Its root EBS volume is **deleted by default** too, so anything you need must live on a kept volume, a snapshot or S3.', duration: 12500 },
    { caption: 'The interview answer: stop keeps the instance and its EBS volumes but loses memory, instance-store data and the public IP, because it restarts on a new host. Hibernate also saves memory to EBS. Terminate deletes the instance and, by default, its root volume.', duration: 13000 },
  ],
  Scene,
});

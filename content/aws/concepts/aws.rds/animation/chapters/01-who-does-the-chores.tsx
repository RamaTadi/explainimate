'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your job accent · AWS's job info · the cost of control warning
 *   the app and its connection ink/success
 */

const LAYERS = [
  'schema, queries, indexes',
  'users and access',
  'instance size',
  'backups and restores',
  'standby and failover',
  'database engine patches',
  'OS install and patches',
  'hardware',
];
const YOURS_ON_RDS = 3; // layers 0..2 stay yours
const LX = 270;
const RX = 730;
const TOP = 215;
const LH = 52;
const ly = (i: number) => TOP + i * (LH + 6);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stacks = s <= 4;
  const left = s >= 1 && stacks;
  const right = s >= 3 && stacks;
  const tone = (side: 'ec2' | 'rds', i: number): Tone => {
    if (i === LAYERS.length - 1) return 'info';
    if (side === 'ec2') return 'accent';
    return i < YOURS_ON_RDS ? 'accent' : 'info';
  };

  return (
    <>
      <SceneTitle sub="who runs the database: you or AWS?">RDS vs a database on EC2</SceneTitle>

      <NetNode kind="db" x={500} y={400} size={110} label="PostgreSQL for the app" tone="ink" show={s === 0} />

      {/* the two stacks */}
      <Label x={LX} y={170} size="md" weight={650} show={left}>database on EC2</Label>
      <Label x={RX} y={170} size="md" weight={650} show={right}>RDS</Label>
      {LAYERS.map((name, i) => (
        <g key={name}>
          <Box x={LX} y={ly(i)} w={340} h={LH} label={name} labelSize="sm" tone={tone('ec2', i)} fill="soft" show={left} delay={s === 1 ? (LAYERS.length - 1 - i) * 0.18 : 0} />
          <Box
            x={RX}
            y={ly(i)}
            w={340}
            h={LH}
            label={name}
            labelSize="sm"
            tone={tone('rds', i)}
            fill="soft"
            glow={s === 4 && i < YOURS_ON_RDS}
            show={right}
            delay={s === 3 ? (LAYERS.length - 1 - i) * 0.12 : 0}
          />
        </g>
      ))}
      <Label x={LX} y={ly(7) + 62} size="xs" tone="accent" show={left}>you: everything above the hardware</Label>
      <Label x={RX} y={ly(7) + 62} size="xs" tone="info" show={right} delay={s === 3 ? 1.2 : 0}>AWS: the five layers below the line</Label>
      <Arrow from={[RX - 185, ly(2) + LH / 2 + 3]} to={[RX + 185, ly(2) + LH / 2 + 3]} head="none" tone="ink" dashed show={right} delay={s === 3 ? 1.2 : 0} />

      {/* step 2: the chores of DIY */}
      {['Sat 02:00: patch the OS', 'upgrade the engine', 'test a backup restore', 'build failover to a standby', 'disk 95% full alert'].map((t, i) => (
        <Label key={t} x={RX} y={240 + i * 70} size="sm" tone="warning" show={s === 2} delay={0.3 + i * 0.45}>
          {t}
        </Label>
      ))}

      {/* step 5: connecting */}
      <Box x={730} y={420} w={360} h={340} tone="muted" fill="none" dashed tag="private subnets" show={s === 5} />
      <NetNode kind="db" x={730} y={400} size={100} label="RDS instance" tone="info" show={s === 5} />
      <NetNode kind="server" x={170} y={400} size={90} label="app" tone="ink" show={s === 5} />
      <Arrow from={[220, 400]} to={[675, 400]} tone="success" show={s === 5} />
      <Box x={370} y={330} w={330} h={46} label="orders.abc123…rds.amazonaws.com" mono labelSize="xs" tone="success" fill="none" show={s === 5} delay={0.3} />
      {s === 5 && <Travel key="q" path={[[220, 400], [675, 400]]} label="SQL" tone="success" duration={1.4} delay={1} absorb />}
      <Label x={730} y={540} size="xs" tone="danger" show={s === 5} delay={1.6}>no SSH, no OS access</Label>

      {/* step 6: trade-off */}
      <Label x={500} y={260} size="md" weight={650} show={s >= 6}>You give up</Label>
      <Label x={500} y={320} size="sm" tone="warning" wrap={820} show={s >= 6} delay={0.3}>
        OS access · unsupported engines, versions or extensions · a lower hourly price
      </Label>
      <Label x={500} y={420} size="md" weight={650} show={s >= 6} delay={0.8}>You gain</Label>
      <Label x={500} y={480} size="sm" tone="info" wrap={820} show={s >= 6} delay={1.1}>
        patching, backups and failover done for you, the same way every time
      </Label>
      <Label x={500} y={620} size="md" wrap={860} show={s >= 7}>
        Default to RDS; run the database on EC2 only when you need that control.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who does the chores?',
  steps: [
    { caption: 'Your app needs a PostgreSQL database. You can run it yourself on a virtual server, or have AWS run it for you.', duration: 7500 },
    { caption: 'Option one: start an **EC2** instance and install PostgreSQL. AWS still owns the hardware, but every layer above it is **your job**, from the OS up to the queries.', duration: 11000 },
    { caption: 'Those layers turn into chores: patch the OS at night, upgrade the engine, test that backups really restore, build failover to a standby, react when the disk fills.', duration: 11000 },
    { caption: 'Option two: **RDS**, the Relational Database Service. You pick an engine such as MySQL or PostgreSQL, a size and storage. AWS takes over the OS, the engine patches, **automated backups** and failover.', duration: 12500 },
    {
      caption: 'The top layers stay yours: schema, queries and **indexes**, database users and access, and choosing a big enough instance. AWS will run a slow query on a missing index forever.',
      duration: 11500,
      checkpoint: {
        prompt: 'On RDS, a query is slow because a column has no index. Whose job is it to fix?',
        options: ['AWS: it is a managed database', 'Yours: schema and indexes stay with you', 'Nobody: RDS adds indexes automatically'],
        answer: 1,
        explanation: 'RDS manages the machine and the engine, not your data model. Schema, queries and indexes are always yours.',
      },
    },
    { caption: 'You connect through an **endpoint**, a hostname, with a normal database driver. The database sits in **private subnets**. There is no SSH (remote shell) and no OS access at all.', duration: 11000 },
    { caption: 'The trade-off: RDS costs more per hour than the same EC2 instance and gives less control. In exchange, the chores are done for you, reliably, every time.', duration: 10000 },
    { caption: 'The interview answer: RDS is a managed relational database. AWS handles the OS, patching, backups and failover; you handle schema, queries, indexes and access. Use a database on EC2 only when you need OS-level control.', duration: 12000 },
  ],
  Scene,
});

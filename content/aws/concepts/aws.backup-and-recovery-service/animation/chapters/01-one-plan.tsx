'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   resources info · tags warning · backup plan accent · recovery points and vault success
 *   copies in another region or account muted · skipped or deleted danger
 */

const RES = [
  { k: 'ebs', kind: 'storage' as const, name: 'EBS disk', tagged: true, own: 'snapshot script' },
  { k: 'rds', kind: 'db' as const, name: 'RDS database', tagged: true, own: 'RDS settings' },
  { k: 's3', kind: 'storage' as const, name: 'S3 bucket', tagged: true, own: 'nothing set up' },
  { k: 'test', kind: 'db' as const, name: 'test database', tagged: false, own: 'nothing set up' },
];
const RX = 110;
const ry = (i: number) => 215 + i * 112;
const TAG_X = 275;
const PLAN: Point = [540, 320];
const VAULT: Point = [835, 330];
const VAULT2: Point = [835, 610];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const res = s <= 7;
  const plan = s >= 1;
  const vault = s >= 3;
  // recovery points in the vault: [label, tone]
  const points = s >= 4 ? ['day 36', 'day 35', '…', 'day 2'] : ['day 1'];

  return (
    <>
      <SceneTitle sub="one policy backs up many services into one place">AWS Backup</SceneTitle>

      {/* resources with their tags */}
      {RES.map((r, i) => (
        <g key={r.k}>
          <NetNode kind={r.kind} x={RX} y={ry(i)} size={66} label={r.name} tone={s === 2 && !r.tagged ? 'danger' : 'info'} show={res} glow={s === 3 && r.tagged} />
          <Box x={TAG_X} y={ry(i)} w={190} h={36} label={s === 0 ? r.own : r.tagged ? 'backup=daily' : 'no tag'} labelSize="xs" mono tone={s === 0 ? 'faint' : r.tagged ? 'warning' : 'danger'} fill={s === 0 ? 'none' : 'soft'} dashed={s === 0 || !r.tagged} show={res} delay={s === 2 ? 0.2 + i * 0.3 : 0} />
          <Arrow from={[PLAN[0] - 130, PLAN[1]]} to={[TAG_X + 98, ry(i)]} tone={r.tagged ? 'accent' : 'danger'} dashed={!r.tagged} head="end" show={s >= 2 && s <= 3} delay={s === 2 ? 1.4 + i * 0.3 : 0} />
          {s === 3 && r.tagged && <Travel key={`rp-${r.k}`} path={[[RX + 36, ry(i)], [RX + 60, ry(i) - 50], [VAULT[0] - 110, VAULT[1] - 60]]} label="copy" tone="success" delay={0.4 + i * 0.5} duration={1.6} absorb />}
        </g>
      ))}
      <Label x={TAG_X} y={680} size="sm" tone="danger" weight={650} show={s === 0} delay={1}>
        each service backed up its own way
      </Label>
      <Label x={TAG_X + 110} y={ry(3) + 2} size="xs" tone="danger" weight={650} anchor="start" show={s === 2 || s === 3} delay={s === 2 ? 2.6 : 0}>
        skipped
      </Label>

      {/* the backup plan */}
      <Box x={PLAN[0]} y={PLAN[1]} w={250} h={170} tone="accent" fill="soft" show={plan} />
      <Label x={PLAN[0]} y={PLAN[1] - 58} size="sm" weight={650} tone="accent" show={plan}>
        backup plan
      </Label>
      <Label x={PLAN[0]} y={PLAN[1] - 16} size="xs" mono show={plan} delay={0.3}>
        every day at 02:00
      </Label>
      <Label x={PLAN[0]} y={PLAN[1] + 16} size="xs" mono show={plan} delay={0.6}>
        keep 35 days
      </Label>
      <Label x={PLAN[0]} y={PLAN[1] + 48} size="xs" mono show={plan} delay={0.9}>
        {s >= 5 ? 'copy to region B' : 'tag: backup=daily'}
      </Label>

      {/* the vault and its recovery points */}
      <Box x={VAULT[0]} y={VAULT[1]} w={220} h={250} tone="success" fill="none" strokeWidth="bold" show={vault} glow={s === 5} glowTone="success" />
      <Label x={VAULT[0]} y={VAULT[1] - 100} size="sm" weight={650} tone="success" show={vault}>
        {s >= 5 ? 'vault (locked)' : 'backup vault'}
      </Label>
      {vault &&
        points.map((p, i) => (
          <Box key={`${p}-${s >= 4}`} x={VAULT[0]} y={VAULT[1] - 45 + i * 46} w={170} h={36} label={p} labelSize="xs" mono tone="success" fill="soft" delay={s === 3 ? 2.2 : s === 4 ? i * 0.2 : 0} show />
        ))}
      <Box x={VAULT[0]} y={VAULT[1] + 160} w={210} h={36} label="day 1: expired" labelSize="xs" mono tone="danger" fill="none" dashed show={s === 4} delay={1} />

      {/* copies elsewhere */}
      <Box x={VAULT2[0]} y={VAULT2[1]} w={220} h={110} tone="muted" fill="soft" label="vault in region B" labelSize="sm" sub="or another account" show={s >= 5} delay={s === 5 ? 0.4 : 0} />
      {s === 5 && <Travel key="copy2" path={[[VAULT[0], VAULT[1] + 126], [VAULT2[0], VAULT2[1] - 56]]} label="copy" tone="muted" delay={1} duration={1} absorb />}
      <Label x={PLAN[0]} y={560} size="sm" tone="ink" wrap={300} show={s === 5} delay={1.6}>
        locked: nobody can delete a point before 35 days
      </Label>

      {/* restore */}
      <Box x={PLAN[0]} y={600} w={250} h={64} tone="info" fill="soft" label="new database" labelSize="sm" sub="from day 35" show={s === 6} delay={1.4} glow={s === 6} glowTone="info" />
      {s === 6 && <Travel key="restore" path={[[VAULT[0] - 110, VAULT[1] - 45], [PLAN[0] + 125, 600]]} label="restore" tone="success" delay={0.3} duration={1.1} absorb />}

      {/* summary */}
      <Label x={PLAN[0]} y={560} size="sm" weight={650} wrap={300} show={s >= 7}>
        one plan, chosen by tag, into a locked vault, copied away
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One plan for every backup',
  steps: [
    {
      caption: 'A team runs an EBS disk (a server\'s hard drive), an RDS database, an S3 bucket and a test database. Each is backed up its own way: a script here, a setting there, nothing for the bucket. Nobody can say for sure what is protected.',
      duration: 12500,
    },
    {
      caption: '**AWS Backup** is one managed service that backs up many AWS services the same way. You write a **backup plan**: when to back up (every day at 02:00) and how long to keep each backup (35 days).',
      duration: 11500,
    },
    {
      caption: 'The plan picks resources by **tag** (a key=value label you put on a resource). Everything tagged `backup=daily` is included automatically, including new resources added later. The test database has no tag, so it is skipped.',
      duration: 13000,
      checkpoint: {
        prompt: 'The plan selects resources with the tag backup=daily. The test database has no tags. Is it backed up?',
        options: ['Yes, AWS Backup protects every resource', 'No, only tagged resources are selected', 'Only if it is an RDS database'],
        answer: 1,
        explanation: 'A plan backs up exactly the resources it selects. Selection by tag is powerful because new tagged resources are picked up automatically, but an untagged resource is silently left out.',
      },
    },
    {
      caption: 'At 02:00 the job runs. Each selected resource is copied into a **backup vault**, a container that stores the backups. Each saved copy is a **recovery point**: the data as it was at that moment.',
      duration: 11500,
    },
    {
      caption: 'Every night adds a recovery point, and points older than 35 days are deleted automatically. The retention rule keeps the vault from growing forever.',
      duration: 9500,
    },
    {
      caption: 'To survive a lost region or a hacked account, the plan also copies each point to a vault in **another region or another account**. A **vault lock** stops anyone, even an administrator, from deleting points before their retention ends.',
      duration: 13500,
    },
    {
      caption: 'To recover, you pick a recovery point and AWS Backup restores it, usually as a new resource, such as a new database built from the day-35 copy. Test restores regularly: a backup you have never restored is only a hope.',
      duration: 12500,
    },
    {
      caption: 'The interview answer: to back up many services consistently, use one AWS Backup plan that selects resources by tag, stores recovery points in a vault with retention, copies them to another region or account, locks the vault and tests restores.',
      duration: 12500,
    },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Brace, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   primary database success · replica info · backups accent
 *   the disaster and lost data danger · downtime warning
 */

// time axis: 00:00 at x=200 … 18:00 at x=920 (40 units per hour)
const tx = (h: number) => 200 + h * 40;
const ROW = { primary: 250, replica: 340, backups: 440 };
const AXIS = 520;
const BACKUPS = [0, 6, 12];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tl = s <= 4;
  const hit = s >= 1;

  return (
    <>
      <SceneTitle sub="how much data lost, how long down?">Backups, RPO and RTO</SceneTitle>

      {/* row labels */}
      <Label x={40} y={ROW.primary} size="sm" anchor="start" tone="success" show={tl}>primary</Label>
      <Label x={40} y={ROW.replica} size="sm" anchor="start" tone="info" show={tl && s >= 2}>replica</Label>
      <Label x={40} y={ROW.backups} size="sm" anchor="start" tone="accent" show={tl}>backups</Label>

      {/* the primary's data over time */}
      <Box x={(tx(0) + tx(14)) / 2} y={ROW.primary} w={tx(14) - tx(0)} h={44} tone="success" fill="soft" label="orders keep growing" labelSize="sm" show={tl} />
      <Box x={tx(15.5)} y={ROW.primary} w={tx(17) - tx(14) - 4} h={44} tone="danger" fill="soft" label="gone" labelSize="sm" show={tl && hit} delay={s === 1 ? 0.5 : 0} />
      <Box x={tx(17.5)} y={ROW.primary} w={tx(18) - tx(17)} h={44} tone="success" fill="soft" show={tl && s >= 4} delay={s === 4 ? 1.2 : 0} />

      {/* the replica copies everything, including the mistake */}
      <Box x={(tx(0) + tx(14)) / 2} y={ROW.replica} w={tx(14) - tx(0)} h={44} tone="info" fill="soft" label="same data, seconds behind" labelSize="sm" show={tl && s >= 2} />
      <Box x={tx(15.5)} y={ROW.replica} w={tx(17) - tx(14) - 4} h={44} tone="danger" fill="soft" label="gone" labelSize="sm" show={tl && s >= 2} delay={s === 2 ? 1 : 0} />
      {s === 2 && <Travel key="del" path={[[tx(14) + 20, ROW.primary + 24], [tx(14) + 20, ROW.replica - 24]]} label="DELETE" tone="danger" duration={0.7} absorb delay={0.2} />}

      {/* backups every 6 hours */}
      {BACKUPS.map((h, i) => (
        <g key={h}>
          <Box x={tx(h)} y={ROW.backups} w={68} h={44} label={`${String(h).padStart(2, '0')}:00`} labelSize="xs" mono tone="accent" fill="soft" show={tl} delay={s === 0 ? 0.6 + i * 0.5 : 0} glow={s === 3 && h === 12} />
          {s === 0 && <Travel path={[[tx(h), ROW.primary + 24], [tx(h), ROW.backups - 24]]} label="copy" tone="accent" delay={i * 0.5} duration={0.6} absorb />}
        </g>
      ))}
      {s === 3 && <Travel key="restore" path={[[tx(12), ROW.backups - 24], [tx(17) + 20, ROW.primary + 24]]} label="restore" tone="accent" duration={1.2} absorb />}

      {/* the disaster */}
      <Arrow from={[tx(14), 205]} to={[tx(14), AXIS]} head="none" dashed tone="danger" show={tl && hit} />
      <Label x={tx(14)} y={188} size="sm" tone="danger" weight={650} show={tl && hit}>
        14:00 bad DELETE
      </Label>

      {/* axis */}
      <Arrow from={[tx(0), AXIS]} to={[tx(18) + 20, AXIS]} tone="faint" width="hair" show={tl} />
      {[0, 6, 12, 14, 17].map((h) => (
        <Label key={h} x={tx(h)} y={AXIS + 22} size="xs" mono tone={h === 14 || h === 17 ? 'muted' : 'faint'} show={tl && (h < 14 || (h === 14 && hit) || (h === 17 && s >= 4))}>
          {`${String(h).padStart(2, '0')}:00`}
        </Label>
      ))}

      {/* RPO and RTO */}
      <Box x={(tx(12) + tx(14)) / 2} y={ROW.primary} w={tx(14) - tx(12)} h={44} tone="danger" fill="none" dashed show={tl && s >= 3} />
      <Brace x1={tx(12)} x2={tx(14)} y={AXIS + 45} tone="danger" show={tl && s >= 3} delay={s === 3 ? 1.2 : 0} />
      <Label x={tx(12) - 40} y={AXIS + 80} size="sm" tone="danger" weight={650} anchor="end" show={tl && s >= 3} delay={s === 3 ? 1.2 : 0}>
        RPO: 2 h of data lost
      </Label>
      <Brace x1={tx(14)} x2={tx(17)} y={AXIS + 125} tone="warning" show={tl && s >= 4} delay={s === 4 ? 1.2 : 0} />
      <Label x={tx(14) - 40} y={AXIS + 160} size="sm" tone="warning" weight={650} anchor="end" show={tl && s >= 4} delay={s === 4 ? 1.2 : 0}>
        RTO: 3 h down
      </Label>

      {/* shrinking the numbers */}
      <Table
        x={40}
        y={170}
        columns={['target', 'set by', 'shrink it with']}
        colW={[130, 340, 450]}
        rowH={66}
        rows={[
          ['RPO', 'how often you back up', 'backup + change log replay'],
          ['RTO', 'how fast you restore', 'automation, ready standby'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={420} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        replaying the change log up to just before the mistake = point-in-time recovery
      </Label>
      <Label x={500} y={500} size="sm" tone="ink" weight={650} wrap={860} show={s >= 6}>
        replica: survives a machine failure · backup: survives bad data
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        store backups separately and test a restore regularly
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The bad afternoon',
  steps: [
    { caption: 'A database is copied to backup storage every 6 hours: at 00:00, 06:00 and 12:00. A **backup** is the data as it was at one moment, stored somewhere separate.', duration: 9500 },
    { caption: 'At 14:00 someone runs a bad `DELETE`. The orders table is gone from the primary database.', duration: 7500 },
    {
      caption: 'The database has a **replica**. It copies every change within seconds, so it applied the `DELETE` too. Replication protects against a *machine* failing, not against *bad data*.',
      duration: 11000,
      checkpoint: {
        prompt: 'The database has a replica that is a few seconds behind. After the bad DELETE, what does the replica hold?',
        options: ['The orders, safe', 'Nothing: it copied the DELETE too', 'Half the orders'],
        answer: 1,
        explanation: 'A replica repeats every change, good or bad, within seconds. Only a copy from before the mistake can bring the data back.',
      },
    },
    { caption: 'So the team restores the 12:00 backup. Everything written between 12:00 and 14:00 is lost. That loss, measured in time, is the **RPO** (recovery point objective): here 2 hours.', duration: 11000 },
    { caption: 'Restoring and checking takes until 17:00. The time the service was down is the **RTO** (recovery time objective): here 3 hours.', duration: 9500 },
    { caption: 'Backup frequency sets the RPO; restore speed sets the RTO. To shrink RPO, back up more often or replay a log of changes up to just before the mistake. To shrink RTO, automate the restore or keep a standby. Both cost more.', duration: 13000 },
    { caption: 'The interview answer: RPO is how much data you can lose, RTO is how long you can be down. A replica is not a backup, because it copies the mistake. Store backups separately and test restores.', duration: 10500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Brace, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   daily snapshots info · transaction log success · manual snapshot accent
 *   the bad DELETE and lost data danger · the restored database success
 * Times are illustrative.
 */

// hours from Mon 00:00 to Wed 18:00 (66 h) mapped onto x 200..900
const tx = (h: number) => 200 + (h / 66) * 700;
const ROW = { snap: 290, log: 390 };
const AXIS = 470;
const SNAPS = [3, 27, 51];
const DAYS = ['Mon', 'Tue', 'Wed'];
const BAD = 62.5; // Wed 14:30
const MANUAL = 36; // Tue 12:00

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tl = s <= 7;
  const bad = s >= 3 && tl;
  const restoring = s === 4;
  const newDb = s === 5;

  return (
    <>
      <SceneTitle sub="daily snapshot + transaction log = any second">RDS backups</SceneTitle>

      <NetNode kind="db" x={500} y={400} size={110} label="orders database" tone="ink" show={s === 0} />
      <Label x={500} y={540} size="sm" tone="danger" show={s === 0} delay={0.6}>Wed 14:32 · a bad deploy deletes half the orders</Label>

      {/* timeline */}
      <Label x={40} y={ROW.snap} size="xs" anchor="start" tone="info" show={tl && s >= 1}>snapshots</Label>
      <Label x={40} y={ROW.log} size="xs" anchor="start" tone="success" show={tl && s >= 2}>log</Label>
      <Arrow from={[tx(0), AXIS]} to={[tx(66) + 20, AXIS]} tone="faint" width="hair" show={tl && s >= 1} />
      {DAYS.map((d, i) => (
        <Label key={d} x={tx(i * 24)} y={AXIS + 24} size="xs" mono tone="muted" show={tl && s >= 1}>{`${d} 00:00`}</Label>
      ))}
      {SNAPS.map((h, i) => (
        <Box key={h} x={tx(h)} y={ROW.snap} w={124} h={46} label={`${DAYS[i]} 03:00`} labelSize="xs" mono tone="info" fill="soft" glow={restoring && h === 51} glowTone="info" show={tl && s >= 1 && !(s >= 6 && i === 0)} delay={s === 1 ? i * 0.4 : 0} />
      ))}
      <Label x={tx(3)} y={ROW.snap - 45} size="xs" tone="muted" show={s >= 6 && tl}>expired</Label>

      {/* the log grows continuously */}
      <Box x={(tx(0) + tx(s >= 3 ? 66 : 62)) / 2} y={ROW.log} w={tx(s >= 3 ? 66 : 62) - tx(0)} h={30} tone="success" fill="soft" show={tl && s >= 2} />
      <Label x={tx(30)} y={ROW.log} size="xs" tone="success" show={s === 2}>every change, saved every few minutes</Label>

      {/* the bad delete */}
      <Arrow from={[tx(BAD), 240]} to={[tx(BAD), AXIS]} head="none" dashed tone="danger" show={bad} />
      <Label x={tx(BAD)} y={222} size="xs" tone="danger" weight={650} show={bad}>DELETE Wed 14:32:10</Label>

      {/* point-in-time restore */}
      <Arrow from={[tx(51), ROW.log + 30]} to={[tx(BAD) - 4, ROW.log + 30]} tone="success" width="bold" show={restoring} delay={0.8} />
      <Label x={(tx(51) + tx(BAD)) / 2} y={ROW.log + 55} size="xs" tone="success" show={restoring} delay={1.2}>replay log to 14:32:09</Label>
      <Label x={500} y={600} size="sm" tone="ink" weight={650} show={restoring} delay={2}>Wed 03:00 snapshot + log replay = data as of 14:32:09</Label>

      {/* restore = new instance */}
      <NetNode kind="db" x={300} y={630} size={80} label="orders (bad data)" tone="danger" show={newDb} />
      <NetNode kind="db" x={700} y={630} size={80} label="orders-restored" tone="success" glow show={newDb} delay={0.6} />
      <Label x={700} y={720} size="xs" mono tone="muted" show={newDb} delay={0.6}>new endpoint</Label>
      {newDb && <Travel key="nd" path={[[tx(51), ROW.snap + 25], [700, 590]]} tone="success" size="xs" duration={1.2} delay={0.3} absorb />}
      <Label x={500} y={560} size="xs" tone="muted" show={newDb} delay={1.2}>repoint the app, or copy the rows back</Label>

      {/* retention */}
      <Brace x1={tx(14)} x2={tx(66)} y={AXIS + 50} tone="info" show={s === 6} />
      <Label x={tx(40)} y={AXIS + 95} size="xs" tone="info" show={s === 6}>retention period you choose, up to 35 days</Label>
      <Label x={500} y={660} size="xs" tone="danger" show={s === 6} delay={0.8}>by default deleted with the database</Label>

      {/* manual snapshot */}
      <Box x={tx(MANUAL)} y={ROW.snap - 70} w={190} h={46} label="manual Tue 12:00" labelSize="xs" tone="accent" fill="soft" glow={s === 7} show={s === 7} />
      <Label x={500} y={600} size="sm" tone="accent" wrap={800} show={s === 7} delay={0.5}>
        taken before a risky migration · kept until you delete it · survives deleting the database · copy to another region
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'automated', 'manual snapshot']}
        colW={[200, 340, 340]}
        rowH={62}
        rows={[
          ['taken', 'daily + the log', 'when you ask'],
          ['restore to', 'any second', 'that moment'],
          ['kept', 'up to 35 days', 'until deleted'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s >= 8}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={840} show={s >= 8} delay={0.4}>every restore creates a new instance · test your restores</Label>
    </>
  );
}

export default defineChapter({
  title: 'Back to any second',
  steps: [
    { caption: 'Wednesday, 14:32: a bad deploy deletes half the `orders` table. A Multi-AZ standby copied the delete instantly. Only a **backup** from before the mistake can help.', duration: 10000 },
    { caption: 'With **automated backups**, RDS takes a **snapshot**, a copy of the whole storage, once a day in a window you choose. After the first, each one stores only what changed.', duration: 11000 },
    { caption: 'RDS also keeps saving the **transaction log**, the database\'s running record of every change, every few minutes.', duration: 9000 },
    { caption: 'The bad `DELETE` runs at 14:32:10. You want the data as it was one second earlier.', duration: 7500 },
    {
      caption: 'A **point-in-time restore**: RDS takes the last snapshot before the chosen moment, Wednesday 03:00, and replays the log up to 14:32:09. You can pick any second in the retention period.',
      duration: 13000,
      checkpoint: {
        prompt: 'Snapshots run daily at 03:00. How can RDS rebuild the data exactly as it was at 14:32:09?',
        options: ['It can only go back to 03:00', 'Take the 03:00 snapshot and replay the log up to 14:32:09', 'Ask the standby for its copy'],
        answer: 1,
        explanation: 'The snapshot gives a starting point; the transaction log replays every change after it, up to the chosen second.',
      },
    },
    { caption: 'A restore never overwrites the running database. It creates a **new instance with a new endpoint**. You point the app at it, or copy the lost rows back.', duration: 10500 },
    { caption: 'Automated backups are kept for a **retention period** you choose, up to 35 days; older ones expire. By default they are deleted together with the database.', duration: 10000 },
    { caption: 'A **manual snapshot** is one you take yourself, say before a risky migration. It is kept until you delete it, survives deleting the database, and can be copied to another region. It restores to exactly its own moment.', duration: 12500 },
    { caption: 'The interview answer: automated backups are a daily snapshot plus the transaction log, for point-in-time restore within up to 35 days. Manual snapshots last until you delete them. Every restore makes a new instance, so test restores.', duration: 12500 },
  ],
  Scene,
});

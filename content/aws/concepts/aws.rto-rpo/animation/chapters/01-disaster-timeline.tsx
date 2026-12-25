'use client';
import { Arrow, Box, Brace, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   live database success · copies (snapshots) accent · the disaster and lost data danger
 *   downtime warning · targets and knobs ink
 * Times are illustrative.
 */

// time axis: 00:00 at x=170 … 10:00 at x=870 (70 units per hour)
const tx = (h: number) => 170 + h * 70;
const DB_Y = 260;
const COPY_Y = 380;
const AXIS = 460;
const COPIES = [0, 4];
const HIT = 6;
const BACK = 9;
const hhmm = (h: number) => `${String(h).padStart(2, '0')}:00`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tl = s <= 3;
  const hit = s >= 1;

  return (
    <>
      <SceneTitle sub="how much data lost, how long down?">RTO and RPO</SceneTitle>

      <Label x={40} y={DB_Y} size="sm" anchor="start" tone="success" show={tl}>database</Label>
      <Label x={40} y={COPY_Y} size="sm" anchor="start" tone="accent" show={tl}>copies</Label>

      {/* live data growing, then the loss and the downtime */}
      <Box x={(tx(0) + tx(4)) / 2} y={DB_Y} w={tx(4) - tx(0) - 4} h={48} tone="success" fill="soft" label="orders written" labelSize="sm" show={tl} />
      <Box x={(tx(4) + tx(HIT)) / 2} y={DB_Y} w={tx(HIT) - tx(4) - 4} h={48} tone="success" fill="soft" label="new orders" labelSize="sm" show={tl} />
      <Box x={(tx(HIT) + tx(BACK)) / 2} y={DB_Y} w={tx(BACK) - tx(HIT) - 6} h={48} tone="warning" fill="soft" label="down" labelSize="sm" show={tl && s >= 3} delay={s === 3 ? 1.4 : 0} />
      <Box x={(tx(BACK) + tx(10)) / 2} y={DB_Y} w={tx(10) - tx(BACK) - 6} h={48} tone="success" fill="soft" label="up" labelSize="sm" show={tl && s >= 3} delay={s === 3 ? 2.2 : 0} />
      <Box x={(tx(4) + tx(HIT)) / 2} y={DB_Y} w={tx(HIT) - tx(4)} h={48} tone="danger" fill="none" dashed strokeWidth="bold" show={tl && s >= 2} delay={s === 2 ? 0.3 : 0} />

      {/* the copies */}
      {COPIES.map((h, i) => (
        <g key={h}>
          <Box x={tx(h)} y={COPY_Y} w={84} h={44} label={hhmm(h)} labelSize="xs" mono tone="accent" fill="soft" show={tl} delay={s === 0 ? 0.6 + i * 0.8 : 0} glow={s === 2 && h === 4} />
          {s === 0 && <Travel path={[[tx(h), DB_Y + 26], [tx(h), COPY_Y - 24]]} label="copy" tone="accent" delay={i * 0.8} duration={0.6} absorb />}
        </g>
      ))}
      {s === 3 && <Travel key="restore" path={[[tx(4), COPY_Y - 24], [tx(BACK), DB_Y + 26]]} label="restore" tone="accent" duration={1.3} absorb delay={0.1} />}

      {/* the disaster line */}
      <Arrow from={[tx(HIT), 200]} to={[tx(HIT), AXIS]} head="none" dashed tone="danger" show={tl && hit} />
      <Label x={tx(HIT)} y={180} size="sm" tone="danger" weight={650} show={tl && hit}>
        06:00 disaster
      </Label>

      {/* axis */}
      <Arrow from={[tx(0), AXIS]} to={[tx(10) + 20, AXIS]} tone="faint" width="hair" show={tl} />
      {[0, 4, HIT, BACK].map((h) => (
        <Label key={h} x={tx(h)} y={AXIS + 22} size="xs" mono tone={h >= HIT ? 'muted' : 'faint'} show={tl && (h < HIT || (h === HIT && hit) || (h === BACK && s >= 3))}>
          {hhmm(h)}
        </Label>
      ))}

      {/* RPO looks back, RTO looks forward */}
      <Brace x1={tx(4)} x2={tx(HIT)} y={AXIS + 50} tone="danger" show={tl && s >= 2} delay={s === 2 ? 0.8 : 0} />
      <Arrow from={[tx(HIT) - 6, AXIS + 105]} to={[tx(4), AXIS + 105]} tone="danger" show={tl && s >= 2} delay={s === 2 ? 0.8 : 0} />
      <Label x={tx(4) - 20} y={AXIS + 105} size="sm" tone="danger" weight={650} anchor="end" show={tl && s >= 2} delay={s === 2 ? 1 : 0}>
        RPO: 2 h of data lost
      </Label>
      <Brace x1={tx(HIT)} x2={tx(BACK)} y={AXIS + 150} tone="warning" show={tl && s >= 3} delay={s === 3 ? 1.4 : 0} />
      <Arrow from={[tx(HIT) + 6, AXIS + 205]} to={[tx(BACK), AXIS + 205]} tone="warning" show={tl && s >= 3} delay={s === 3 ? 1.4 : 0} />
      <Label x={tx(HIT) - 20} y={AXIS + 205} size="sm" tone="warning" weight={650} anchor="end" show={tl && s >= 3} delay={s === 3 ? 1.6 : 0}>
        RTO: 3 h down
      </Label>

      {/* targets differ per system */}
      <Table
        x={60}
        y={170}
        columns={['system', 'RPO target', 'RTO target']}
        colW={[330, 260, 290]}
        rowH={64}
        rows={[
          ['card payments', 'seconds', 'minutes'],
          ['product catalogue', '1 hour', '1 hour'],
          ['monthly reports', '1 day', '1 day'],
        ]}
        highlightCols={{ 1: 'danger', 2: 'warning' }}
        show={s === 4}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.5}>
        the business sets the targets; illustrative values
      </Label>

      {/* the knobs */}
      <Table
        x={50}
        y={170}
        columns={['to shrink', 'do this', 'on AWS, for example']}
        colW={[150, 350, 400]}
        rowH={66}
        rows={[
          ['RPO', 'copy data more often', 'frequent snapshots'],
          ['', 'copy every change live', 'a replica in another AZ'],
          ['RTO', 'restore faster', 'automated restore'],
          ['', 'keep a copy running', 'a standby to switch to'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'danger', 2: 'warning', 3: 'warning' }}
        show={s >= 5}
      />
      <Label x={500} y={540} size="sm" tone="ink" weight={650} wrap={860} show={s >= 5} delay={0.6}>
        smaller RPO and RTO cost more money
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" wrap={860} show={s >= 6}>
        RPO looks back from the disaster · RTO looks forward
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The disaster timeline',
  steps: [
    {
      caption: 'A database takes orders all day. Every 4 hours a **snapshot** (a saved copy of the data at that moment) is stored somewhere else: at 00:00 and 04:00.',
      duration: 9500,
    },
    {
      caption: 'At 06:00 disaster strikes: the database\'s disk is lost. The only good copies are the snapshots.',
      duration: 7000,
    },
    {
      caption: 'The newest copy is from 04:00, so every order written after it is gone. That gap, measured back from the disaster, is the **RPO** (recovery point objective): the most data, in time, you can afford to lose.',
      duration: 13000,
      checkpoint: {
        prompt: 'Copies were taken at 00:00 and 04:00. The disaster hits at 06:00. How much data is lost?',
        options: ['6 hours', '2 hours', 'None, the copies have it all'],
        answer: 1,
        explanation: 'You can only go back to the newest copy, 04:00. Everything written from 04:00 to 06:00 is lost: 2 hours of data.',
      },
    },
    {
      caption: 'The team restores the 04:00 copy and the app is back at 09:00. That gap, measured forward from the disaster, is the **RTO** (recovery time objective): the longest you can afford to be down.',
      duration: 12000,
    },
    {
      caption: 'RPO and RTO are **targets** the business sets for each system, from what loss and downtime would cost. Payments may need seconds and minutes; monthly reports can wait a day.',
      duration: 11000,
    },
    {
      caption: 'To shrink RPO, copy data more often, or copy every change live to a replica. To shrink RTO, restore faster with automation, or keep a standby copy running so you only switch over. Each step down costs more.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: RPO is how much data you can lose, measured back from the disaster; RTO is how long you can be down, measured forward. Backup frequency drives RPO, recovery speed drives RTO, and both trade against cost.',
      duration: 12000,
    },
  ],
  Scene,
});

'use client';
import { Box, Label, LineChart, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the object (invoice.pdf) accent · storage price info · read cost and wait warning
 *   classes not in focus faint · the "restore first" gate danger
 * Price bars are relative to Standard and illustrative (rounded from one Region's list prices).
 */

const CLASSES = [
  { k: 'std', name: 'Standard', sub: 'frequent', price: 1, wait: 'milliseconds', fee: 'no read fee' },
  { k: 'ia', name: 'Standard-IA', sub: 'infrequent', price: 0.54, wait: 'milliseconds', fee: 'fee per GB read' },
  { k: 'gir', name: 'Glacier', sub: 'instant', price: 0.17, wait: 'milliseconds', fee: 'higher fee per GB' },
  { k: 'gfr', name: 'Glacier', sub: 'flexible', price: 0.16, wait: 'minutes to hours', fee: 'restore first' },
  { k: 'gda', name: 'Deep Archive', sub: 'Glacier', price: 0.04, wait: 'hours', fee: 'restore first' },
];
const cx = (i: number) => 104 + i * 198;
const BOX_Y = 370;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const track = s >= 1 && s <= 4;
  // which class the object sits in, and which classes are revealed
  const at = c.pick({ 1: 0, 2: 1, 3: 2, 4: 4 });
  const shown = c.pick({ 1: 1, 2: 2, 3: 3, 4: 5 });
  const age = c.pick({ 1: 'day 0: read daily', 2: 'day 30: read monthly', 3: 'day 90: read a few times a year', 4: 'year 1: kept, almost never read' });

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'most data is read less as it ages', 1: 'one object, sliding colder', 5: 'two special classes', 6: 'the trade-off' })}>S3 storage classes</SceneTitle>

      {/* step 0: access falls with age */}
      <LineChart
        x={160}
        y={200}
        w={680}
        h={340}
        xDomain={[0, 12]}
        yDomain={[0, 30]}
        xLabel="age in months"
        yLabel="reads per month (illustrative)"
        series={[{ id: 'reads', tone: 'accent', points: [[0, 30], [1, 8], [2, 4], [3, 2], [6, 1], [12, 0.3]], label: 'invoice.pdf' }]}
        show={s === 0}
      />
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.2}>
        It must still be kept for years. Should it pay the same price the whole time?
      </Label>

      {/* the object */}
      <Box x={cx(at)} y={220} w={180} h={48} label="invoice.pdf" labelSize="sm" mono tone="accent" fill="soft" show={track} glow />
      <Label x={500} y={285} size="sm" tone="accent" show={track} key={age} delay={0.3}>
        {age}
      </Label>

      {CLASSES.map((cl, i) => {
        const on = i < shown;
        const here = i === at || (s === 4 && i === 3);
        const tone: Tone = here ? 'info' : 'faint';
        return (
          <g key={cl.k}>
            <Box x={cx(i)} y={BOX_Y} w={184} h={76} label={cl.name} sub={cl.sub} labelSize="sm" tone={tone} fill={here ? 'soft' : 'surface'} show={track && on} delay={s === i + 1 || (s === 4 && i === 3) ? 0.2 : 0} />
            <Meter x={cx(i) - 80} y={460} w={160} value={track && on ? cl.price : 0} tone="info" dim={!here} show={track && on} delay={0.5} duration={1.2} />
            <Label x={cx(i)} y={510} size="xs" tone={here ? 'warning' : 'faint'} show={track && on} delay={0.6}>
              {cl.wait}
            </Label>
            <Label x={cx(i)} y={542} size="xs" tone={here ? (cl.fee === 'restore first' ? 'danger' : 'warning') : 'faint'} show={track && on} delay={0.7}>
              {cl.fee}
            </Label>
          </g>
        );
      })}
      <Label x={40} y={440} anchor="start" size="xs" tone="info" show={track}>
        storage price, relative to Standard (illustrative)
      </Label>
      <Label x={500} y={630} size="sm" tone="danger" wrap={860} show={s === 4} delay={1}>
        To read from Glacier Flexible or Deep Archive, ask S3 to restore a temporary copy, wait, then download it.
      </Label>

      {/* step 5: two special classes */}
      <Table
        x={70}
        y={190}
        columns={['class', 'what it does', 'use it for']}
        colW={[300, 290, 270]}
        rowH={92}
        rows={[
          ['One Zone-IA', 'one AZ, cheaper', 'rebuildable data'],
          ['Intelligent-Tiering', 'tiers by access', 'unknown access'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 5}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>
        Intelligent-Tiering charges a small monitoring fee per object.
      </Label>

      {/* step 6: the trade-off */}
      <Meter x={200} y={300} w={600} value={c.pick({ 0: 1, 6: 0.1 })} tone="info" label="storage price: falls as the class gets colder" show={s === 6} duration={2} delay={0.3} />
      <Meter x={200} y={420} w={600} value={c.pick({ 0: 0.05, 6: 0.95 })} tone="warning" label="cost and wait of each read: rises" show={s === 6} duration={2} delay={0.3} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.6}>
        Pick by how often and how fast you read. Cold classes for hot data can cost more than Standard.
      </Label>

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        Colder class: cheaper to keep, costlier and slower to read.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Data cools down',
  steps: [
    { caption: 'An invoice is read every day in its first week, rarely after a month, and almost never after a year. But it must be kept for years. Most data **cools down** like this.', duration: 9000 },
    { caption: 'Every S3 object has a **storage class**, a price plan. New, busy data lives in **S3 Standard**: reads take milliseconds and cost no per-GB fee, but storage is the priciest.', duration: 10000 },
    { caption: 'After a month it moves to **Standard-IA** (Infrequent Access): storage costs about half, reads are still instant, but each GB read pays a **retrieval fee**, and early deletes still pay a minimum number of days.', duration: 12000 },
    { caption: 'Read only a few times a year, it fits **Glacier Instant Retrieval**: cheaper again, still millisecond reads, with a higher fee per GB read.', duration: 9000 },
    {
      caption: 'Kept "just in case", it goes to the archive classes, **Glacier Flexible Retrieval** or **Deep Archive**, the cheapest storage. The catch: you must first **restore** a copy, which takes minutes to hours.',
      duration: 13000,
      checkpoint: {
        prompt: 'An auditor needs the invoice, now stored in Deep Archive. What happens when you try to read it?',
        options: ['It downloads instantly, just like Standard', 'You request a restore, wait hours, then download the copy', 'It is gone: Deep Archive deletes data'],
        answer: 1,
        explanation: 'Archive classes keep data safely and cheaply, but an object must be restored before it can be read, and from Deep Archive that takes hours.',
      },
    },
    { caption: 'Two special classes: **One Zone-IA** keeps data in a single AZ (Availability Zone), so use it only for data you can re-create. **Intelligent-Tiering** moves each object between tiers by its own access, for unknown patterns.', duration: 12000 },
    { caption: 'The whole trade-off: as the class gets colder, the storage price falls while the cost and wait of each read rise. Choose by how often and how fast you need the data.', duration: 10000 },
    { caption: 'The interview answer: Standard for frequent access, Standard-IA and Glacier Instant for rare but fast reads, Glacier Flexible and Deep Archive for archives that need a restore, and Intelligent-Tiering when access is unpredictable.', duration: 11000 },
  ],
  Scene,
});

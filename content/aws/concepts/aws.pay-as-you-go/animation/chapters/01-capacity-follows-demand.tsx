'use client';
import { Arrow, BarChart, Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   demand (traffic) ink · fixed capacity info · elastic capacity accent
 *   idle / the bill warning · turned-away users danger
 * All numbers are illustrative: servers needed per hour for one day.
 */

const NEED = [2, 2, 2, 2, 2, 3, 4, 6, 8, 9, 10, 10, 9, 9, 10, 12, 14, 16, 15, 12, 8, 5, 3, 2];
const FIXED_HOURS = 16 * 24; // 384
const ELASTIC_HOURS = NEED.reduce((a, b) => a + b, 0); // 175

const CH = { x: 130, y: 190, w: 700, h: 360 };
const sx = (h: number) => CH.x + (h / 24) * CH.w;
const sy = (v: number) => CH.y + CH.h - (v / 18) * CH.h;

const demand = NEED.map((v, h) => [h + 0.5, v] as const);
const stairs = NEED.flatMap((v, h) => [[h, v] as const, [h + 1, v] as const]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s <= 3;
  const fixed = c.pick({ 0: 0, 1: 16, 2: 10, 3: 0 });

  return (
    <>
      <SceneTitle sub={s <= 2 ? 'fixed servers: you must guess capacity in advance' : s === 3 ? 'elastic: capacity follows demand' : s === 4 ? 'the bill for one day' : 'two words interviewers mix up'}>
        Pay-as-you-go and elasticity
      </SceneTitle>

      <LineChart
        x={CH.x}
        y={CH.y}
        w={CH.w}
        h={CH.h}
        xDomain={[0, 24]}
        yDomain={[0, 18]}
        xLabel="hour of the day"
        yLabel="servers needed (illustrative)"
        series={[
          { id: 'need', points: demand, tone: 'ink', label: 'demand' },
          ...(fixed ? [{ id: 'fixed', points: [[0, fixed], [24, fixed]] as const, tone: 'info' as const, label: `fixed ${fixed}`, dashed: true }] : []),
          ...(s === 3 ? [{ id: 'elastic', points: stairs, tone: 'accent' as const }] : []),
        ]}
        show={chart}
      />
      {[0, 6, 12, 18].map((h) => (
        <Label key={`t-${h}`} x={sx(h)} y={CH.y + CH.h + 26} size="xs" tone="faint" mono show={chart}>
          {`${h}h`}
        </Label>
      ))}

      {/* step 1: sized for the peak, idle at night */}
      <Arrow from={[sx(3), sy(16) + 6]} to={[sx(3), sy(2) - 6]} tone="warning" head="both" show={s === 1} delay={0.8} />
      <Label x={sx(3) + 20} y={sy(9)} size="sm" tone="warning" anchor="start" weight={650} show={s === 1} delay={1}>
        idle, still paid
      </Label>
      <Label x={500} y={665} size="sm" tone="muted" show={s === 1} delay={1.6}>
        {`16 servers × 24 hours = ${FIXED_HOURS} server-hours`}
      </Label>

      {/* step 2: sized for the average, the peak overflows */}
      <Arrow from={[sx(17.5), sy(10) - 6]} to={[sx(17.5), sy(16) + 6]} tone="danger" head="both" show={s === 2} delay={0.8} />
      <Label x={sx(17.5) - 20} y={sy(13)} size="sm" tone="danger" anchor="end" weight={650} show={s === 2} delay={1}>
        users turned away
      </Label>
      <Label x={500} y={665} size="sm" tone="muted" show={s === 2} delay={1.6}>
        any fixed number is a guess: too many wastes money, too few loses users
      </Label>

      {/* step 3: elastic */}
      <Label x={sx(7) - 15} y={sy(10)} size="sm" tone="accent" anchor="end" weight={650} show={s === 3} delay={0.8}>
        elastic capacity
      </Label>
      <Label x={500} y={665} size="sm" tone="accent" show={s === 3} delay={1.4}>
        add servers as traffic rises, remove them as it falls
      </Label>

      {/* step 4: the bill */}
      <BarChart
        x={250}
        y={240}
        w={500}
        h={300}
        max={FIXED_HOURS}
        bars={[
          { label: 'fixed for peak', value: FIXED_HOURS, tone: 'info' },
          { label: 'elastic', value: ELASTIC_HOURS, tone: 'accent' },
        ]}
        format={(v) => `${v} h`}
        show={s === 4}
      />
      <Label x={500} y={175} size="sm" tone="muted" show={s === 4}>
        server-hours paid per day
      </Label>
      <Label x={500} y={650} size="sm" tone="warning" show={s === 4} delay={1.2}>
        {`same peak covered, ${Math.round((1 - ELASTIC_HOURS / FIXED_HOURS) * 100)}% fewer server-hours (illustrative)`}
      </Label>

      {/* steps 5-6: words and trade-off */}
      <Box x={290} y={330} w={400} h={200} tone="info" fill="soft" show={s >= 5} />
      <Box x={710} y={330} w={400} h={200} tone="accent" fill="soft" show={s >= 5} delay={0.4} glow={s === 5} />
      <Label x={290} y={270} size="md" weight={650} tone="info" show={s >= 5}>
        scalability
      </Label>
      <Label x={290} y={315} size="sm" tone="ink" show={s >= 5}>
        can grow to handle more load
      </Label>
      <Label x={710} y={270} size="md" weight={650} tone="accent" show={s >= 5} delay={0.4}>
        elasticity
      </Label>
      <Label x={710} y={315} size="sm" tone="ink" show={s >= 5} delay={0.4}>
        grows AND shrinks, automatically
      </Label>
      <Label x={290} y={390} size="sm" tone="muted" wrap={370} show={s >= 5} delay={0.2}>
        may need someone to add servers by hand
      </Label>
      <Label x={710} y={390} size="sm" tone="muted" wrap={370} show={s >= 5} delay={0.6}>
        the bill follows usage over the day
      </Label>
      <Label x={500} y={600} size="sm" tone="ink" wrap={860} show={s >= 6}>
        Spiky, seasonal or unknown load: pay-as-you-go wins.
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.5}>
        Flat load all year: committing in advance earns a discount.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Capacity follows demand',
  steps: [
    { caption: 'A shop\'s traffic over one day: quiet at night, a big peak in the evening. It needs 2 servers at 3 a.m. and 16 at 6 p.m. (illustrative numbers).', duration: 9000 },
    { caption: 'With your own hardware you buy a **fixed** number. Size it for the peak, 16 servers, and at night most of them sit **idle**, but you paid for all 384 server-hours.', duration: 10500 },
    { caption: 'Size it for the average instead, 10 servers, and the evening peak needs more than you have. Customers are **turned away**. Fixed capacity is always a guess.', duration: 10000 },
    {
      caption: '**Elastic** capacity follows the curve: servers are added as traffic rises and removed as it falls. With **pay-as-you-go** pricing, a server you remove is a server you stop paying for.',
      duration: 11000,
      checkpoint: {
        prompt: 'In the cloud you pay only while a server runs. If capacity is added and removed to match demand, what happens to the 3 a.m. bill?',
        options: ['It stays at the peak level', 'It drops to the 2 servers actually needed', 'It drops to zero'],
        answer: 1,
        explanation: 'Capacity shrinks to what the load needs, so at 3 a.m. you pay for 2 servers, not 16.',
      },
    },
    { caption: 'The bill for the day: 384 server-hours for fixed peak capacity, 175 for elastic capacity, and the peak is still covered.', duration: 9000 },
    { caption: '**Scalability**: the system *can* grow to handle more load. **Elasticity**: it grows **and shrinks** automatically with demand. Scalable but not elastic means someone adds servers by hand and never removes them.', duration: 11500 },
    { caption: 'The trade-off: for spiky, seasonal or unknown load, pay-as-you-go wins. For flat load that runs all year, committing to a fixed amount of usage in advance usually earns a discount.', duration: 10500 },
    { caption: 'The interview answer: pay only for what you use, and let capacity follow demand up and down. A spiky workload then stops paying for idle peak capacity. Scalability is the ability to grow; elasticity is growing and shrinking automatically.', duration: 12000 },
  ],
  Scene,
});

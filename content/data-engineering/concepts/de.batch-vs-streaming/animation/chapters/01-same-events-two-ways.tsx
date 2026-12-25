'use client';
import { Box, Counter, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   batch lane info · streaming lane accent · events (orders) in flight warning
 *   the result (dashboard count) success · delay and cost danger
 */

const EVENTS = ['09:00', '11:30', '14:10', '18:45', '22:05'];

const B = { y: 140, h: 270, mid: 285 };
const S = { y: 430, h: 270, mid: 575 };
const SRC_X = 115;
const BUCKET_X = 360;
const JOB_X = 610;
const PROC_X = 470;
const RES_X = 850;

const chipPos = (i: number): [number, number] => [BUCKET_X - 45 + (i % 2) * 90, B.mid - 20 + Math.floor(i / 2) * 40];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;
  const ran = s >= 2;
  const clock = c.pick({ 0: '', 1: 'during the day: 09:00 to 22:05', 2: 'next day, 02:00', 4: '' });

  return (
    <>
      <SceneTitle sub="the same orders, processed two ways">Batch vs streaming</SceneTitle>
      <Label x={940} y={100} anchor="end" size="sm" tone="muted" mono show={!!clock && lanes}>{clock}</Label>

      <Swimlane x={40} y={B.y} w={920} h={B.h} title="batch" sub="collect, then process together" tone="info" active={s === 2} dim={s === 1} show={lanes} />
      <Swimlane x={40} y={S.y} w={920} h={S.h} title="streaming" sub="process each event as it arrives" tone="accent" active={s === 1} dim={s === 2} show={lanes} delay={0.15} />

      {/* sources in both lanes: the same shop */}
      <NetNode kind="client" x={SRC_X} y={B.mid + 25} size={58} label="shop" tone="ink" show={lanes} />
      <NetNode kind="client" x={SRC_X} y={S.mid + 25} size={58} label="shop" tone="ink" show={lanes} />

      {/* batch: a bucket that fills, a job that runs once */}
      <Box x={BUCKET_X} y={B.mid + 20} w={200} h={130} tone="info" fill="soft" dashed show={lanes && !ran} delay={0.3}>
        <Label y={87} size="xs" tone="info">today's bucket</Label>
      </Box>
      {EVENTS.map((t, i) => {
        const [x, y] = chipPos(i);
        return <Box key={`b-${t}`} x={x} y={y} w={80} h={32} mono labelSize="xs" label={t} tone="warning" fill="soft" show={s === 1} delay={0.5 + i * 0.7} />;
      })}
      <Box x={JOB_X} y={B.mid + 25} w={170} h={80} label="nightly job" labelSize="sm" tone="info" fill={ran ? 'soft' : 'surface'} glow={s === 2} glowTone="info" show={s <= 2} delay={0.3} />
      <Travel path={[[BUCKET_X, B.mid + 25], [JOB_X - 90, B.mid + 25]]} label="all 5" size="xs" tone="warning" absorb show={s === 2} delay={0.3} duration={0.9} />
      <Travel path={[[JOB_X + 90, B.mid + 25], [RES_X - 60, B.mid + 25]]} label="5" size="xs" tone="warning" absorb show={s === 2} delay={1.4} duration={0.7} />
      <Counter x={RES_X} y={B.mid + 15} value={ran ? 5 : 0} size="lg" tone={ran ? 'success' : 'muted'} label="orders shown" delay={s === 2 ? 2 : 0} show={s <= 2} />

      {/* streaming: each order flows straight through */}
      <Box x={PROC_X} y={S.mid + 25} w={190} h={80} label="stream processor" labelSize="xs" tone="accent" fill="soft" show={s <= 2} delay={0.3} />
      {EVENTS.map((t, i) => (
        <Travel key={`s-${t}`} path={[[SRC_X + 35, S.mid + 25], [PROC_X - 95, S.mid + 25]]} label={t} size="xs" tone="warning" absorb show={s === 1} delay={0.3 + i * 0.7} duration={0.5} />
      ))}
      {EVENTS.map((t, i) => (
        <Travel key={`s2-${t}`} path={[[PROC_X + 95, S.mid + 25], [RES_X - 60, S.mid + 25]]} tone="warning" w={24} h={24} absorb show={s === 1} delay={0.8 + i * 0.7} duration={0.4} />
      ))}
      <Counter x={RES_X} y={S.mid + 15} value={s >= 1 ? 5 : 0} size="lg" tone={s >= 1 ? 'success' : 'muted'} label="orders shown" delay={s === 1 ? 1 : 0} show={s <= 2} />

      {/* the delay of the 09:00 order in each lane */}
      <Label x={945} y={B.y + 45} anchor="end" size="xs" tone={ran ? 'danger' : 'muted'} show={lanes && s >= 1} delay={s === 2 ? 2.4 : 0.6}>{ran ? '09:00 order: ~17 h later' : 'still yesterday\'s numbers'}</Label>
      <Label x={945} y={S.y + 45} anchor="end" size="xs" tone="success" show={lanes && s >= 1} delay={1.2}>09:00 order: seconds later</Label>

      {/* step 3: freshness vs cost and effort */}
      <Meter x={300} y={B.y + 165} w={290} value={0.95} tone="danger" label="delay" valueLabel="up to a day" show={s === 3} delay={0.3} duration={1.6} />
      <Meter x={630} y={B.y + 165} w={290} value={0.25} tone="success" label="cost, effort" valueLabel="low" show={s === 3} delay={0.6} duration={0.8} />
      <Meter x={300} y={S.y + 165} w={290} value={0.05} tone="success" label="delay" valueLabel="seconds" show={s === 3} delay={0.9} duration={0.4} />
      <Meter x={630} y={S.y + 165} w={290} value={0.85} tone="danger" label="cost, effort" valueLabel="high" show={s === 3} delay={1.2} duration={1.6} />

      {/* step 4: choose by how fast someone must act */}
      <Table
        x={60}
        y={190}
        columns={['use', 'must act within', 'choose']}
        colW={[360, 260, 260]}
        rowH={60}
        rows={[
          ['daily revenue report', 'a day', 'batch'],
          ['nightly model training', 'a day', 'batch'],
          ['live order count', 'a minute', 'micro-batch'],
          ['block a fraudulent card', 'seconds', 'streaming'],
        ]}
        highlightRows={{ 0: 'info', 1: 'info', 3: 'accent' }}
        show={s >= 4}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 4} delay={0.6}>
        micro-batch: small batches every minute or so, a middle ground
      </Label>
      <Box x={500} y={650} w={860} h={60} tone="success" fill="soft" show={s >= 4} delay={1}>
        <Label size="sm">pick the slowest approach that still meets the deadline</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The same events, two ways',
  steps: [
    { caption: 'The same shop sends the same orders into two pipelines. Top: **batch**, which collects data and processes it together on a schedule. Bottom: **streaming**, which processes each event as it arrives.', duration: 9500 },
    { caption: 'During the day, five orders arrive. In the streaming lane each one flows straight through, and the dashboard count rises within seconds. In the batch lane they only pile up in today\'s bucket.', duration: 10000 },
    {
      caption: 'At 02:00 the nightly job runs: all five orders are processed together and the dashboard catches up. The order placed at 09:00 appears about **17 hours** after it happened.',
      duration: 10000,
      checkpoint: {
        prompt: 'An order is placed at 09:00. When does the batch dashboard first include it?',
        options: ['Within seconds', 'After the 02:00 run the next day, about 17 hours later'],
        answer: 1,
        explanation: 'Batch waits until the scheduled run. Data collected at 09:00 sits in the bucket until 02:00 the next day.',
      },
    },
    { caption: 'So why not stream everything? Streaming runs all the time, so it **costs more**, and it is harder to build: events can arrive late or out of order, and running totals must survive a crash. Batch is cheap, simple and easy to rerun.', duration: 11500 },
    { caption: 'Choose by how fast someone must **act** on the result. A daily report: batch. Blocking a fraudulent card: streaming. **Micro-batch**, small batches every minute or so, sits in between.', duration: 10000 },
    { caption: 'The interview answer: batch processes collected data together on a schedule, with results hours old; streaming processes each event within seconds but costs more and is harder to run. Pick by the deadline for acting.', duration: 10500 },
  ],
  Scene,
});

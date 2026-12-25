'use client';
import { Arrow, Box, Cells, Counter, Label, Meter, NetNode, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   partitions ink · consumers info · unread messages and lag warning
 *   rebalance pause and dead consumer danger · catching up success
 */

// step 0: one partition's log
const LX = 160;
const CELL = 64;
const GAP = 6;
const cx = (i: number) => cellX(LX, i, CELL, GAP);

// steps 1-5: four partitions, up to three consumers
const P_Y = [230, 340, 450, 560];
const P_X = 120;
const M_X = 210;
const M_W = 330;
const C_X = 840;
const C_Y: Record<string, number> = { C1: 260, C2: 410, C3: 560 };

// illustrative lag levels (fraction of the bar) per step
const LAG: Record<number, number[]> = {
  1: [0.1, 0.08, 0.12, 0.1],
  2: [0.5, 0.45, 0.55, 0.5],
  3: [0.72, 0.68, 0.78, 0.74],
  4: [0.12, 0.1, 0.08, 0.06],
  5: [0.1, 0.08, 0.6, 0.06],
};

// who reads which partition, per step
const ASSIGN: Record<number, Record<number, string>> = {
  1: { 0: 'C1', 1: 'C1', 2: 'C2', 3: 'C2' },
  2: { 0: 'C1', 1: 'C1', 2: 'C2', 3: 'C2' },
  3: {},
  4: { 0: 'C1', 1: 'C1', 2: 'C2', 3: 'C3' },
  5: { 0: 'C1', 1: 'C1', 2: 'C3', 3: 'C3' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const group = s >= 1 && s <= 5;
  const lag = LAG[s] ?? [0, 0, 0, 0];
  const assign = ASSIGN[s] ?? {};

  return (
    <>
      <SceneTitle sub="how far behind, and why it jumps">Consumer lag and rebalancing</SceneTitle>

      {/* step 0: lag on one partition */}
      <Cells
        values={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]}
        x={LX}
        y={330}
        cell={CELL}
        gap={GAP}
        indices={false}
        highlight={{ 6: 'warning', 7: 'warning', 8: 'warning', 9: 'warning' }}
        label="partition 0: offsets"
        show={s === 0}
      />
      <Box x={cx(10)} y={330} w={CELL} h={CELL} dashed fill="none" tone="faint" show={s === 0} delay={0.4} />
      <Pointer x={cx(6)} y={372} label="committed: 6" tone="info" show={s === 0} delay={0.8} />
      <Pointer x={cx(10)} y={372} label="end: 10" tone="ink" show={s === 0} delay={1.4} />
      <Counter x={500} y={560} value={s === 0 ? 4 : 0} label="lag = 10 - 6" size="xl" tone="warning" show={s === 0} delay={2} />

      {/* steps 1-5: the group */}
      <Label x={M_X} y={180} anchor="start" size="sm" tone="muted" show={group}>
        lag per partition (illustrative)
      </Label>
      {P_Y.map((y, i) => (
        <Box key={`p${i}`} x={P_X} y={y} w={110} h={64} label={`P${i}`} mono tone="ink" show={group} delay={i * 0.08} />
      ))}
      {P_Y.map((y, i) => (
        <Meter
          key={`m${i}`}
          x={M_X}
          y={y - 8}
          w={M_W}
          value={lag[i] ?? 0}
          tone={s === 3 || (s === 5 && i === 2) ? 'danger' : s === 4 || s === 5 ? 'success' : 'warning'}
          duration={s === 3 || s === 5 ? 2.4 : 1.4}
          delay={s === 4 ? 1.4 : s === 5 && i === 2 ? 0.6 : 0.2}
          show={group}
        />
      ))}

      {(['C1', 'C2', 'C3'] as const).map((id) => {
        const dead = id === 'C2' && s === 5;
        return (
          <NetNode
            key={id}
            kind="server"
            x={C_X}
            y={C_Y[id]!}
            size={84}
            label={dead ? 'C2: dead' : id}
            tone={dead ? 'danger' : 'info'}
            glow={(id === 'C3' && s === 3) || dead}
            show={group && (id !== 'C3' || s >= 3)}
          />
        );
      })}
      {Object.entries(assign).map(([p, cid]) => {
        const moved = s === 5 && p === '2';
        return (
          <Arrow
            key={`a${s}-${p}`}
            from={[M_X + M_W + 20, P_Y[Number(p)]!]}
            to={[C_X - 50, C_Y[cid]!]}
            tone={moved ? 'success' : 'info'}
            width="hair"
            draw
            delay={moved ? 2.6 : s === 4 ? 1 : 0.2}
          />
        );
      })}

      <Label x={500} y={680} size="sm" tone="muted" wrap={880} show={s === 1} delay={0.8}>
        two consumers, two partitions each: lag stays small and steady
      </Label>
      <Label x={500} y={680} size="sm" tone="warning" wrap={880} show={s === 2} delay={1.2}>
        producers write faster than consumers read: lag keeps growing
      </Label>
      <Label x={690} y={180} size="sm" tone="danger" weight={650} show={s === 3} delay={0.4}>
        rebalance: everyone paused
      </Label>
      <Label x={500} y={680} size="sm" tone="danger" wrap={880} show={s === 3} delay={1}>
        C3 joins: the group pauses to agree on new owners, lag rises
      </Label>
      <Label x={500} y={680} size="sm" tone="success" wrap={880} show={s === 4} delay={2}>
        three consumers share four partitions: lag falls
      </Label>
      <Label x={500} y={680} size="sm" tone="danger" wrap={880} show={s === 5} delay={0.4}>
        no heartbeats from C2: P2 is unread until C2 is declared dead
      </Label>
      <Label x={690} y={180} size="sm" tone="success" weight={650} show={s === 5} delay={2.6}>
        P2 moves to C3
      </Label>

      {/* step 6+: the rebalance storm */}
      {[['slow batch', ''], ['misses deadline', ''], ['kicked out', 'rebalance'], ['rejoins', 'rebalance']].map(([t, sub], i) => (
        <Box key={t} x={140 + i * 240} y={230} w={210} h={70} label={t} sub={sub || undefined} labelSize="sm" tone={i >= 2 ? 'danger' : 'warning'} fill="soft" show={s >= 6} delay={i * 0.4} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={`st${i}`} from={[245 + i * 240, 230]} to={[275 + i * 240, 230]} tone="muted" show={s >= 6} delay={0.3 + i * 0.4} />
      ))}
      <Arrow from={[860, 270]} to={[140, 270]} bend={-0.12} tone="danger" dashed show={s >= 6} delay={1.8} label="repeat" labelSize="xs" />
      <Table
        x={60}
        y={420}
        columns={['fix', 'why it helps']}
        colW={[400, 480]}
        rowH={56}
        rows={[
          ['smaller batches per read', 'each read finishes in time'],
          ['realistic time limit', 'no false "dead" verdicts'],
          ['cooperative rebalancing', 'only moved partitions pause'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'success' }}
        show={s >= 6}
        delay={2.2}
      />
    </>
  );
}

export default defineChapter({
  title: 'Falling behind',
  steps: [
    { caption: '**Lag** on one partition: the log end offset, where the next message will be written, is 10. The group\'s committed offset, the next message it will read, is 6. Lag = 10 - 6 = **4** unread messages.', duration: 11000 },
    { caption: 'A topic with four partitions is read by a group of two consumers, two partitions each. Lag stays small and steady: consumers keep up with producers. The group\'s lag is the sum over partitions.', duration: 10500 },
    { caption: 'Traffic spikes and producers write faster than the consumers can read. Every bar grows. **Growing lag** means falling behind: results get staler, and past retention, messages are deleted unread.', duration: 11000 },
    { caption: 'To catch up, a third consumer C3 joins. That triggers a **rebalance**: the group stops to agree on a new assignment of partitions. While partitions are paused, nobody reads them and lag rises further.', duration: 12000 },
    {
      caption: 'The new assignment: C1 keeps P0 and P1, C2 keeps P2, and C3 takes P3. Three consumers now share the work, so every bar falls: the group **catches up**.',
      duration: 11000,
      checkpoint: {
        prompt: 'The rebalance finishes with three consumers on four partitions. What happens to lag next?',
        options: ['It keeps growing: rebalances always lose data', 'It falls, because more consumers now share the partitions', 'It drops to zero instantly'],
        answer: 1,
        explanation: 'After the pause, more consumers read in parallel, so they process faster than producers write and lag shrinks over time. Extra consumers help only up to one per partition.',
      },
    },
    { caption: 'C2 crashes and stops sending **heartbeats**, its "I am alive" signals. Until the group declares it dead, P2 is unread and its lag grows. Then another rebalance gives P2 to C3, which resumes from the committed offset.', duration: 12500 },
    { caption: 'A **rebalance storm**: a consumer is slow on a big batch, misses its deadline and is kicked out, which triggers a rebalance; it rejoins, which triggers another. Fix it with smaller batches, a realistic time limit and cooperative rebalancing.', duration: 12500 },
    { caption: 'The interview answer: lag is the newest offset minus the committed offset, per partition; growing lag means consumers can\'t keep up. Joins, leaves and timeouts trigger rebalances, which pause partitions, so lag spikes.', duration: 11000 },
  ],
  Scene,
});

'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input events ink (being read: warning) · live state store accent · checkpoint in durable storage info
 *   crash and lost data danger · correct final result success
 */

const LOG = ['home', 'cart', 'home', 'home', 'cart', 'home', 'buy', 'cart'];
const LX = 130;
const CELL = 84;
const GAP = 8;
const LY = 205;
const cx = (i: number) => cellX(LX, i, CELL, GAP);

/** How many events the live job has read, per step. */
const READ: Record<number, number> = { 0: 4, 2: 6, 3: 6, 4: 4, 5: 8 };

const count = (n: number) => {
  const m = new Map<string, number>();
  for (const p of LOG.slice(0, n)) m.set(p, (m.get(p) ?? 0) + 1);
  return [...m.entries()].map(([k, v]) => [k, String(v)]);
};

const CODE = `(counts.writeStream
    .format("console")
    .outputMode("update")
    .option("checkpointLocation", "s3://lake/chk/page_counts")
    .start())`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const read = c.pick(READ);
  const crashed = s === 3;
  const live = crashed ? [] : count(read);
  const saved = s >= 1 ? count(4) : [];
  const scene = s <= 5;
  const highlight: Record<number, 'warning' | 'accent' | 'success'> = {};
  if (s === 2) [4, 5].forEach((i) => (highlight[i] = 'warning'));
  if (s === 4) highlight[4] = 'accent';
  if (s === 5) [4, 5, 6, 7].forEach((i) => (highlight[i] = 'warning'));
  const dim = LOG.map((_, i) => i).filter((i) => i >= read && !(s === 4 && i === 4));

  return (
    <>
      <SceneTitle sub="running counts that survive a crash">State and checkpoints</SceneTitle>

      <Cells values={LOG} x={LX} y={LY} cell={CELL} gap={GAP} label="input log (offset under each event)" highlight={highlight} dim={dim} show={scene} />
      <Label x={cx(4)} y={302} size="sm" tone="accent" show={s === 4} delay={1.6}>next read: offset 4</Label>

      {/* the live job and its state store */}
      <Box x={270} y={455} w={320} h={230} tone={crashed ? 'danger' : 'accent'} fill="soft" dashed tag="stream job: worker memory" show={scene} />
      <Table
        x={160}
        y={385}
        label="state store"
        columns={['page', 'count']}
        colW={[130, 100]}
        rowH={38}
        rows={live}
        rowKeys={live.map((r) => r[0]!)}
        highlightRows={s === 5 ? { 0: 'success', 1: 'success', 2: 'success' } : {}}
        show={scene && !crashed}
        delay={s === 4 ? 1 : s === 2 || s === 5 ? 0.8 : 0}
      />
      <Label x={270} y={455} size="sm" tone="danger" wrap={260} show={crashed} delay={0.4}>crashed: the counts in memory are gone</Label>

      {/* the checkpoint in durable storage */}
      <Box x={730} y={455} w={340} h={230} tone="info" fill="soft" tag="durable storage: checkpoint" show={scene} />
      <Label x={730} y={455} size="sm" tone="faint" wrap={280} show={s === 0}>empty: nothing saved yet</Label>
      <Table x={615} y={385} label="saved state" columns={['page', 'count']} colW={[130, 100]} rowH={38} rows={saved} rowKeys={saved.map((r) => r[0]!)} show={scene && s >= 1} delay={s === 1 ? 1.2 : 0} />
      <Label x={730} y={540} size="sm" tone="info" mono show={scene && s >= 1} delay={s === 1 ? 1.6 : 0}>next offset: 4</Label>

      {s === 1 && <Travel key="snap" path={[[400, 455], [580, 455]]} label="snapshot" tone="info" absorb duration={1} />}
      {s === 4 && <Travel key="restore" path={[[580, 455], [400, 455]]} label="restore" tone="info" absorb duration={1} />}
      {s === 4 && <Travel key="rewind" path={[[730, 330], [cx(4), 260]]} label="rewind" tone="info" absorb duration={1} delay={0.6} />}

      <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={s === 2} delay={1}>
        the live counts now include offsets 4 and 5; the checkpoint still says 4
      </Label>
      <Label x={500} y={630} size="sm" tone="success" wrap={880} show={s === 5} delay={1.4}>
        home 4, cart 3, buy 1: exactly the counts with no crash at all
      </Label>
      <Label x={500} y={680} size="sm" tone="danger" wrap={880} show={s === 5} delay={2}>
        resume at offset 6 instead, and events 4 and 5 would be lost
      </Label>

      <CodeBlock x={40} y={170} w={920} lineH={40} size="sm" code={CODE} highlight={[4]} show={s === 6} />
      <Box x={500} y={500} w={880} h={130} tone="success" fill="soft" show={s === 6} delay={0.5}>
        <Label y={-26} size="sm">checkpoint = state + input offset, saved together</Label>
        <Label y={14} size="sm" tone="muted">restore both, replay from the offset;</Label>
        <Label y={46} size="sm" tone="muted">an idempotent sink absorbs repeated output</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Crash and restore',
  steps: [
    { caption: 'A stream job counts page views. It has read offsets 0 to 3 of the input log (an **offset** is an event\'s position). The running counts are its **state**, kept in a **state store** in the worker\'s memory so updates are fast.', duration: 11000 },
    { caption: 'Every so often the engine writes a **checkpoint** to durable storage: a snapshot of the state **and** the input position it covers, "next offset 4", saved as one unit.', duration: 10000 },
    { caption: 'The job keeps going. Events 4 and 5 arrive and the live counts become home 4, cart 2. The checkpoint is not rewritten yet.', duration: 8500 },
    { caption: 'The worker crashes. Everything in its memory, including the live counts, is gone. Without the checkpoint the job would restart from zero.', duration: 8500 },
    {
      caption: 'The restarted job loads the saved state, home 3 and cart 1, and **rewinds** the input to offset 4, the position saved with that state.',
      duration: 10500,
      checkpoint: {
        prompt: 'The restored counts are from just after offset 3. The job crashed after reading offset 5. Which offset should it read next?',
        options: ['Offset 6, where it stopped', 'Offset 4, the one saved with the state', 'Offset 0, to be safe'],
        answer: 1,
        explanation: 'The restored state does not include events 4 and 5, so they must be read again. Offset 6 would lose them; offset 0 would count 0 to 3 twice.',
      },
    },
    { caption: 'It replays 4 and 5, then carries on with 6 and 7. Each event is applied once to the state, so the counts match a run with no crash. State and offset only work **together**.', duration: 11000 },
    { caption: 'In Spark you just name the checkpoint location. The interview answer: state lives in a fast local store; checkpoints save it with the input offset; on restart both are restored and the input replayed. Output written twice during replay needs an idempotent sink.', duration: 12000 },
  ],
  Scene,
});

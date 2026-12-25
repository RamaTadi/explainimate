'use client';
import { Box, Label, Pointer, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   messages in the log ink · segments (files on disk) muted · consumers info
 *   removed by cleanup danger · survivors after compaction success · tombstone warning
 */

// Part 1: retention. Ten messages (offsets 0-9) in three segments.
const STEP = 88;
const X0 = 95;
const offX = (o: number) => X0 + o * STEP;
const LOG_Y = 360;
const SEGMENTS = [
  { k: 'A', from: 0, to: 3, age: 'segment A: written 9 days ago' },
  { k: 'B', from: 4, to: 7, age: 'segment B: 3 days ago' },
  { k: 'C', from: 8, to: 9, age: 'C: active' },
];

// Part 2: compaction. Keyed messages; the tombstone has an empty value.
const KEYED = [
  { o: 0, k: 'u1', v: 'Pune' },
  { o: 1, k: 'u2', v: 'Delhi' },
  { o: 2, k: 'u1', v: 'Goa' },
  { o: 3, k: 'u3', v: 'Agra' },
  { o: 4, k: 'u2', v: 'Mumbai' },
  { o: 5, k: 'u1', v: 'Kochi' },
  { o: 6, k: 'u3', v: '(empty)' },
  { o: 7, k: 'u4', v: 'Surat' },
];
const KSTEP = 112;
const kx = (o: number) => 108 + o * KSTEP;
const K_Y = 330;
// latest offset per key survives compaction
const LATEST = new Set([4, 5, 6, 7]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const retention = s <= 3;
  const compaction = s >= 4;
  const segAGone = s >= 2;

  // compaction phases: 4 all, 5-6 compacted (older values dropped), 7 tombstone removed too
  const keyedVisible = KEYED.filter((m) => (s <= 4 ? true : s <= 6 ? LATEST.has(m.o) : LATEST.has(m.o) && m.o !== 6));

  return (
    <>
      <SceneTitle sub="reading a message never deletes it">Retention and log compaction</SceneTitle>

      {/* ── Part 1: retention ── */}
      <Label x={60} y={175} anchor="start" size="sm" tone="muted" show={retention}>
        one partition: the log, oldest on the left
      </Label>
      {SEGMENTS.map((g) => {
        const x1 = offX(g.from) - 48;
        const x2 = offX(g.to) + 48;
        const gone = g.k === 'A' && segAGone;
        return (
          <Box
            key={g.k}
            x={(x1 + x2) / 2}
            y={LOG_Y}
            w={x2 - x1}
            h={110}
            fill="none"
            dashed
            tone={gone ? 'danger' : 'muted'}
            show={retention && s >= 1 && !(gone && s >= 3)}
            delay={g.k === 'A' && s === 2 ? 0 : 0.2}
          >
            <Label y={-78} size="xs" tone={gone ? 'danger' : 'muted'}>
              {gone ? 'older than 7 days: deleted' : g.age}
            </Label>
          </Box>
        );
      })}
      {Array.from({ length: 10 }, (_, o) => {
        const inA = o <= 3;
        return (
          <Box
            key={`m${o}`}
            x={offX(o)}
            y={LOG_Y}
            w={76}
            h={64}
            label={String(o)}
            mono
            tone={inA && segAGone ? 'danger' : 'ink'}
            fill={inA && segAGone ? 'soft' : 'surface'}
            show={retention && !(inA && s >= 3)}
            delay={s === 0 ? o * 0.08 : inA && s === 2 ? 0.8 : 0}
          />
        );
      })}

      {/* consumer that read everything */}
      <Pointer x={offX(9) + 44} y={LOG_Y + 40} label="reader" tone="info" show={s <= 1} delay={0.6} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.2}>
        everything is read, yet every message is still on disk
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 1} delay={0.6}>
        new messages only ever go into the active segment
      </Label>
      <Label x={500} y={580} size="sm" tone="danger" wrap={860} show={s === 2} delay={1.4}>
        the whole file goes at once, read or not
      </Label>

      {/* the consumer that was offline for 10 days */}
      <Pointer x={offX(2)} y={LOG_Y + 40} label="wants 2" tone="danger" show={s === 3} delay={0.2} />
      <Pointer x={offX(4)} y={LOG_Y + 40} label="restarts at 4" tone="info" show={s === 3} delay={1} />
      <Label x={500} y={600} size="sm" tone="danger" wrap={860} show={s === 3} delay={1}>
        offset 2 is gone: it restarts at 4, the oldest left
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 3} delay={1.6}>
        messages 4 to 9 keep their offsets: the log just starts at 4
      </Label>

      {/* ── Part 2: compaction ── */}
      <Label x={60} y={175} anchor="start" size="sm" tone="muted" show={compaction && s <= 7}>
        a compacted topic: key = user id, value = city
      </Label>
      {KEYED.map((m) => {
        const visible = compaction && s <= 7 && keyedVisible.some((v) => v.o === m.o);
        const tomb = m.o === 6;
        const survivor = s >= 5 && LATEST.has(m.o);
        return (
          <Box
            key={`k${m.o}`}
            x={kx(m.o)}
            y={K_Y}
            w={100}
            h={80}
            label={m.k}
            sub={m.v}
            mono
            labelSize="sm"
            tone={tomb ? 'warning' : survivor ? 'success' : 'ink'}
            fill={tomb || survivor ? 'soft' : 'surface'}
            glow={tomb && s === 6}
            glowTone="warning"
            show={visible}
            delay={s === 4 ? m.o * 0.08 : 0.3}
          />
        );
      })}
      {KEYED.map((m) => (
        <Label key={`ko${m.o}`} x={kx(m.o)} y={K_Y + 66} size="xs" mono tone="faint" show={compaction && s <= 7}>
          {String(m.o)}
        </Label>
      ))}
      <Travel key={`clean${s}`} path={[[60, K_Y - 70], [940, K_Y - 70]]} label="cleaner" tone="danger" absorb show={s === 5} duration={1.6} />
      <Label x={500} y={500} size="sm" tone="success" wrap={860} show={s === 5} delay={1.8}>
        the latest message per key survives; offsets and order unchanged, only gaps
      </Label>
      <Label x={500} y={500} size="sm" tone="warning" wrap={860} show={s === 6} delay={0.3}>
        tombstone: key u3 with an empty value means "u3 is deleted"
      </Label>

      {/* a new reader rebuilds current state */}
      <Pointer x={kx(0)} y={K_Y + 80} label="new reader" tone="info" show={s === 7} delay={0.6} />
      <Table
        x={420}
        y={445}
        columns={['key', 'current value']}
        colW={[200, 300]}
        rowH={50}
        rows={[
          ['u1', 'Kochi'],
          ['u2', 'Mumbai'],
          ['u4', 'Surat'],
        ]}
        label="what it rebuilds"
        show={s === 7}
        delay={1.2}
      />
      <Label x={500} y={700} size="sm" tone="muted" wrap={860} show={s === 7} delay={1.8}>
        one value per key: a full snapshot of current state
      </Label>

      <Table
        x={60}
        y={190}
        columns={['policy', 'removes', 'use for']}
        colW={[230, 330, 320]}
        rowH={64}
        rows={[
          ['retention', 'whole old segments', 'event streams'],
          ['compaction', 'older values of a key', 'latest state per key'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'success' }}
        show={s >= 8}
      />
      <Label x={500} y={460} size="sm" tone="muted" wrap={860} show={s >= 8} delay={0.6}>
        retention: clicks, orders, logs. compaction: user profiles, a table copied by CDC
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What Kafka keeps',
  steps: [
    { caption: 'One partition holds ten messages, offsets 0 to 9. A reader has consumed all of them, yet nothing is deleted: in Kafka, **reading never removes a message**.', duration: 9000 },
    { caption: 'On disk the log is split into **segments**: files that each hold a run of consecutive offsets. Only the newest, the **active** segment, receives writes. Segment A was written 9 days ago, B 3 days ago.', duration: 11000 },
    {
      caption: 'The topic has a **retention** time of 7 days. Every message in segment A is older than that, so Kafka deletes the whole file. B is younger, so it stays, even though everything in it was read.',
      duration: 11000,
      checkpoint: {
        prompt: 'Retention is 7 days. Which messages does Kafka remove now?',
        options: ['None, because a reader might still need them', 'Offsets 0 to 3: all of segment A', 'Every message that has already been read'],
        answer: 1,
        explanation: 'Retention works on whole segments and ignores readers. Segment A is entirely older than 7 days, so it goes; segment B does not, read or not.',
      },
    },
    { caption: 'A consumer that was offline for 10 days comes back wanting offset 2. It is gone, so it must restart at offset 4, the oldest left; 2 and 3 are lost to it. A size limit per partition works the same way.', duration: 11500 },
    { caption: 'Some topics hold **current state**: here, each user\'s city, keyed by user id. Old values of a key are useless, but the latest one must stay forever. That is what **log compaction** is for.', duration: 10500 },
    {
      caption: 'A background **cleaner** rewrites old segments and drops every message whose key appears again later. Each key keeps its latest value; survivors keep their offsets and order, with gaps where others were.',
      duration: 12000,
      checkpoint: {
        prompt: 'After compaction, which message for key u1 remains?',
        options: ['Offset 0: Pune, the first one', 'Offset 5: Kochi, the latest one', 'All three, because compaction keeps history'],
        answer: 1,
        explanation: 'Compaction keeps at least the latest message per key and drops older ones with the same key.',
      },
    },
    { caption: 'To delete a key, write a **tombstone**: the key with an empty value. Its older value, Agra, is already gone; the tombstone stays for a while so every reader learns that u3 was deleted.', duration: 11000 },
    { caption: 'Later compaction removes the tombstone too, and u3 disappears. A new consumer that reads the topic from the start rebuilds the **current state**: one value per key, without replaying every change ever made.', duration: 11000 },
    { caption: 'The interview answer: Kafka keeps messages after they are read. Retention deletes whole old segments after a time or size limit; compaction keeps the latest message per key, so the topic is a snapshot of current state.', duration: 11000 },
  ],
  Scene,
});

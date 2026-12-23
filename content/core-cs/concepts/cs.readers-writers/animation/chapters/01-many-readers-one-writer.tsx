'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   readers R1..R5 info · writer W accent · shared data ink
 *   waiting too long (starvation) danger · the fix success
 */

type Pos = [number, number];
const OUT_L = (i: number): Pos => [120, 250 + i * 90];
const IN = (i: number): Pos => [[430, 300], [570, 300], [430, 400], [570, 400]][i] as Pos;
const W_OUT: Pos = [880, 350];
const W_IN: Pos = [500, 350];
const GONE: Pos = [500, 660];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const room = s <= 6;

  // where each thread stands at each step
  const pos = {
    R1: c.pick<Pos>({ 0: IN(0), 1: IN(0), 3: GONE }),
    R2: c.pick<Pos>({ 0: OUT_L(0), 1: IN(1), 3: GONE }),
    R3: c.pick<Pos>({ 0: OUT_L(1), 1: IN(2), 4: GONE }),
    R4: c.pick<Pos>({ 0: OUT_L(2), 5: OUT_L(0), 6: IN(0) }),
    R5: c.pick<Pos>({ 0: OUT_L(3), 5: OUT_L(1), 6: IN(1) }),
    W: c.pick<Pos>({ 0: W_OUT, 2: W_OUT, 4: W_IN, 6: W_OUT }),
  };
  const shown = {
    R1: s <= 2,
    R2: s <= 2,
    R3: s <= 3,
    R4: s >= 5 && s <= 6,
    R5: s >= 5 && s <= 6,
    W: s >= 2 && s <= 6,
  };
  const mode = c.pick<{ label: string; tone: Tone }>({
    0: { label: 'plain lock: 1 inside', tone: 'muted' },
    1: { label: 'read mode: 3 readers', tone: 'info' },
    3: { label: 'read mode: 1 reader', tone: 'info' },
    4: { label: 'write mode: W alone', tone: 'accent' },
    6: { label: 'read mode: 2 readers', tone: 'info' },
  });
  const wTone: Tone = s === 6 ? 'danger' : 'accent';

  return (
    <>
      <SceneTitle sub="readers may share, a writer needs the data alone">Readers-writers</SceneTitle>

      <Swimlane x={330} y={200} w={340} h={360} title="shared data (prices)" tone={mode.tone} active={s >= 1} show={room} />
      <Label x={500} y={600} size="sm" tone={mode.tone} show={room}>
        {mode.label}
      </Label>
      <Label x={120} y={190} size="sm" tone="faint" show={room}>
        readers
      </Label>
      <Label x={880} y={260} size="sm" tone="faint" show={room}>
        writer
      </Label>

      {(['R1', 'R2', 'R3', 'R4', 'R5'] as const).map((r) => (
        <Box key={r} x={pos[r][0]} y={pos[r][1]} w={96} h={60} label={r} labelSize="sm" tone="info" fill="soft" show={room && shown[r]} />
      ))}
      <Box key="W" x={pos.W[0]} y={pos.W[1]} w={110} h={70} label="W" sub={s === 4 ? 'writing' : 'waiting'} labelSize="sm" tone={wTone} fill="soft" show={room && shown.W} glow={s === 4 || s === 6} glowTone={wTone} />

      <Label x={500} y={160} size="sm" tone="muted" show={s === 0} delay={0.6}>
        R2 and R3 only want to read, yet they queue
      </Label>
      <Label x={880} y={440} size="sm" tone="accent" wrap={200} show={s === 2 || s === 3} delay={0.4}>
        needs an empty room
      </Label>
      <Label x={880} y={440} size="sm" tone="danger" wrap={200} show={s === 6} delay={1.2}>
        still waiting…
      </Label>
      <Label x={500} y={160} size="sm" tone="accent" show={s === 5}>
        W is inside: readers wait too
      </Label>
      {s === 6 &&
        [0, 1, 2].map((i) => <Travel key={`r${i}`} path={[[120, 520], [330, 450], [470, 450]]} label={`R${6 + i}`} tone="info" absorb duration={1} delay={0.4 + i * 1.1} />)}

      {[
        { k: 'rf', label: 'readers first', sub: 'new readers join the ones inside · risk: writers starve', tone: 'info' as Tone },
        { k: 'wf', label: 'writers first', sub: 'a waiting writer blocks new readers · risk: readers starve', tone: 'accent' as Tone },
        { k: 'fair', label: 'fair (arrival order)', sub: 'everyone waits their turn · a little less sharing', tone: 'success' as Tone },
      ].map((r, i) => (
        <Box key={r.k} x={500} y={230 + i * 110} w={820} h={90} label={r.label} sub={r.sub} labelSize="sm" tone={r.tone} fill={i === 2 ? 'soft' : 'surface'} show={s === 7} delay={0.3 * i} glow={i === 2} glowTone="success" />
      ))}
      <Label x={500} y={590} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.8}>
        A read-write lock is worth it when reads far outnumber writes and each read takes a while.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Readers may share the data; a writer needs it alone. A read-write lock allows many readers or one writer, and a fair one stops a stream of readers from starving a writer.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Many readers or one writer',
  steps: [
    { caption: 'Many threads read a shared price table; a few change it. With a plain lock (a mutex), only one thread is inside at a time, so R2 and R3 queue behind R1 even though reading changes nothing.', duration: 12500 },
    { caption: 'Readers cannot harm each other, so let them **share**: R1, R2 and R3 are all inside at once. A count of active readers does the bookkeeping: the first reader in locks writers out, the last reader out lets them back in.', duration: 13500 },
    { caption: 'Writer W arrives. A writer must be **alone**: if it changed the table while someone read it, that reader could see half-old, half-new prices. So W waits at the door.', duration: 11500 },
    { caption: 'R1 and R2 finish and leave. R3 is still reading, so the count of readers inside is 1.', duration: 8000 },
    {
      caption: 'R3 leaves and the count drops to 0. Only now does W get in, and it has the data **all to itself**.',
      duration: 10000,
      checkpoint: {
        prompt: 'R1 and R2 have left, but R3 is still reading. When can writer W enter?',
        options: ['Now: most readers are gone', 'Only when R3 leaves and the room is empty', 'Never, readers always go first'],
        answer: 1,
        explanation: 'A writer needs exclusive access, so it waits until the reader count reaches 0. One reader still inside is enough to keep it out.',
      },
    },
    { caption: 'While W writes, everyone else waits: new readers R4 and R5, and any other writer. Write mode is exclusive.', duration: 9000 },
    { caption: 'W leaves and then wants to write again. But if readers keep arriving while others are still inside, the reader count never reaches 0 and W waits forever. This is **writer starvation**.', duration: 13000 },
    { caption: 'The policies differ in who goes first. **Readers first** can starve writers, **writers first** can starve readers, and a **fair** lock serves threads in arrival order: once a writer is waiting, new readers queue behind it.', duration: 13500 },
    { caption: 'The interview answer: a **read-write lock** allows many readers or one writer. It pays off for read-heavy data, and a fair version stops a stream of readers starving a writer.', duration: 10000 },
  ],
  Scene,
});

'use client';
import { Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, Cells, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   follower ink · leader info · crashed server danger · client muted
 *   entry in flight and not yet committed warning · committed entry success
 */

const SY = [220, 310, 400, 490, 580];
const LOG_X = 230;
const OLD = ['x=1', 'y=2'];
const NEW = [...OLD, 'x=5'];
const CLIENT: Point = [860, 220];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 7;
  const leader = s <= 4 ? 0 : 1;
  const down = (i: number) => (i === 4 && s >= 3 && s <= 5) || (i === 0 && s >= 5) || (s === 7 && i >= 3);
  const has = (i: number) => (s === 2 && i === 0) || (s >= 3 && s <= 5 && i <= 2) || s >= 6;
  const committed = s >= 4;

  const tone = (i: number): Tone => (down(i) ? 'danger' : s >= 1 && i === leader ? 'info' : 'ink');
  const role = (i: number) => (down(i) ? 'crashed' : s >= 1 && i === leader ? `leader · term ${leader === 0 ? 3 : 4}` : 'follower');
  const send = (from: number, to: number): Point[] => [[480, SY[from]!], [545, SY[from]!], [545, SY[to]!], [480, SY[to]!]];

  return (
    <>
      <SceneTitle sub="committed once a majority stores it">Consensus with Raft</SceneTitle>

      {SY.map((y, i) => (
        <Box key={`s${i}`} x={120} y={y} w={120} h={66} label={`S${i + 1}`} mono tone={tone(i)} fill={tone(i) === 'ink' ? 'surface' : 'soft'} dashed={down(i)} glow={(s === 1 && i === 0) || (s === 5 && i === 1)} glowTone="info" show={main} />
      ))}
      {SY.map((y, i) => (
        <Cells
          key={`log${i}`}
          values={has(i) ? NEW : OLD}
          keys={['a', 'b', 'c']}
          x={LOG_X}
          y={y}
          cell={72}
          indices={false}
          label={i === 0 ? 'log' : undefined}
          highlight={has(i) ? { 0: 'success', 1: 'success', 2: committed ? 'success' : 'warning' } : { 0: 'success', 1: 'success' }}
          dim={down(i) ? [0, 1, 2] : []}
          show={main}
          delay={has(i) && ((s === 2 && i === 0) || (s === 3 && i > 0) || (s === 6 && i >= 3)) ? 1.4 : 0}
        />
      ))}
      {SY.map((y, i) => (
        <Label key={`r${i}`} x={580} y={y} anchor="start" size="xs" tone={tone(i) === 'ink' ? 'faint' : tone(i)} show={main}>
          {role(i)}
        </Label>
      ))}

      <Label x={500} y={670} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.4}>
        consensus: every server ends with the same log, in the same order, even if some crash
      </Label>

      {/* steps 2-4: a command arrives, is copied, is committed */}
      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={80} label="client" tone="muted" show={s >= 2 && s <= 4} />
      {s === 2 && <Travel key="cmd" path={[[CLIENT[0] - 45, CLIENT[1]], [490, SY[0]!]]} label="x=5" size="xs" tone="warning" absorb delay={0.2} duration={1.1} />}
      {s === 3 && [1, 2, 3, 4].map((j) => <Travel key={`ae${j}`} path={send(0, j)} label="x=5" size="xs" tone="warning" until={j === 3 ? 0.55 : j === 4 ? 0.8 : 1} absorb={j <= 2} delay={0.2 + j * 0.12} duration={1.3} />)}
      <Label x={760} y={490} anchor="start" size="xs" tone="warning" show={s === 3} delay={1.8}>
        S4: still in flight
      </Label>
      {s === 4 && <Travel key="ok" path={[[490, SY[0]!], [CLIENT[0] - 45, CLIENT[1]]]} label="OK" size="xs" tone="success" absorb delay={1} duration={1.1} />}
      <Label x={500} y={670} size="sm" tone="success" weight={650} wrap={860} show={s === 4} delay={0.4}>
        3 of 5 stored entry 3: committed, applied, client told OK
      </Label>

      {/* step 5: a new leader must have every committed entry */}
      <Label x={500} y={670} size="sm" tone="info" wrap={860} show={s === 5} delay={0.6}>
        voters refuse a candidate whose log is behind theirs, so only S2 or S3 can win
      </Label>

      {/* step 6: the new leader fills in the gaps */}
      {s === 6 && [3, 4].map((j) => <Travel key={`fix${j}`} path={send(1, j)} label="x=5" size="xs" tone="warning" absorb delay={0.2 + j * 0.1} duration={1.3} />)}
      <Label x={500} y={670} size="sm" tone="success" wrap={860} show={s === 6} delay={1.6}>
        the leader copies missing entries until every log matches
      </Label>

      {/* step 7: no majority, no progress */}
      <Label x={500} y={670} size="sm" tone="danger" wrap={860} show={s === 7} delay={0.4}>
        only 2 of 5 alive: no leader, no new commits, but nothing wrong is ever committed
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Raft elects a leader by majority vote; the leader appends each command to its log, copies it to followers and commits it once a majority has it. Any later leader needs a majority, which overlaps, so committed entries survive.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Commit on a majority',
  steps: [
    { caption: 'Five servers each keep a **log**: a numbered list of commands. **Consensus** means they all end up with the same log in the same order, even if some crash. Applying the same log in order gives every server the same data.', duration: 12500 },
    { caption: '**Raft** is a consensus method built on a leader. First the servers elect one by majority vote: S1 leads term 3. Only the leader accepts new commands.', duration: 10000 },
    { caption: 'A client sends `x=5`. The leader appends it as entry 3 of its log. It is not **committed** yet, meaning not yet safe to apply, so the leader does not answer the client.', duration: 11000 },
    {
      caption: 'The leader sends the entry to every follower. S2 and S3 store it and confirm. S4\'s copy is still on the way, and S5 has crashed.',
      duration: 10500,
      checkpoint: {
        prompt: 'Entry 3 is stored on S1, S2 and S3. Is it committed?',
        options: ['No: it needs all five', 'Yes: a majority stores it', 'Only after S5 restarts'],
        answer: 1,
        explanation: '3 of 5 is a majority. Any future leader must win votes from a majority, and that majority will include a server holding entry 3.',
      },
    },
    { caption: 'Three of five servers hold entry 3, a **majority**, so it is **committed**. The leader applies `x=5` and replies OK. Waiting for S4 and S5 is not needed.', duration: 11000 },
    { caption: 'Now S1 crashes. To win the next election a candidate needs votes from a majority, and voters refuse a candidate whose log is behind theirs. Any majority includes S2 or S3, which hold entry 3, so only an up-to-date server can win. S2 becomes leader of term 4.', duration: 15000 },
    { caption: 'The new leader copies the entries S4 and S5 are missing until every log matches. **Committed entries are never lost**, because the voting majority always overlaps the storing majority.', duration: 12000 },
    { caption: 'The price: with only 2 of 5 servers alive there is no majority, so nobody is elected and nothing new commits. Raft stops rather than risk two different logs.', duration: 10500 },
    { caption: 'The interview answer: consensus makes servers agree on one ordered log. Raft elects a leader by majority, commits an entry once a majority stores it, and only lets up-to-date servers win, so committed entries survive crashes.', duration: 12000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user ink · leader accent · follower (read replica) info · data in flight warning
 *   correct answer success · stale answer danger
 */

const U: Point = [150, 430];
const L: Point = [520, 250];
const F: Point = [520, 600];
const CHIP_X = 790;

const toLeader: Point[] = [[205, 400], [465, 268]];
const fromLeader: Point[] = [[465, 292], [205, 425]];
const toFollower: Point[] = [[205, 450], [465, 582]];
const fromFollower: Point[] = [[465, 610], [205, 470]];
const copy: Point[] = [[520, 310], [520, 538]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const leaderNew = s >= 1;
  const followerNew = s >= 3;
  // what the user's screen shows after this step's read
  const screen = s === 2 ? { text: 'Ana', tone: 'danger' as const } : s >= 4 ? { text: 'Ana Silva', tone: 'success' as const } : s === 1 ? { text: 'saved: Ana Silva', tone: 'ink' as const } : { text: 'Ana', tone: 'ink' as const };
  const screenDelay = s === 1 ? 2.4 : s === 2 ? 2.6 : s >= 4 ? 2.6 : 0;

  return (
    <>
      <SceneTitle sub="writes go to the leader, reads to a follower">Replication lag</SceneTitle>

      <NetNode kind="user" x={U[0]} y={U[1]} size={96} label="user" tone="ink" />
      <Box key={`scr-${s}`} x={U[0]} y={U[1] - 112} w={230} h={44} label={screen.text} labelSize="sm" tone={screen.tone} fill="surface" tag="profile page shows" glow={s === 2 || s === 4} glowTone={screen.tone} delay={screenDelay} from="scale" />

      <NetNode kind="db" x={L[0]} y={L[1]} size={100} label="leader" sub="takes writes" tone="accent" active={s === 4} />
      <NetNode kind="db" x={F[0]} y={F[1]} size={100} label="follower" sub="serves reads" tone="info" />

      {/* the default routes */}
      <Arrow from={toLeader[0]!} to={toLeader[1]!} tone="accent" dashed label="writes" labelSize="sm" labelOffset={-26} show={s <= 1} />
      <Arrow from={toFollower[0]!} to={toFollower[1]!} tone="info" dashed label="reads" labelSize="sm" labelOffset={26} show={s <= 3 || s === 5} />

      {/* what each server holds */}
      <Box x={CHIP_X} y={L[1]} w={260} h={70} label="Ana" sub="has changes up to #41" labelSize="md" tone="accent" fill="surface" mono />
      {leaderNew && <Box key="ln" x={CHIP_X} y={L[1]} w={260} h={70} label="Ana Silva" sub="has changes up to #42" labelSize="md" tone="accent" fill="surface" mono delay={s === 1 ? 1.3 : 0} glow={s === 1} />}
      <Box x={CHIP_X} y={F[1]} w={260} h={70} label="Ana" sub="has changes up to #41" labelSize="md" tone="info" fill="surface" mono />
      {followerNew && <Box key="fn" x={CHIP_X} y={F[1]} w={260} h={70} label="Ana Silva" sub="has changes up to #42" labelSize="md" tone="info" fill="surface" mono delay={s === 3 ? 2.6 : 0} glow={s === 3} />}

      {/* step 1: the write and its OK; the copy is still on its way */}
      {s === 1 && <Travel key="w" path={toLeader} delay={0.3} duration={1} label="name = Ana Silva" absorb />}
      {s === 1 && <Travel key="ok" path={fromLeader} delay={1.4} duration={1} label="OK" tone="success" absorb />}
      {(s === 1 || s === 2) && <Travel key="cp" path={copy} delay={s === 1 ? 1.6 : 0} duration={6} until={0.35} label="change #42" />}
      {s === 3 && <Travel key="cp3" path={copy} delay={0.2} duration={2.4} label="change #42" absorb />}
      <Meter key={`lag${s}`} x={CHIP_X - 140} y={L[1] + 175} w={280} value={s === 1 || s === 2 ? 0.6 : 0} tone={s === 3 ? 'success' : 'danger'} label="lag" valueLabel={s === 1 || s === 2 ? '1 change behind' : 'caught up'} delay={s === 1 ? 1.6 : 0} duration={1.2} show={s >= 1 && s <= 3} />

      {/* step 2: the reload goes to the lagging follower */}
      {s === 2 && <Travel key="r" path={toFollower} delay={0.3} duration={1} label="read my profile" tone="ink" absorb />}
      {s === 2 && <Travel key="rr" path={fromFollower} delay={1.5} duration={1} label="Ana" tone="danger" absorb />}
      <Label x={U[0]} y={U[1] + 120} size="sm" tone="danger" weight={650} wrap={260} show={s === 2} delay={2.8}>
        did my save fail?
      </Label>

      {/* step 4: fix 1, this user reads from the leader for a while */}
      <Arrow from={toLeader[0]!} to={toLeader[1]!} tone="accent" label="my reads" labelSize="sm" labelOffset={-26} show={s === 4} delay={0.1} />
      {s === 4 && <Travel key="r4" path={toLeader} delay={0.5} duration={1} label="read my profile" tone="ink" absorb />}
      {s === 4 && <Travel key="rr4" path={fromLeader} delay={1.6} duration={1} label="Ana Silva" tone="success" absorb />}
      <Label x={U[0] + 10} y={U[1] + 175} size="sm" tone="muted" wrap={290} show={s === 4} delay={1}>
        for 1 minute after writing; other users still read the follower
      </Label>

      {/* step 5: fix 2, compare positions */}
      <Box x={U[0] + 10} y={U[1] + 140} w={290} h={56} label="my last write: #42" labelSize="sm" tone="ink" fill="soft" mono show={s >= 5} delay={0.2} />
      {s === 5 && <Travel key="r5" path={toFollower} delay={0.6} duration={1} label="read, need #42" tone="ink" absorb />}
      {s === 5 && <Travel key="rr5" path={fromFollower} delay={1.8} duration={1} label="Ana Silva" tone="success" absorb />}
      <Label x={CHIP_X} y={F[1] + 78} size="sm" tone="success" weight={650} wrap={420} show={s === 5} delay={1.5}>
        #42 reached: safe to answer
      </Label>
      <Label x={CHIP_X} y={F[1] - 72} size="sm" tone="muted" wrap={420} show={s === 5} delay={1.5}>
        behind? ask the leader instead
      </Label>

      <Label x={500} y={728} size="sm" tone="muted" wrap={940} show={s === 0}>
        both copies agree: name is Ana
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s === 6}>
        lag is normal; the fix is routing a user's reads to a copy that has their write
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where did my edit go?',
  steps: [
    {
      caption: 'A profile app with one **leader** (takes every write) and one **follower** (a copy that answers reads). Both hold the name `Ana`. Each change gets a number in order: both copies have every change up to #41.',
      duration: 10000,
    },
    {
      caption: 'The user renames themself to `Ana Silva`. The leader saves it as change #42 and answers OK at once. The copy to the follower is still on its way: this delay is **replication lag**.',
      duration: 11000,
    },
    {
      caption: 'The user reloads the page. The read goes to the follower, which has not received #42 yet, so it answers `Ana`. To the user it looks as if their save failed.',
      checkpoint: {
        prompt: 'The user saved "Ana Silva" and the leader said OK. The reload is served by the follower, which is one change behind. What does the page show?',
        options: ['Ana Silva', 'Ana', 'An error'],
        answer: 1,
        explanation: 'The follower has only applied changes up to #41. It answers with what it has: the old name. Nothing is wrong; it is just behind.',
      },
      duration: 11500,
    },
    {
      caption: 'A moment later change #42 arrives and the follower catches up. Lag is usually short, but it grows when the follower is busy or far away, and with asynchronous replication there is no upper limit.',
      duration: 11000,
    },
    {
      caption: 'Fix one, **read-your-writes**: after a user writes, send *that user\'s* reads to the leader for a short while (here an illustrative 1 minute). They always see their own change; everyone else keeps reading the follower.',
      duration: 12000,
    },
    {
      caption: 'Fix two: the user remembers the number of their last write, #42. A follower may answer only if it has applied #42; if it is behind, the read goes to the leader or waits.',
      duration: 11000,
    },
    {
      caption: 'Interview answer: with asynchronous followers a read right after a write can hit a lagging copy and show old data. Guarantee **read-your-writes** by routing the writer\'s reads to the leader for a while, or to a follower that has caught up to their write.',
      duration: 12500,
    },
  ],
  Scene,
});

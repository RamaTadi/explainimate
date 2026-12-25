'use client';
import { Box, CodeBlock, Label, Matrix, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   old code path ink/muted · new code path accent · the flag switch warning
 *   healthy success · errors danger
 * The 100 users are user-0 … user-99; the users in the 5% group are computed with
 * crc32("user-<i>") % 100 < 5 (python3 zlib), which gives exactly 47, 51, 60, 93, 98.
 * The error rates are illustrative.
 */

const CODE = `def checkout(user):
    pct = flags["new_checkout"]
    if flag_on(user.id, pct):
        return new_checkout(user)
    return old_checkout(user)

def flag_on(user_id, percent):
    b = crc32(user_id.encode()) % 100
    return b < percent`;

const FIVE = [47, 51, 60, 93, 98];
const GRID = Array.from({ length: 10 }, () => Array.from({ length: 10 }, () => ''));
const cellsFor = (ids: number[], tone: Tone) => ids.map((i) => ({ r: Math.floor(i / 10), c: i % 10, tone }));
const ALL = Array.from({ length: 100 }, (_, i) => i);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const percent = c.pick<number>({ 0: 0, 2: 5, 3: 100, 4: 0 });
  const errors = s === 3;
  const on = percent === 0 ? [] : percent === 5 ? FIVE : ALL;
  const tone: Tone = errors ? 'danger' : 'accent';

  return (
    <>
      <SceneTitle sub="deploy the code, release it with a switch">Feature flags</SceneTitle>

      <CodeBlock code={CODE} x={30} y={150} w={530} size="xs" lineH={34} highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [8, 9], 3: [3, 4], 4: [5] })} focus={s >= 1} show={diagram} />

      <Box x={295} y={548} w={360} h={70} label={`new_checkout: ${percent}%`} mono labelSize="sm" tone="warning" fill="soft" glow={s === 4} glowTone="warning" show={diagram} />
      <Label x={295} y={605} size="xs" tone="muted" show={s === 1} delay={0.6}>
        new code deployed, released to nobody
      </Label>

      <Matrix data={GRID} x={580} y={180} cell={40} brackets={false} highlight={[...cellsFor(ALL.filter((i) => !on.includes(i)), 'faint'), ...cellsFor(on, tone)]} label="100 users" show={diagram} />
      <Label x={780} y={610} size="xs" tone="accent" show={s === 2} delay={0.4}>
        5 users, always the same 5
      </Label>
      <Label x={780} y={610} size="xs" tone="danger" show={s === 3} delay={1.2}>
        everyone on the new path
      </Label>
      <Label x={780} y={610} size="xs" tone="success" show={s === 4} delay={0.6}>
        back to old code in seconds
      </Label>

      <Meter x={60} y={680} w={460} value={errors ? 0.8 : s === 2 ? 0.08 : 0.05} tone={errors ? 'danger' : 'success'} label="error rate" valueLabel={errors ? 'rising' : 'normal'} duration={errors ? 2 : 0.8} delay={errors ? 0.8 : 0} show={diagram} />

      <Table
        x={60}
        y={190}
        columns={['', 'flip the flag off', 'roll back']}
        colW={[200, 340, 340]}
        rowH={62}
        rows={[
          ['how', 'change a setting', 'redeploy old version'],
          ['speed', 'seconds', 'minutes'],
          ['undoes', 'flagged code only', 'any code change'],
          ['bad data', 'stays', 'stays'],
        ]}
        highlightCols={{ 1: 'warning' }}
        highlightRows={{ 3: 'danger' }}
        show={s === 5}
      />

      <Label x={500} y={260} size="sm" wrap={820} show={s === 6} delay={0.2}>
        Flags are debt: both paths must work and be tested while the flag lives.
      </Label>
      <Label x={500} y={360} size="sm" tone="accent" wrap={820} show={s === 6} delay={0.8}>
        At 100% and stable, delete the flag and the old code.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A feature flag separates deploy from release: roll out to 5%, then 100%, and flip it off in seconds if errors rise.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Flip the switch',
  steps: [
    { caption: 'A **feature flag** is a switch the code reads at run time. Here, `checkout` asks the flag `new_checkout` whether this user gets the new code path or the old one.', duration: 10000 },
    { caption: 'The new checkout is **deployed** with the flag at 0%: the code is on every server, but no user runs it. Deploying and **releasing** are now separate steps.', duration: 10500 },
    { caption: 'Set the flag to 5%. Each user id is hashed into a fixed bucket from 0 to 99, and buckets below 5 get the new path: exactly these 5 users, every time. The error rate stays normal.', duration: 12000 },
    { caption: 'Looks fine, so the flag goes to 100%: everyone gets the new checkout. Then the **error rate rises**.', duration: 9500 },
    {
      caption: 'The fix in the first minute: **flip the flag off**. It takes effect in seconds on every server, with no build and no deploy, and every user is back on the old path.',
      duration: 11000,
      checkpoint: {
        prompt: 'The new checkout is at 100% and errors are climbing. What is the fastest safe way back?',
        options: ['Redeploy the previous version', 'Set the flag back to 0%', 'Write a fix and deploy it'],
        answer: 1,
        explanation: 'Flipping the flag is a setting change: seconds, no deploy. Investigate and fix afterwards.',
      },
    },
    { caption: 'A **rollback** redeploys the previous version: slower, but it undoes any code change, not just flagged code. Neither one repairs data already written, so data changes need their own plan.', duration: 11500 },
    { caption: 'Flags cost something: both paths must work while the flag exists, and old flags pile up. Once a rollout is at 100% and stable, delete the flag and the old code.', duration: 10000 },
    { caption: 'The interview answer: a feature flag decides at run time which code path a user gets. Deploy dark, roll out to 5% then 100% while watching errors, flip off in seconds if needed; rollbacks undo any code change, more slowly.', duration: 12000 },
  ],
  Scene,
});

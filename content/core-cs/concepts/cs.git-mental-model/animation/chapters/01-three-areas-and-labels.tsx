'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   working directory info · staging area warning · repository success
 *   commits ink · branch labels accent · HEAD muted (dashed)
 */

const AREAS = [
  { id: 'work', x: 180, title: 'working directory', sub: 'files you edit', tone: 'info' as const },
  { id: 'stage', x: 500, title: 'staging area', sub: 'next commit, being built', tone: 'warning' as const },
  { id: 'repo', x: 820, title: 'repository', sub: 'saved commits', tone: 'success' as const },
];
const AY = 250;

const CY = 590;
const CX: Record<string, number> = { C1: 170, C2: 340, C3: 510, C4: 680 };
const commitsAt = (s: number) => (s >= 5 ? ['C1', 'C2', 'C3', 'C4'] : s >= 3 ? ['C1', 'C2', 'C3'] : ['C1', 'C2']);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const commits = commitsAt(s);
  const mainAt = c.pick<string>({ 0: 'C2', 3: 'C3' });
  const featureAt = c.pick<string>({ 0: '', 4: 'C3', 5: 'C4' });
  const head = c.pick<string>({ 0: 'main', 4: 'feature' });
  const chip = c.pick<string>({ 0: 'clean', 1: 'work', 2: 'stage', 3: 'clean' });
  const headX = head === 'main' ? CX[mainAt]! : CX[featureAt]!;

  return (
    <>
      <SceneTitle sub="three areas, and branches as moving labels">Git mental model</SceneTitle>

      {AREAS.map((a) => (
        <Box key={a.id} x={a.x} y={AY} w={290} h={170} tone={a.tone} fill="soft" tag={a.title} glow={(s === 1 && a.id === 'work') || (s === 2 && a.id === 'stage') || (s === 3 && a.id === 'repo')} glowTone={a.tone} />
      ))}
      {AREAS.map((a) => (
        <Label key={`${a.id}-sub`} x={a.x} y={AY + 60} size="xs" tone="muted">
          {a.sub}
        </Label>
      ))}
      <Label show={s <= 1 || s >= 3} x={500} y={AY - 10} size="xs" tone="faint" mono>
        nothing new staged
      </Label>

      {/* the edited file */}
      <Box x={chip === 'stage' ? 500 : 180} y={AY - 10} w={190} h={56} label="app.py" sub={chip === 'stage' ? 'staged' : chip === 'work' ? 'modified' : 'unchanged'} labelSize="sm" mono tone={chip === 'stage' ? 'warning' : 'info'} fill="surface" opacity={chip === 'clean' ? 0.6 : 1} />
      {s === 2 && <Travel key="add" path={[[275, AY - 10], [395, AY - 10]]} label="git add" size="xs" tone="warning" duration={0.8} />}
      {s === 3 && <Travel key="commit" path={[[500, AY - 10], [820, AY - 10], [820, 500], [CX.C3!, 500], [CX.C3!, CY - 30]]} label="git commit" size="xs" tone="success" duration={1.6} absorb />}
      <Label x={820} y={AY - 10} size="sm" tone="success" mono>
        {`${commits.length} commits`}
      </Label>

      {/* commit graph: each commit points to its parent */}
      {commits.map((id) => (
        <Box key={id} x={CX[id]!} y={CY} w={100} h={60} label={id} labelSize="sm" mono tone="ink" fill="surface" glow={(s === 3 && id === 'C3') || (s === 5 && id === 'C4')} glowTone="success" delay={(s === 3 && id === 'C3') || (s === 5 && id === 'C4') ? 1.5 : 0} />
      ))}
      {commits.slice(1).map((id, i) => (
        <Arrow key={`p-${id}`} from={[CX[id]! - 50, CY]} to={[CX[commits[i]!]! + 50, CY]} tone="faint" delay={(s === 3 && id === 'C3') || (s === 5 && id === 'C4') ? 1.5 : 0} />
      ))}
      <Label x={460} y={CY} size="xs" tone="faint" anchor="start" show={s <= 2}>
        ← each commit points to its parent
      </Label>

      {/* branch labels */}
      <Box x={CX[mainAt]!} y={505} w={110} h={44} label="main" labelSize="sm" mono tone="accent" fill="soft" glow={s === 3} delay={s === 3 ? 1.8 : 0} />
      <Arrow from={[CX[mainAt]!, 527]} to={[CX[mainAt]!, CY - 30]} tone="accent" delay={s === 3 ? 1.8 : 0} />
      <Box show={featureAt !== ''} x={CX[featureAt] ?? 510} y={675} w={130} h={44} label="feature" labelSize="sm" mono tone="accent" fill="soft" glow={s === 4 || s === 5} delay={s === 5 ? 1.8 : 0} />
      <Arrow show={featureAt !== ''} from={[CX[featureAt] ?? 510, 653]} to={[CX[featureAt] ?? 510, CY + 30]} tone="accent" delay={s === 5 ? 1.8 : 0} />

      {/* HEAD: which branch you are on */}
      <Box x={head === 'main' ? headX - 130 : headX + 140} y={head === 'main' ? 505 : 675} w={100} h={44} label="HEAD" labelSize="sm" mono tone="muted" fill="none" dashed delay={s === 5 ? 1.8 : 0} />
      <Arrow from={head === 'main' ? [headX - 80, 505] : [headX + 90, 675]} to={head === 'main' ? [headX - 56, 505] : [headX + 66, 675]} tone="muted" delay={s === 5 ? 1.8 : 0} />
      <Label show={s === 5} x={CX.C3! + 70} y={505} size="xs" tone="muted" anchor="start">
        main stays put
      </Label>
      <Label show={s === 6} x={500} y={725} size="xs" tone="muted">
        a branch is a name for a commit; HEAD names the branch you are on
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three areas and moving labels',
  steps: [
    { caption: 'Git keeps your project in **three areas**: the **working directory** (the files you edit), the **staging area** (the next commit, being put together) and the **repository** (every saved commit). The repository has two commits; `main` points at C2.', duration: 13000 },
    { caption: 'You edit `app.py`. Only the working directory changes: the file is **modified**, and Git has saved nothing yet.', duration: 8500 },
    { caption: '`git add app.py` copies the change into the staging area. Staging lets you choose exactly what goes into the next commit, even part of your edits.', duration: 10000 },
    { caption: '`git commit` saves the staged snapshot as a new **commit**, C3, which points back to its parent C2. The current branch label, `main`, moves forward to C3.', duration: 11500 },
    { caption: 'A **branch** is just a movable label on a commit. `git switch -c feature` creates a new label on C3. **HEAD**, Git\'s marker for "the branch you are on", now points at `feature`.', duration: 12000 },
    {
      caption: 'You commit again. The new commit C4 points to C3, and only the branch HEAD is on, `feature`, moves to it. `main` stays at C3. That is how two lines of work stay apart.',
      duration: 12500,
      checkpoint: {
        prompt: 'HEAD points at feature, and both main and feature are on C3. You make a new commit C4. Which label moves?',
        options: ['main', 'feature', 'Both main and feature'],
        answer: 1,
        explanation: 'A commit moves only the branch HEAD is attached to. main still points at C3.',
      },
    },
    { caption: 'Interview answer: changes go from the working directory, through `git add` into the staging area, and `git commit` saves them in the repository as a commit pointing to its parent. A branch is a movable label on a commit, and HEAD marks the branch you are on.', duration: 13500 },
  ],
  Scene,
});

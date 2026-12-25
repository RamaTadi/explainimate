'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the change (commit) accent · CI checks info · passing success · failing / blocked danger
 *   environments (staging, production) ink · revert warning
 */

const COMMIT: [number, number] = [110, 240];
const PR: [number, number] = [330, 240];
const MERGE: [number, number] = [200, 640];
const STAGING: [number, number] = [500, 640];
const PROD: [number, number] = [810, 640];
const CI_X = 470;

const CHECKS = ['lint the code', 'unit tests', 'every DAG file loads', 'models build on sample data', 'teammate review'];

type State = 'idle' | 'running' | 'pass' | 'fail';

function checkState(s: number, i: number): State {
  if (s < 1) return 'idle';
  if (s === 1) return 'running';
  if (s === 2) return i === 1 ? 'fail' : i === 4 ? 'idle' : 'pass';
  return 'pass';
}
const stateTone: Record<State, Tone> = { idle: 'muted', running: 'info', pass: 'success', fail: 'danger' };
const stateText: Record<State, string> = { idle: 'waiting', running: 'running', pass: 'pass', fail: 'FAIL' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const merged = s >= 4;
  const blocked = s === 2;
  const revert = s === 5;

  return (
    <>
      <SceneTitle sub="every change takes the same checked path">From branch to production</SceneTitle>

      {/* the change */}
      <Box x={COMMIT[0]} y={COMMIT[1]} w={180} h={80} tone={revert ? 'warning' : 'accent'} fill="soft" label={revert ? 'revert commit' : s >= 3 ? 'fix commit' : 'commit'} sub="on a branch" labelSize="sm" show={main} glow={s === 0 || revert} glowTone={revert ? 'warning' : 'accent'} />
      <Label x={COMMIT[0]} y={330} size="xs" tone="muted" wrap={200} show={s === 0} delay={0.5}>
        SQL, transforms, DAG files, config: all in git
      </Label>
      <Arrow from={COMMIT} to={PR} trim={[95, 95]} tone="muted" show={main && s >= 1} />
      <Box x={PR[0]} y={PR[1]} w={180} h={80} tone="ink" label="pull request" sub="into main" labelSize="sm" show={main && s >= 1} />
      <Arrow from={PR} to={[CI_X, PR[1]]} trim={[95, 4]} tone="muted" show={main && s >= 1} />
      <Travel path={[COMMIT, PR, [CI_X + 20, PR[1]]]} label={revert ? 'revert' : 'change'} tone={revert ? 'warning' : 'accent'} absorb show={s === 1 || s === 3 || revert} delay={0.2} duration={1.4} />

      {/* CI checks */}
      <Swimlane x={CI_X} y={150} w={490} h={350} tone="info" title="CI checks" sub="run on every pull request" show={main && s >= 1} active={s >= 1 && s <= 3} />
      {CHECKS.map((name, i) => {
        const st = checkState(s, i);
        return (
          <g key={name}>
            <Box x={CI_X + 245} y={254 + i * 52} w={450} h={44} radius={8} tone={stateTone[st]} fill={st === 'idle' ? 'surface' : 'soft'} show={main && s >= 1} delay={s === 1 ? 0.6 + i * 0.12 : 0} glow={st === 'fail'} glowTone="danger" />
            <Label x={CI_X + 35} y={254 + i * 52} anchor="start" size="xs" show={main && s >= 1} delay={s === 1 ? 0.6 + i * 0.12 : 0}>
              {name}
            </Label>
            <Label x={CI_X + 455} y={254 + i * 52} anchor="end" size="xs" mono weight={650} tone={stateTone[st]} show={main && s >= 1} delay={s === 1 ? 0.6 + i * 0.12 : s === 2 || s === 3 ? 0.6 + i * 0.15 : 0}>
              {stateText[st]}
            </Label>
          </g>
        );
      })}

      {/* the merge gate */}
      <Arrow from={[CI_X + 40, 500]} to={[MERGE[0] + 30, MERGE[1] - 40]} trim={[4, 4]} tone={blocked ? 'danger' : merged ? 'success' : 'faint'} dashed={blocked || s < 3} show={main && s >= 1} label={blocked ? 'merge blocked' : s === 3 ? 'all green: merge allowed' : undefined} labelSize="sm" />
      <Box x={MERGE[0]} y={MERGE[1]} w={200} h={80} tone={merged ? 'success' : 'muted'} fill={merged ? 'soft' : 'surface'} dashed={!merged} label="main" sub={merged ? (revert ? 'revert merged' : 'change merged') : 'last good version'} labelSize="sm" show={main && s >= 1} />
      <Label x={PROD[0]} y={712} size="xs" tone="success" weight={650} wrap={300} show={blocked} delay={1.4}>
        still the last good version
      </Label>

      {/* CD: deploy */}
      <Arrow from={MERGE} to={STAGING} trim={[105, 105]} tone={merged ? 'success' : 'faint'} show={main && s >= 1} />
      <Arrow from={STAGING} to={PROD} trim={[105, 125]} tone={merged ? 'success' : 'faint'} show={main && s >= 1} />
      <Box x={STAGING[0]} y={STAGING[1]} w={200} h={80} tone="ink" fill={merged ? 'soft' : 'surface'} label="staging" sub="full run" labelSize="sm" show={main && s >= 1} glow={s === 4} glowTone="success" />
      <Box x={PROD[0]} y={PROD[1]} w={240} h={80} tone={blocked ? 'success' : 'ink'} fill={merged || blocked ? 'soft' : 'surface'} label="production" sub={merged ? (revert ? 'previous version' : 'new version') : 'unchanged'} labelSize="sm" show={main && s >= 1} glow={s === 4 || revert} glowTone={revert ? 'warning' : 'success'} />
      <Travel path={[MERGE, STAGING, PROD]} label={revert ? 'revert' : 'deploy'} tone={revert ? 'warning' : 'success'} absorb show={s === 4 || revert} delay={1.6} duration={2} />
      <Label x={500} y={712} size="xs" tone="muted" show={s === 4} delay={2.2}>
        CD: deploys automatically after merge
      </Label>
      <Label x={500} y={712} size="xs" tone="warning" weight={650} wrap={700} show={revert} delay={2.4}>
        code is back; rows the bad version wrote still need a backfill
      </Label>

      {/* summary */}
      <Box x={500} y={250} w={860} h={70} tone="accent" fill="soft" label="all pipeline code in git; changes on branches" labelSize="sm" show={s >= 6} />
      <Box x={500} y={340} w={860} h={70} tone="info" fill="soft" label="CI on every pull request: lint, tests, data tests" labelSize="sm" show={s >= 6} delay={0.2} />
      <Box x={500} y={430} w={860} h={70} tone="danger" fill="soft" label="a failing check blocks the merge" labelSize="sm" show={s >= 6} delay={0.4} />
      <Box x={500} y={520} w={860} h={70} tone="success" fill="soft" label="CD: staging, then production; revert + backfill" labelSize="sm" show={s >= 6} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'From branch to production',
  steps: [
    {
      caption: 'All pipeline code lives in **git**, a version control system: SQL, transforms, DAG files, config. A change starts as a commit on a **branch**, your own copy. Nobody edits production by hand.',
      duration: 9500,
    },
    {
      caption: 'You open a **pull request**: a request to merge the branch into `main`, the version production runs. It triggers **CI**, continuous integration: checks that run automatically on every change.',
      duration: 10000,
    },
    {
      caption: 'The unit tests fail. The **merge is blocked**: the change waits on its branch, and production keeps running the last good version. Nothing broken reached it.',
      duration: 9500,
      checkpoint: {
        prompt: 'A unit test fails on the pull request. What happens to production?',
        options: ['It runs the new code until someone notices', 'Nothing: the merge is blocked, it keeps the last good version', 'It stops until the test is fixed'],
        answer: 1,
        explanation: 'A failing required check blocks the merge, so the change never reaches main or production.',
      },
    },
    {
      caption: 'You push a fix commit. CI runs again on the new code, every check passes, and a teammate approves the review. Now the merge is allowed.',
      duration: 8500,
    },
    {
      caption: 'After merge, **CD**, continuous delivery, deploys automatically: first to **staging** for a full run, then to **production**. No manual copying, the same path every time.',
      duration: 9500,
    },
    {
      caption: 'A bad change slipped through? **Revert** it: a new commit that undoes it, deployed by the same path. But reverting code does not undo data: rows the bad version wrote need a backfill.',
      duration: 10500,
    },
    {
      caption: 'The interview answer: code in git, a pull request per change, CI checks that block the merge on failure, CD to staging then production, and rollback by revert plus a backfill.',
      duration: 9000,
    },
  ],
  Scene,
});

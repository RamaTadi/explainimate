'use client';
import { Box, CodeBlock, Graph, Label, Pointer, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   good commits ink · the bad commit danger · the undo commit success
 *   the branch label main accent · the reset lane warning · the revert lane info
 *   uncommitted edits (restore) warning
 * Commit letters stand in for real commit IDs.
 */

type P = readonly [number, number];
const TOP_Y = 325;
const BOT_Y = 600;
const XS = [110, 230, 350, 470];

const chain = (y: number, prefix: string, badTone: Tone, withR: boolean) => ({
  nodes: [
    { id: `${prefix}A`, label: 'A', x: XS[0]!, y, tone: 'ink' as Tone },
    { id: `${prefix}B`, label: 'B', x: XS[1]!, y, tone: 'ink' as Tone },
    { id: `${prefix}C`, label: 'C', x: XS[2]!, y, tone: badTone },
    ...(withR ? [{ id: `${prefix}R`, label: 'R', x: XS[3]!, y, tone: 'success' as Tone }] : []),
  ],
  edges: [
    { from: `${prefix}A`, to: `${prefix}B` },
    { from: `${prefix}B`, to: `${prefix}C`, dashed: badTone === 'faint' },
    ...(withR ? [{ from: `${prefix}C`, to: `${prefix}R`, tone: 'success' as Tone }] : []),
  ],
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const resetDone = s >= 1 && s <= 5;
  const revertDone = s >= 4 && s <= 5;

  const top = chain(TOP_Y, 't', resetDone ? 'faint' : 'danger', false);
  const bot = chain(BOT_Y, 'b', 'danger', false);
  const topMain: P = [XS[resetDone ? 1 : 2]!, TOP_Y - 40];
  const botMain: P = [XS[revertDone ? 3 : 2]!, BOT_Y - 40];

  return (
    <>
      <SceneTitle sub="three commands, three different things undone">reset vs revert vs restore</SceneTitle>

      <Swimlane x={30} y={140} w={940} h={265} title="git reset: move the label back" tone="warning" show={lanes} active={s >= 1 && s <= 3} dim={s >= 4} />
      <Swimlane x={30} y={420} w={940} h={255} title="git revert: add an undo commit" tone="info" show={lanes} active={s >= 4} dim={s >= 1 && s <= 3} />

      <Graph nodes={top.nodes} edges={top.edges} show={lanes} />
      <Graph nodes={bot.nodes} edges={bot.edges} show={lanes} />
      <Graph nodes={chain(BOT_Y, 'b', 'danger', true).nodes.slice(2)} edges={[{ from: 'bC', to: 'bR', tone: 'success' }]} show={revertDone} delay={s === 4 ? 1.6 : 0} />

      <Pointer x={topMain[0]} y={topMain[1]} dir="down" label="main" tone="accent" show={lanes} delay={s === 1 ? 0.4 : 0} />
      <Pointer x={botMain[0]} y={botMain[1]} dir="down" label="main" tone="accent" show={lanes} delay={s === 4 ? 2 : 0} />

      <Label x={XS[2]!} y={TOP_Y + 60} size="xs" tone="danger" show={s === 0}>
        bad commit
      </Label>
      <Label x={XS[2]!} y={BOT_Y + 55} size="xs" tone="danger" show={s === 0}>
        bad commit
      </Label>
      <Label x={XS[2]!} y={TOP_Y + 60} size="xs" tone="faint" show={resetDone} delay={s === 1 ? 1 : 0}>
        not on main any more
      </Label>
      <Label x={XS[3]!} y={BOT_Y + 55} size="xs" tone="success" show={revertDone} delay={s === 4 ? 1.8 : 0}>
        undoes C
      </Label>

      {/* commands */}
      <CodeBlock x={560} y={170} w={390} lineH={38} lang="bash" lineNumbers={false} code={'git reset --hard HEAD~1'} show={s === 1 || s === 3} />
      <CodeBlock x={560} y={455} w={390} lineH={38} lang="bash" lineNumbers={false} code={'git revert C'} show={s === 4 || s === 5} />

      {/* reset modes */}
      <Table
        x={560}
        y={175}
        columns={['mode', "C's changes"]}
        colW={[160, 230]}
        rowH={44}
        rows={[['--soft', 'kept, staged'], ['--mixed', 'kept, in files'], ['--hard', 'thrown away']]}
        highlightRows={{ 2: 'danger' }}
        show={s === 2}
        stagger={0.4}
      />

      {/* consequences */}
      <Label x={755} y={330} size="sm" tone="danger" wrap={380} show={s === 3} delay={0.6}>
        Already pushed? Teammates still have C. Fixing the server needs a force push.
      </Label>
      <Label x={755} y={590} size="sm" tone="info" wrap={380} show={s === 5} delay={0.4}>
        History only grows: teammates just pull R. Safe after a push.
      </Label>

      {/* restore: nothing committed yet */}
      <Box x={180} y={330} w={260} h={110} tag="working files" label="app.py" sub="your edits" labelSize="sm" mono={false} tone="warning" fill="soft" show={s === 6} glow glowTone="warning" />
      <Box x={500} y={330} w={260} h={110} tag="staging area" label="app.py" sub="last committed copy" labelSize="sm" mono={false} tone="muted" fill="surface" show={s === 6} delay={0.2} />
      <Box x={820} y={330} w={260} h={110} tag="repository" label="commits" sub="A, B" labelSize="sm" mono={false} tone="muted" fill="surface" show={s === 6} delay={0.4} />
      {s === 6 && <Travel key="restore" path={[[370, 330], [310, 330]]} label="copy back" size="xs" tone="success" absorb duration={0.9} delay={1.2} />}
      <CodeBlock x={110} y={470} w={780} lineH={38} lang="bash" lineNumbers={false} code={'git restore app.py           # discard edits\ngit restore --staged app.py  # unstage, keep edits'} show={s === 6} delay={0.6} />

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        reset rewinds the branch and rewrites history: local commits only. revert adds an undo commit: safe after a push. restore discards edits you have not committed.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rewind, or cancel forward',
  steps: [
    { caption: 'Commit C on `main` broke something. We will undo it two ways, side by side. Each circle is a commit; the `main` label marks the newest commit on the branch.', duration: 10000 },
    { caption: '**reset** moves the branch label back. `git reset --hard HEAD~1` points `main` at B, one commit before. C is no longer part of `main`: history has been **rewritten**.', duration: 11500 },
    { caption: 'The **mode** says what happens to C\'s changes. `--soft` keeps them staged, ready to commit again. `--mixed`, the default, keeps them in your files. `--hard` throws them away.', duration: 12000 },
    { caption: 'The danger: if C was already **pushed**, teammates have it. To make the server match you need a **force push**, which overwrites shared history and leaves their copies holding a commit that is gone.', duration: 12500 },
    {
      caption: '**revert** goes forward instead. `git revert C` creates a **new commit** R that makes the exact opposite change of C. The `main` label moves on to R.',
      duration: 12000,
      checkpoint: {
        prompt: 'git revert must undo C without rewriting history. What does it do?',
        options: ['Deletes C from history', 'Moves main back to B', 'Adds a new commit that applies the opposite of C\'s change'],
        answer: 2,
        explanation: 'Revert never removes anything: it records a new commit R whose change cancels C. Both C and R stay in history.',
      },
    },
    { caption: 'Nothing was removed, so history only grows. Teammates who already have C simply pull R. That is why revert is the way to undo a **pushed** commit.', duration: 10000 },
    { caption: 'Before anything is committed, use **restore**. `git restore app.py` copies the saved version back over your edits. `git restore --staged app.py` takes a file out of the staging area but keeps your edits.', duration: 12000 },
    { caption: 'The interview answer: reset moves the branch back and rewrites history, so only for unpushed commits. Revert adds an undo commit, safe on shared branches. Restore discards uncommitted edits.', duration: 10500 },
  ],
  Scene,
});

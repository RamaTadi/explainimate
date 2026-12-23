'use client';
import { Box, CodeBlock, Graph, Label, Pointer, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   commits on main info · commits made on feature accent · the merge commit success
 *   a commit being replayed (in flight) warning · abandoned old commits faint, danger when they cause trouble
 * Commit letters stand in for real commit IDs (hashes).
 */

type P = readonly [number, number];
const MAIN_Y = 300;
const FEAT_Y = 460;
const A: P = [140, MAIN_Y];
const B: P = [280, MAIN_Y];
const C: P = [420, MAIN_Y];
const D: P = [420, FEAT_Y];
const E: P = [560, FEAT_Y];
const M: P = [700, MAIN_Y];
const D2: P = [560, MAIN_Y];
const E2: P = [700, MAIN_Y];

const node = (id: string, p: P, tone: Tone, label?: string) => ({ id, x: p[0], y: p[1], tone, label: label ?? id });

const CMD: Record<number, string> = {
  2: 'git switch main\ngit merge feature',
  3: 'git switch main\ngit merge feature',
  4: 'git switch feature\ngit rebase main',
  5: 'git switch feature\ngit rebase main',
  6: 'git switch main\ngit merge feature   # fast-forward',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const graph = s <= 7;
  const merged = s === 2 || s === 3;
  const rebased = s >= 5 && s <= 7;

  const mainAt = c.pick<P>({ 0: B, 1: C, 2: M, 4: C, 6: E2 });
  const featAt = c.pick<P>({ 0: B, 1: E, 5: E2 });
  const oldTone: Tone = s === 7 ? 'danger' : rebased ? 'faint' : 'accent';
  const cmd = CMD[s];

  return (
    <>
      <SceneTitle sub="two ways to combine branches that moved apart">merge vs rebase</SceneTitle>

      {/* shared history */}
      <Graph nodes={[node('A', A, 'info'), node('B', B, 'info')]} edges={[{ from: 'A', to: 'B' }]} show={graph} />

      {/* the diverged work: C on main, D and E on feature */}
      <Graph
        nodes={[node('B', B, 'info'), node('C', C, 'info'), node('D', D, oldTone), node('E', E, oldTone)]}
        edges={[{ from: 'B', to: 'C' }, { from: 'B', to: 'D' }, { from: 'D', to: 'E' }]}
        show={graph && s >= 1}
        delay={s === 1 ? 0.4 : 0}
      />

      {/* merge: one new commit with two parents */}
      <Graph
        nodes={[node('C', C, 'info'), node('E', E, 'accent'), node('M', M, 'success')]}
        edges={[{ from: 'C', to: 'M', tone: 'success' }, { from: 'E', to: 'M', tone: 'success' }]}
        show={merged}
        delay={s === 2 ? 1.2 : 0}
      />
      <Label x={860} y={MAIN_Y} size="sm" tone="success" wrap={220} show={s === 2} delay={1.8}>
        M has two parents: C and E
      </Label>
      <Label x={830} y={FEAT_Y} size="sm" tone="success" wrap={300} show={s === 3} delay={0.4}>
        A to E untouched: the graph shows two lines of work, then a join
      </Label>

      {/* rebase: D and E replayed on top of C */}
      {s === 5 && <Travel key="rd" path={[D, D2]} label="replay D" size="xs" tone="warning" absorb delay={0.3} duration={1.1} />}
      {s === 5 && <Travel key="re" path={[E, E2]} label="replay E" size="xs" tone="warning" absorb delay={1.5} duration={1.1} />}
      <Graph
        nodes={[node('C', C, 'info'), node("D'", D2, 'accent'), node("E'", E2, 'accent')]}
        edges={[{ from: 'C', to: "D'", tone: 'accent' }, { from: "D'", to: "E'", tone: 'accent' }]}
        show={rebased}
        delay={s === 5 ? 1.4 : 0}
      />
      <Label x={860} y={MAIN_Y} size="sm" tone="accent" wrap={220} show={s === 5} delay={2.8}>
        new commits, new IDs
      </Label>
      <Label x={700} y={FEAT_Y} size="xs" tone="faint" wrap={200} show={s === 5 || s === 6} delay={s === 5 ? 2.8 : 0}>
        old D, E abandoned
      </Label>
      <Label x={860} y={MAIN_Y} size="sm" tone="info" wrap={220} show={s === 6} delay={1.2}>
        one straight line, no merge commit
      </Label>

      {/* the golden rule */}
      <Box x={170} y={FEAT_Y + 10} w={260} h={90} label="teammate's repo" sub="already pulled D and E" labelSize="sm" tone="danger" fill="soft" show={s === 7} delay={0.4} glow glowTone="danger" />
      <Label x={500} y={650} size="sm" tone="danger" wrap={900} show={s === 7} delay={1.2}>
        Their next pull meets D, E and D&apos;, E&apos;: two histories, the same changes twice.
      </Label>

      {/* branch labels */}
      <Pointer x={mainAt[0]} y={mainAt[1] - 42} dir="down" label="main" tone="info" show={graph} />
      <Pointer x={featAt[0]} y={featAt[1] + 42} dir="up" label="feature" tone="accent" show={graph} />

      {cmd && <CodeBlock key={cmd} x={200} y={612} w={600} lineH={40} lang="bash" lineNumbers={false} code={cmd} show delay={0.1} />}

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Merge adds one commit with two parents and rewrites nothing. Rebase replays my commits on top as new commits: a straight line, so only for work nobody else has.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Tie together, or replay on top',
  steps: [
    { caption: 'Commits A and B are shared history. Each circle is a **commit**, a saved snapshot; the line joins it to its **parent**, the commit it was made from. You create a branch `feature` at B. Both branch labels point at B.', duration: 11000 },
    { caption: 'Time passes. A teammate adds commit C to `main`; you add D and E to `feature`. The branches have **diverged**: each has work the other lacks. How do you combine them?', duration: 10500 },
    { caption: 'Option one, **merge**. On `main`, `git merge feature` creates a new **merge commit** M with *two* parents, C and E. The `main` label moves to M.', duration: 11500 },
    { caption: 'Nothing that existed was changed: A to E keep their IDs. The graph tells the true story, parallel work and then a join. The cost: many merges make a tangled, non-linear history.', duration: 11000 },
    { caption: 'Rewind to the diverged state and try option two, **rebase**. On `feature`, `git rebase main` will take the commits only `feature` has, D and E, and move them.', duration: 10000 },
    {
      caption: 'Git **replays** each change on top of C. D\' makes the same change as D but has a different parent, so it is a **new commit with a new ID**. The old D and E are abandoned.',
      duration: 13500,
      checkpoint: {
        prompt: 'Rebase moves D and E on top of C. Are the moved commits still the same commits, with the same IDs?',
        options: ['Yes, the same commits, just moved', 'No, new commits with new IDs that make the same changes', 'They are deleted and the changes are lost'],
        answer: 1,
        explanation: 'A commit\'s ID depends on its contents and its parent. D\' has parent C instead of B, so it is a different commit, even though its change is the same as D\'s.',
      },
    },
    { caption: 'Now `main` can **fast-forward**: merging `feature` just slides the `main` label forward to E\'. No merge commit, one straight line of history. That tidy line is why people like rebase.', duration: 11000 },
    { caption: 'The golden rule: **never rebase commits others already have**. A teammate who pulled D and E still has them. Your rewritten D\' and E\' look like different work, so their next pull brings the same changes in twice.', duration: 13000 },
    { caption: 'The interview answer: merge adds a commit with two parents and rewrites nothing, so it suits shared branches. Rebase replays my commits on top as new ones for a linear history, so I only rebase unshared local work.', duration: 11000 },
  ],
  Scene,
});

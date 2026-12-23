'use client';
import { Box, CodeBlock, Graph, Label, Pointer, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   remote repository and origin/main info · your branch main accent · your uncommitted edits warning
 *   commits travelling over the network success · copied commit (cherry-pick) success
 * Commit letters stand in for real commit IDs.
 */

type P = readonly [number, number];
const XS = [110, 220, 330, 440];
const R_Y = 235;
const L_Y = 430;
const ids = ['A', 'B', 'C', 'D'];

const commits = (y: number, n: number, tone: (i: number) => Tone, prefix: string) => ({
  nodes: ids.slice(0, n).map((id, i) => ({ id: prefix + id, label: id, x: XS[i]!, y, tone: tone(i) })),
  edges: ids.slice(1, n).map((id, i) => ({ from: prefix + ids[i]!, to: prefix + id })),
});

const CMD: Record<number, string> = { 2: 'git fetch', 3: 'git pull\n# = fetch + merge', 4: 'git stash', 5: 'git pull\ngit stash pop' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const remoteN = s >= 1 ? 4 : 2;
  const localN = s >= 2 ? 4 : 2;
  const originAt = s >= 2 ? 3 : 1;
  const mainAt = s === 3 || s === 5 ? 3 : 1;
  const remote = commits(R_Y, remoteN, () => 'info', 'r');
  const local = commits(L_Y, localN, (i) => (i <= mainAt ? 'accent' : 'info'), 'l');
  const edits = c.pick<[string, string]>({ 0: ['at commit B', 'match main'], 2: ['still at B', 'fetch left them'], 3: ['now at D', 'teammate work in'], 4: ['clean', 'edits on the shelf'], 5: ['app.py edited', 'edits back, at D'] });
  const edited = s === 5;
  const cmd = CMD[s];

  // cherry-pick scene
  const cp = s === 6;
  const cpNodes = [
    { id: 'A', x: 140, y: 300, tone: 'accent' as Tone },
    { id: 'B', x: 260, y: 300, tone: 'accent' as Tone },
    { id: 'C', x: 380, y: 300, tone: 'accent' as Tone },
    { id: 'X', x: 380, y: 470, tone: 'muted' as Tone },
    { id: 'F', x: 500, y: 470, tone: 'muted' as Tone },
  ];

  return (
    <>
      <SceneTitle sub="moving work between the server, your branch and a shelf">fetch, pull, stash</SceneTitle>

      <Swimlane x={30} y={140} w={620} h={170} title="remote (origin, on a server)" tone="info" show={main} active={s === 1} />
      <Swimlane x={30} y={330} w={620} h={300} title="your clone (laptop)" tone="accent" show={main} active={s === 3 || s === 5} />

      <Graph nodes={remote.nodes} edges={remote.edges} r={30} show={main} />
      <Graph nodes={local.nodes} edges={local.edges} r={30} show={main} />

      {/* a teammate pushes */}
      {s === 1 && <Travel key="push" path={[[560, 120], [440, R_Y - 34]]} label="teammate pushes C, D" size="xs" tone="success" absorb duration={1.2} delay={0.2} />}

      {/* fetch downloads */}
      {s === 2 && <Travel key="fetch" path={[[XS[3]! + 50, R_Y + 20], [XS[3]! + 50, L_Y - 20]]} label="C, D" size="xs" tone="success" absorb duration={1.1} delay={0.3} />}

      {/* branch labels in your clone */}
      <Box x={XS[originAt]!} y={510} w={150} h={40} label="origin/main" labelSize="xs" mono tone="info" fill="soft" show={main} glow={s === 2} glowTone="info" delay={s === 2 ? 1.2 : 0} />
      <Box x={XS[mainAt]!} y={570} w={150} h={40} label="main" labelSize="xs" mono tone="accent" fill="soft" show={main} glow={s === 3 || s === 5} delay={s === 3 || s === 5 ? 1.2 : 0} />
      <Label x={460} y={L_Y} size="xs" tone="faint" show={s === 1} delay={1.2}>
        your clone does not know yet
      </Label>

      {/* working files and the stash */}
      {cmd && <CodeBlock key={cmd} x={680} y={150} w={300} lineH={38} lang="bash" lineNumbers={false} code={cmd} show />}
      <Box x={830} y={380} w={290} h={90} tag="working files" label={edits[0]} sub={edits[1]} labelSize="sm" tone={edited ? 'warning' : 'muted'} fill="soft" show={main} glow={s === 4 || s === 5} glowTone="warning" />
      <Box x={830} y={560} w={290} h={90} tag="stash (a shelf)" label={s === 4 ? 'app.py edits' : 'empty'} labelSize="sm" mono tone={s === 4 ? 'warning' : 'muted'} fill={s === 4 ? 'soft' : 'none'} dashed={s !== 4} show={main && s >= 4} />
      {s === 4 && <Travel key="stash" path={[[830, 425], [830, 515]]} label="edits" size="xs" tone="warning" absorb duration={0.9} delay={0.3} />}
      {s === 5 && <Travel key="pop" path={[[830, 515], [830, 425]]} label="pop" size="xs" tone="warning" absorb duration={0.9} delay={1.6} />}
      <Label x={830} y={480} size="xs" tone="faint" wrap={300} show={s === 2} delay={1.4}>
        main did not move
      </Label>

      {/* cherry-pick */}
      <Graph nodes={cpNodes} edges={[{ from: 'A', to: 'B' }, { from: 'B', to: 'C' }, { from: 'B', to: 'X' }, { from: 'X', to: 'F' }]} show={cp} />
      <Graph nodes={[{ id: 'C', x: 380, y: 300, tone: 'accent' }, { id: "F'", x: 500, y: 300, tone: 'success' }]} edges={[{ from: 'C', to: "F'", tone: 'success' }]} show={cp} delay={1.6} />
      {cp && <Travel key="pick" path={[[500, 470], [500, 300]]} label="copy F" size="xs" tone="success" absorb duration={1} delay={0.5} />}
      <Pointer x={500} y={258} dir="down" label="main" tone="accent" show={cp} delay={1.6} />
      <Pointer x={500} y={512} dir="up" label="other-branch" tone="muted" show={cp} />
      <CodeBlock x={620} y={180} w={340} lineH={38} lang="bash" lineNumbers={false} code={'git switch main\ngit cherry-pick F'} show={cp} />
      <Label x={790} y={420} size="sm" tone="success" wrap={320} show={cp} delay={2.2}>
        F&apos; makes the same change as F; X is not brought along
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        fetch downloads commits and moves only origin/main. pull = fetch + merge into my branch. stash shelves uncommitted edits; stash pop brings them back.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Bring work in, shelve your own',
  steps: [
    { caption: 'The **remote** is the shared copy on a server, named `origin`. Your clone has your branch `main` and a **remote-tracking branch**, `origin/main`: your note of where the remote\'s main was when you last checked.', duration: 12500 },
    { caption: 'A teammate pushes commits C and D to the remote. Nothing arrives on your laptop: Git never syncs by itself, so `origin/main` still says B.', duration: 9500 },
    { caption: '`git fetch` downloads the missing commits and moves **only** `origin/main` to D. Your `main` and your files are untouched, so fetch is always safe: you can look before you take.', duration: 12000 },
    {
      caption: '`git pull` is **fetch, then merge** `origin/main` into your current branch. Here `main` simply moves forward to D and your files now contain the teammate\'s work.',
      duration: 12000,
      checkpoint: {
        prompt: 'After git fetch, main still points at B. What does git pull do that fetch did not?',
        options: ['Downloads commits a second time', 'Merges origin/main into main, updating your branch and files', 'Pushes your commits to the server'],
        answer: 1,
        explanation: 'pull runs fetch and then merges (or rebases) the fetched work into your current branch. That is the part that changes main and your files.',
      },
    },
    { caption: 'Go back to before the pull, but now you have half-done edits in `app.py`. The incoming commits touch that file, so Git refuses to pull. `git stash` moves the edits to a shelf, the **stash**, and your files return to the last commit.', duration: 13500 },
    { caption: 'With clean files the pull succeeds. Then `git stash pop` puts your edits back on top of the new code and empties the shelf. If both changed the same lines, you fix a conflict.', duration: 12000 },
    { caption: 'One more: **cherry-pick** copies a single commit. On `main`, `git cherry-pick F` replays F\'s change as a new commit F\'. Commit X on the other branch is not brought along.', duration: 11500 },
    { caption: 'The interview answer: fetch downloads new commits and only moves `origin/main`, so it is safe. Pull is fetch plus a merge into my branch. Stash shelves uncommitted edits so I can pull, and pop restores them.', duration: 11000 },
  ],
  Scene,
});

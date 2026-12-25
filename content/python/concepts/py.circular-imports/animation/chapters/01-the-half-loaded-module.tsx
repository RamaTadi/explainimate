'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const APP = `from users import greet

def name():
    return "Ada"`;
const USERS = `from app import name

def greet():
    return "Hi " + name()`;
const USERS_FIX = `import app

def greet():
    return "Hi " + app.name()`;

function Scene() {
  const c = useLessonClock();
  const trace = c.during(0, 4);
  const appHl = c.pick<number[]>({ 0: [], 1: [1], 5: [] });
  const appTone = c.at(2) ? 'warning' : 'accent';
  const usersHl = c.pick<number[]>({ 0: [], 3: [1], 5: [] });
  const usersTone = c.at(4) ? 'danger' : 'accent';
  return (
    <>
      <SceneTitle sub="Python caches a module before it finishes running it">Circular imports</SceneTitle>

      {/* the two modules */}
      <CodeBlock x={40} y={160} w={440} title="app.py" code={APP} highlight={appHl} highlightTone={appTone} lineNumbers={false} show={trace} />
      <CodeBlock x={520} y={160} w={440} title="users.py" code={USERS} highlight={usersHl} highlightTone={usersTone} lineNumbers={false} show={trace} />
      <Label x={500} y={450} size="sm" tone="muted" show={c.during(0, 0)}>
        app imports users, and users imports app
      </Label>
      <Label x={500} y={510} size="sm" mono tone="accent" show={c.during(0, 0)}>
        main.py runs:  import app
      </Label>
      <Label x={260} y={428} size="sm" weight={620} tone="warning" show={c.during(2, 3)}>
        paused here, half-loaded
      </Label>

      {/* the cache */}
      <Box x={500} y={620} w={920} h={200} dashed tone="muted" fill="none" tag="cache of loaded modules (sys.modules)" show={c.during(1, 4)} />
      <Box x={260} y={605} w={360} h={90} mono labelSize="sm" label="app" sub={c.at(4) ? 'no name yet' : 'empty so far'} tone={c.during(3, 4) ? 'warning' : 'accent'} fill="soft" glow={c.during(3, 3)} show={c.during(1, 4)} />
      <Box x={740} y={605} w={360} h={90} mono labelSize="sm" label="users" sub="empty so far" tone="accent" fill="soft" show={c.during(2, 4)} />
      <Arrow from={[555, 605]} to={[445, 605]} tone="warning" show={c.during(3, 3)} />
      <Label x={500} y={688} size="sm" weight={620} tone="warning" show={c.during(3, 3)}>
        users asks for app: found in the cache, not run again
      </Label>

      <Box x={500} y={438} w={760} h={76} mono labelSize="sm" label="ImportError: cannot import name 'name'" sub="from partially initialized module 'app'" tone="danger" fill="soft" glow show={c.during(4, 4)} />

      {/* fix 1: a third module */}
      <Box x={250} y={290} w={220} h={70} mono labelSize="sm" label="app.py" show={c.during(5, 5)} />
      <Box x={750} y={290} w={220} h={70} mono labelSize="sm" label="users.py" show={c.during(5, 5)} />
      <Box x={500} y={500} w={260} h={80} mono labelSize="sm" label="names.py" sub="def name()" tone="success" fill="soft" glow show={c.during(5, 5)} />
      <Arrow from={[360, 290]} to={[640, 290]} tone="muted" show={c.during(5, 5)} />
      <Arrow from={[280, 325]} to={[420, 460]} tone="success" show={c.during(5, 5)} />
      <Arrow from={[720, 325]} to={[580, 460]} tone="success" show={c.during(5, 5)} />
      <Label x={500} y={260} size="xs" tone="muted" show={c.during(5, 5)}>
        app imports users
      </Label>
      <Label x={500} y={630} size="sm" weight={620} tone="success" wrap={860} show={c.during(5, 5)}>
        shared code in a third module: arrows go one way, no cycle
      </Label>

      {/* fix 2: look it up later */}
      <CodeBlock x={250} y={190} w={500} title="users.py" code={USERS_FIX} highlight={[1, 4]} highlightTone="success" lineNumbers={false} show={c.at(6)} />
      <Label x={500} y={480} size="sm" weight={620} tone="success" wrap={860} show={c.at(6)}>
        import grabs only the module object; app.name is looked up when greet() is called, after app has finished loading
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={c.at(7)}>
        a cycle is a design signal: two modules lean on each other too much
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The half-loaded module',
  steps: [
    { caption: '`app.py` needs `greet` from `users.py`, and `users.py` needs `name` from `app.py`: a **circular import**. Another file runs `import app`.' },
    { caption: 'Python keeps a **cache of loaded modules**. On `import app` it first puts an **empty** module object for `app` in the cache, then runs `app.py` from the top.', duration: 8500 },
    { caption: 'Line 1 asks for `users`. `app` pauses there, still almost empty. Python caches an empty `users` and starts running `users.py`.', duration: 8000 },
    {
      caption: '`users.py` line 1 asks for `app`. It is already in the cache, so Python does not run it again; that is why there is no endless loop. But `app` is only **half-loaded**: its `def name` line has not run.',
      duration: 9500,
    },
    {
      caption: '`name` does not exist yet, so the import fails: **ImportError**, cannot import name from a *partially initialized* module.',
      duration: 8000,
      checkpoint: {
        prompt: 'users.py asks for name from the half-loaded app. What happens?',
        options: ['It works: app is in the cache', 'Endless loop: app and users import each other forever', 'ImportError: name is not defined in app yet'],
        answer: 2,
        explanation: 'The cache stops the loop, but app has not reached its def name line, so there is no name to import.',
      },
    },
    { caption: '**Fix 1, usually the best**: move the code both need into a third module, `names.py`. Both import from it and neither imports the other, so there is no cycle.', duration: 8500 },
    { caption: '**Fix 2**: look the name up later. `import app` only grabs the module object; `app.name()` inside `greet` is looked up when `greet` is called, after `app` has finished loading.', duration: 9000 },
    { caption: 'A circular import is usually a design signal: two modules depend on each other too much. Fix 2 is a quick patch; fix 1 makes the dependency go one way.' },
  ],
  Scene,
});

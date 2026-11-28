'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const fixed = c.at(3);
  return (
    <>
      <SceneTitle sub="a wrapper should look like what it wraps">Keeping identity: functools.wraps</SceneTitle>
      <CodeBlock x={50} y={140} w={520} size="xs" lineH={34} code={fixed ? `import functools\n\ndef timed(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        ...` : `def timed(func):\n    def wrapper(*args, **kwargs):\n        ...\n    return wrapper`} highlight={fixed ? [4] : []} highlightTone="success" />
      <Table
        x={60}
        y={420}
        colW={[220, 330, 330]}
        rowH={56}
        columns={['attribute', 'without wraps', 'with @wraps(func)']}
        rows={[
          ['__name__', 'wrapper', fixed ? 'load' : '—'],
          ['__doc__', 'None', fixed ? '"Load a file."' : '—'],
          ['__qualname__', 'timed.<locals>.wrapper', fixed ? 'load' : '—'],
          ['__wrapped__', '(missing)', fixed ? '<original load>' : '—'],
        ]}
        highlightCols={fixed ? { 2: 'success' } : { 1: 'danger' }}
        show={c.at(1)}
      />
      <Box x={790} y={250} w={300} h={100} label="help(load)" sub={fixed ? 'shows the real docstring' : 'shows “wrapper(*args, **kwargs)”'} mono labelSize="sm" tone={fixed ? 'success' : 'danger'} fill="soft" show={c.at(2)} />
      <Label x={500} y={720} size="sm" tone="muted" show={c.at(5)}>
        inspect.signature(load) follows __wrapped__ to report (path)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keeping identity: functools.wraps',
  steps: [
    { caption: 'There is a cost to rebinding. After decoration, `load` **is** `wrapper` — so it carries `wrapper`’s metadata, not `load`’s.' },
    { caption: '`load.__name__` is `"wrapper"`, the docstring is gone, `__qualname__` reads `timed.<locals>.wrapper`. Logs, tracebacks and metrics all report the wrong name.' },
    { caption: 'Tooling suffers too: `help(load)` shows the wrapper’s generic `(*args, **kwargs)`, and frameworks that register functions by name can collide.' },
    {
      caption: 'The fix is one line: decorate `wrapper` with `@functools.wraps(func)`.',
      checkpoint: {
        prompt: 'What does `functools.wraps(func)` do to `wrapper`?',
        options: ['Makes wrapper call func faster', 'Copies func’s name, docstring, module, qualname etc. onto wrapper and sets `wrapper.__wrapped__ = func`', 'Replaces wrapper with func'],
        answer: 1,
        explanation: 'It is `functools.update_wrapper` as a decorator: copies identity attributes, merges `__dict__`, and records the original in `__wrapped__`.',
      },
    },
    { caption: 'It copies `__module__`, `__name__`, `__qualname__`, `__doc__` (and in 3.12 `__type_params__`), updates `__dict__`, and sets **`__wrapped__`** to the original function.' },
    { caption: '`__wrapped__` lets `inspect.signature` report the real parameters and lets you reach the undecorated function — handy in tests. Rule: **every wrapper gets `@functools.wraps`**.' },
  ],
  Scene,
});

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
        columns={['', 'without wraps', 'with @wraps(func)']}
        rows={[
          ['__name__', 'wrapper', fixed ? 'load' : '—'],
          ['__doc__', 'None', fixed ? '"Load a file."' : '—'],
        ]}
        highlightCols={fixed ? { 2: 'success' } : { 1: 'danger' }}
        show={c.at(1)}
      />
      <Box x={790} y={250} w={300} h={100} label="help(load)" sub={fixed ? 'shows the real docstring' : 'shows “wrapper(*args, **kwargs)”'} mono labelSize="sm" tone={fixed ? 'success' : 'danger'} fill="soft" show={c.at(2)} />
    </>
  );
}

export default defineChapter({
  title: 'Keeping identity: functools.wraps',
  steps: [
    { caption: 'There is a cost to rebinding. After decoration, `load` **is** `wrapper`, so it carries `wrapper`’s name and docstring, not `load`’s.' },
    { caption: '`load.__name__` is `"wrapper"` and the docstring is gone. Logs and error messages report the wrong name.' },
    { caption: '`help(load)` shows the wrapper’s generic `(*args, **kwargs)` instead of the real parameters.' },
    {
      caption: 'The fix is one line: decorate `wrapper` with `@functools.wraps(func)`.',
      checkpoint: {
        prompt: 'What does `functools.wraps(func)` do to `wrapper`?',
        options: ['Makes wrapper call func faster', 'Copies func’s name and docstring onto wrapper', 'Replaces wrapper with func'],
        answer: 1,
        explanation: 'The wrapper still does the work, but it now carries the original function’s name and docstring.',
      },
    },
    { caption: 'It copies the original’s name and docstring onto the wrapper, and remembers the original function, so `help()` shows the real parameters again.' },
    { caption: 'Rule: **every wrapper gets `@functools.wraps(func)`**. It costs one line and keeps the decorated function looking like itself.' },
  ],
  Scene,
});

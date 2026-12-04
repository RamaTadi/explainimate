'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const sides = c.during(0, 5);
  const appended = c.at(5);
  const leftList = appended ? '[1, 2, 3, 4]' : '[1, 2, 3]';
  const copyList = appended ? '[1, 2, 3, 4]' : '[1, 2, 3]';
  return (
    <>
      <SceneTitle sub="assignment never copies">Alias or copy?</SceneTitle>

      {/* left: alias */}
      <Label x={250} y={175} size="md" mono weight={620} tone={c.during(1, 1) ? 'accent' : 'ink'} show={sides}>
        {c.at(4) ? 'b.append(4)' : c.at(1) ? 'b = a' : 'a = [1, 2, 3]'}
      </Label>
      <Label x={250} y={225} size="sm" tone="muted" show={sides && c.at(1)}>
        alias: a second name
      </Label>
      <Box x={90} y={320} w={80} h={64} mono label="a" show={sides} />
      <Box x={90} y={450} w={80} h={64} mono label="b" tone={c.during(1, 1) || c.during(4, 5) ? 'accent' : 'ink'} show={sides && c.at(1)} />
      <Box x={330} y={385} w={260} h={90} mono label={leftList} tag="list" tone={c.during(5, 5) ? 'danger' : 'ink'} fill={c.during(5, 5) ? 'soft' : 'surface'} glow={c.during(5, 5)} show={sides} />
      <Arrow from={[130, 320]} to={[200, 370]} show={sides} trim={[0, 4]} />
      <Arrow from={[130, 450]} to={[200, 400]} tone="accent" show={sides && c.at(1)} trim={[0, 4]} />

      {/* right: copy */}
      <Label x={750} y={175} size="md" mono weight={620} tone={c.during(2, 2) ? 'success' : 'ink'} show={sides}>
        {c.at(4) ? 'c.append(4)' : c.at(2) ? 'c = a.copy()' : 'a = [1, 2, 3]'}
      </Label>
      <Label x={750} y={225} size="sm" tone="muted" show={sides && c.at(2)}>
        copy: a second list
      </Label>
      <Box x={590} y={320} w={80} h={64} mono label="a" show={sides} />
      <Box x={590} y={470} w={80} h={64} mono label="c" tone={c.during(2, 2) || c.during(4, 5) ? 'success' : 'ink'} show={sides && c.at(2)} />
      <Box x={830} y={320} w={240} h={80} mono label="[1, 2, 3]" tag="list" show={sides} />
      <Box x={830} y={470} w={240} h={80} mono label={copyList} tag="new list" tone="success" fill={c.during(2, 2) || c.during(5, 5) ? 'soft' : 'surface'} glow={c.during(2, 2)} show={sides && c.at(2)} />
      <Arrow from={[630, 320]} to={[710, 320]} show={sides} trim={[0, 4]} />
      <Arrow from={[630, 470]} to={[710, 470]} tone="success" show={sides && c.at(2)} trim={[0, 4]} />

      <Box x={500} y={385} w={4} h={330} tone="faint" fill="solid" radius={2} show={sides} />

      {/* is checks */}
      <Label x={250} y={600} size="sm" mono tone="accent" show={c.during(3, 3)}>
        {'a is b  →  True'}
      </Label>
      <Label x={750} y={600} size="sm" mono tone="success" show={c.during(3, 3)}>
        {'a is c  →  False'}
      </Label>
      <Label x={750} y={645} size="sm" mono tone="muted" show={c.during(3, 3)}>
        {'a == c  →  True'}
      </Label>
      <Label x={250} y={600} size="sm" weight={620} tone="danger" wrap={420} show={c.during(5, 5)}>
        one list: the change shows through a too
      </Label>
      <Label x={750} y={600} size="sm" weight={620} tone="success" wrap={420} show={c.during(5, 5)}>
        two lists: a is untouched
      </Label>

      {/* how to copy */}
      <Table
        columns={['to copy a…', 'write any of']}
        rows={[
          ['list', 'a.copy()   list(a)   a[:]'],
          ['dict', 'd.copy()   dict(d)'],
        ]}
        x={110}
        y={210}
        colW={[220, 560]}
        rowH={70}
        show={c.at(6)}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={c.at(6)}>
        each builds a NEW outer container holding the same items
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="warning" wrap={820} show={c.at(7)}>
        shallow: nested lists inside are still shared (its own lesson)
      </Label>
      <Label x={500} y={640} size="md" weight={620} tone="accent" wrap={860} show={c.at(8)}>
        copy before you change data someone passed you
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Alias or copy?',
  steps: [
    { caption: 'Two experiments side by side. Each starts with `a = [1, 2, 3]`: the name `a` points at one list object.' },
    { caption: 'Left: `b = a`. No new list appears. `b` is an **alias**, a second name stuck on the **same** list.' },
    { caption: 'Right: `c = a.copy()`. This builds a **second list object** with the same items, and `c` points at it.' },
    { caption: '`is` asks "same object?". On the left, `a is b` is `True`. On the right, `a is c` is `False`, yet `a == c` is `True`: same items, different boxes.', duration: 8000 },
    {
      caption: 'Now append 4 through the second name on each side: `b.append(4)` and `c.append(4)`.',
      checkpoint: {
        prompt: 'After the appends, which side\'s `a` shows [1, 2, 3, 4]?',
        options: ['Left only (the alias)', 'Right only (the copy)', 'Both', 'Neither'],
        answer: 0,
        explanation: 'On the left there is only one list, so appending through b changes what a sees. On the right, c has its own list, so a is untouched.',
      },
    },
    { caption: 'Left: one list, so the change shows through `a` too. Right: only the new list grew; `a` still shows `[1, 2, 3]`. That is the whole difference.', duration: 7500 },
    { caption: 'Ways to copy: for a list, `a.copy()`, `list(a)` or `a[:]`; for a dict, `d.copy()` or `dict(d)`. Each one builds a **new** outer container holding the same items.' },
    { caption: 'One limit: the copy is new on the outside only. If the list holds other lists, both copies still share those inner lists. That is a **shallow copy**; deep copies have their own lesson.' },
    { caption: 'The rule: assignment never copies. When you need to change a list or dict that someone else passed you, copy it first so their data stays as they left it.' },
  ],
  Scene,
});

'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = [1, 2, 3]
b = a
b.append(4)
print(a)
c = a.copy()
c.append(5)`;

function Scene() {
  const c = useLessonClock();
  const listVal = c.at(2) ? '[1, 2, 3, 4]' : '[1, 2, 3]';
  const copyVal = c.at(5) ? '[1, 2, 3, 4, 5]' : '[1, 2, 3, 4]';
  const vars = [
    { name: 'a', ref: 'l1', tone: c.during(3, 3) ? ('accent' as const) : undefined },
    ...(c.at(1) ? [{ name: 'b', ref: 'l1', tone: c.during(1, 2) ? ('accent' as const) : undefined }] : []),
    ...(c.at(4) ? [{ name: 'c', ref: 'l2', tone: c.during(4, 5) ? ('accent' as const) : undefined }] : []),
  ];
  const objects = [
    { id: 'l1', x: 730, y: 490, type: 'list', value: listVal, w: 280, tone: c.during(2, 3) ? ('accent' as const) : undefined },
    ...(c.at(4) ? [{ id: 'l2', x: 730, y: 640, type: 'list', value: copyVal, w: 300, tone: c.during(4, 5) ? ('success' as const) : undefined }] : []),
  ];
  return (
    <>
      <SceneTitle sub="two names, one object">Aliasing and copies</SceneTitle>
      <CodeBlock x={40} y={130} w={380} lineH={38} code={CODE} highlight={c.pick({ 0: [1], 1: [2], 2: [3], 3: [4], 4: [5], 5: [6], 6: [] })} focus={!c.at(6)} lineNumbers={false} />
      <Memory top={450} frameW={240} frames={[{ id: 'g', name: 'names', vars }]} objects={objects} />

      <Label x={730} y={190} size="md" weight={620} tone="accent" wrap={460} show={c.during(1, 1)}>
        b is an alias: a second name for the same list
      </Label>
      <Label x={730} y={190} size="md" mono weight={620} tone="accent" show={c.during(3, 3)}>
        [1, 2, 3, 4]
      </Label>
      <Label x={730} y={250} size="sm" mono tone="muted" show={c.during(3, 3)}>
        a is b  →  True
      </Label>
      <Label x={730} y={190} size="md" weight={620} tone="success" wrap={460} show={c.during(4, 4)}>
        .copy() builds a NEW list
      </Label>
      <Label x={730} y={190} size="md" weight={620} tone="success" wrap={460} show={c.during(5, 5)}>
        only c changed; a is untouched
      </Label>
      <Label x={730} y={250} size="sm" mono tone="muted" show={c.during(5, 5)}>
        a is c  →  False
      </Label>
      <Label x={730} y={180} size="sm" mono show={c.at(6)}>
        {'a.copy()    list(a)    a[:]'}
      </Label>
      <Label x={730} y={240} size="sm" tone="muted" wrap={480} show={c.at(6)}>
        three ways to get a new list with the same items
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two names, one list',
  steps: [
    { caption: '`a = [1, 2, 3]` creates a list object and attaches the name `a` to it.' },
    { caption: '`b = a` does **not** copy the list. It attaches a second name to the same object. `b` is an **alias**: another name for the same thing.' },
    {
      caption: '`b.append(4)` follows `b` to the list and changes it. There is only one list.',
      checkpoint: {
        prompt: 'Next line: print(a). What does it show?',
        options: ['[1, 2, 3]', '[1, 2, 3, 4]', 'An error'],
        answer: 1,
        explanation: 'a and b are two names for one list. The append through b changed that list, so a shows it too.',
      },
    },
    { caption: '`print(a)` shows `[1, 2, 3, 4]`. "Why did changing `b` change `a`?" Because there was never a second list. `a is b` confirms it: same object.', duration: 7500 },
    { caption: 'To get an independent list, ask for a **copy**: `c = a.copy()` builds a **new** list object with the same items and attaches `c` to it.' },
    { caption: '`c.append(5)` changes only the new list. `a` is untouched, and `a is c` is `False`: two names, two objects.' },
    { caption: '`a.copy()`, `list(a)` and `a[:]` all make a new list. Sharing is only risky for **mutable** objects like lists, dicts and sets; numbers and strings cannot change, so aliases of them never surprise you. When a value changes "by itself", look for a second name.', duration: 9500 },
  ],
  Scene,
});

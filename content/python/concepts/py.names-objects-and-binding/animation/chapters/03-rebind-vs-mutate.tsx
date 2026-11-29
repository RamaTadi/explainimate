'use client';
import { CodeBlock, Label, Memory, SceneTitle, Split, defineChapter, useLessonClock, type MemObject } from '@/lesson';

const CODE = `nums = [1, 2]
alias = nums
nums = nums + [3]   # rebind
alias.append(9)     # mutate
print(nums, alias)`;

const REBIND = ['x = …', 'x += … (immutable x)', 'for x in …', 'def x(): …', 'class x: …', 'import x', 'with … as x', 'del x  (unbind)'];
const MUTATE = ['x.append(…)', 'x[i] = …', 'x.attr = …', 'del x[i]', 'x += … (list, dict, set)', 'x.update(…), x.sort()'];

function Scene() {
  const c = useLessonClock();
  const table = c.at(6);
  const v1 = c.at(4) ? '[1, 2, 9]' : '[1, 2]';
  const objs: MemObject[] = [{ id: 'l1', x: 760, y: 330, type: 'list', value: v1, w: 260, tone: c.during(4, 5) ? 'accent' : undefined }];
  if (c.at(2)) objs.push({ id: 'l2', x: 760, y: 560, type: 'list', value: '[1, 2, 3]', w: 260, tone: c.during(2, 3) ? 'info' : undefined });
  return (
    <>
      <SceneTitle sub="two operations that look alike">Rebinding vs mutating</SceneTitle>
      {!table && (
        <>
          <CodeBlock x={60} y={140} w={480} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [], 1: [1, 2], 2: [3], 4: [4], 5: [5] })} focus={c.at(1)} />
          <Memory
            top={420}
            frameW={260}
            frames={[{ id: 'g', name: 'module globals', vars: [{ name: 'nums', ref: c.at(2) ? 'l2' : 'l1', tone: c.during(2, 3) ? 'info' : undefined }, { name: 'alias', ref: 'l1', tone: c.during(4, 4) ? 'accent' : undefined }] }]}
            objects={c.at(1) ? objs : []}
          />
          <Label x={760} y={210} size="sm" tone="info" show={c.during(2, 3)} wrap={360}>
            rebind: one name’s arrow moves
          </Label>
          <Label x={760} y={210} size="sm" tone="accent" show={c.during(4, 4)} wrap={360}>
            mutate: the object changes in place
          </Label>
          <Label x={760} y={680} size="sm" mono tone="muted" show={c.at(5)}>
            [1, 2, 3] [1, 2, 9]
          </Label>
        </>
      )}
      {table && (
        <Split
          y={140}
          h={560}
          leftTitle="REBINDS A NAME"
          rightTitle="MUTATES AN OBJECT"
          leftTone="info"
          rightTone="accent"
          left={
            <>
              {REBIND.map((s, i) => (
                <Label key={s} x={28} y={92 + i * 54} anchor="start" size="sm" mono tone={c.at(7) && i > 0 ? 'muted' : 'ink'} delay={i * 0.05}>
                  {s}
                </Label>
              ))}
            </>
          }
          right={
            <>
              {MUTATE.map((s, i) => (
                <Label key={s} x={28} y={92 + i * 54} anchor="start" size="sm" mono tone={c.at(7) && (i === 1 || i === 2) ? 'accent' : 'ink'} delay={i * 0.05}>
                  {s}
                </Label>
              ))}
              <Label x={28} y={480} anchor="start" size="xs" tone="muted" show={c.at(7)} wrap={400}>
                x[i] = v calls type(x).__setitem__; x.attr = v calls __setattr__. Both change x.
              </Label>
            </>
          }
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'Rebinding vs mutating',
  steps: [
    { caption: 'There are exactly two ways to “change a variable” in Python, and they behave very differently. You can **rebind** the name to another object, or **mutate** the object the name refers to.' },
    { caption: '`nums = [1, 2]` and `alias = nums`. One list, two names, as before.' },
    { caption: '`nums = nums + [3]`. The `+` operator never changes its operands. It builds a **new** list `[1, 2, 3]`, and `=` rebinds `nums` to it.' },
    { caption: 'Only the `nums` arrow moved. `alias` still refers to the original `[1, 2]`. Rebinding a name never affects any other name.' },
    {
      caption: '`alias.append(9)` mutates the object `alias` refers to, which is the original list. It becomes `[1, 2, 9]`. Every name or container that refers to it would see the change.',
      checkpoint: {
        prompt: 'After `nums = nums + [3]` then `alias.append(9)`, what does `print(nums, alias)` show?',
        options: ['`[1, 2, 3, 9] [1, 2, 3, 9]`', '`[1, 2, 3] [1, 2, 9]`', '`[1, 2, 9] [1, 2, 9]`'],
        answer: 1,
        explanation: 'The rebind gave `nums` its own new list, so the later mutation through `alias` only touches the original.',
      },
    },
    { caption: '`[1, 2, 3] [1, 2, 9]`. Two separate lists now. To predict any aliasing bug, ask of each line: **does it move an arrow, or change an object?**', duration: 7500 },
    { caption: 'Here is the sorting rule. Statements that **bind a name** move arrows: plain `=`, `for` targets, `def`, `class`, `import`, `with … as`, and `del name`, which removes the binding. Method calls and item or attribute assignment **mutate**.' },
    {
      caption: 'The trap is the right column. `x[i] = v` and `x.attr = v` contain an `=`, but no name is rebound. They call `__setitem__` and `__setattr__` on the object `x` refers to, so they **mutate** it. Only a bare name on the left of `=` rebinds.',
      duration: 9500,
    },
  ],
  Scene,
});

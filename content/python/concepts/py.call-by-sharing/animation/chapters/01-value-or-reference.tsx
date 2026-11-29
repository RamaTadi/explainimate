'use client';
import { CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def add(lst):
    lst.append(4)

def reset(lst):
    lst = []

nums = [1, 2, 3]
add(nums)
reset(nums)
print(nums)   # ?`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="the classic interview question, answered with a mechanism">By value or by reference?</SceneTitle>
      <CodeBlock x={60} y={140} w={440} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [], 1: [1, 2], 2: [4, 5], 3: [10], 4: [] })} focus={c.during(1, 3)} />
      <Split
        x={520}
        y={140}
        w={460}
        h={360}
        show={c.at(4)}
        leftTitle="BY VALUE"
        rightTitle="BY REFERENCE"
        leftTone="danger"
        rightTone="danger"
        left={
          <>
            <Label x={100} y={120} size="sm" wrap={170} tone="muted">
              add gets a copy
            </Label>
            <Label x={100} y={200} size="sm" mono tone="danger">
              [1, 2, 3]
            </Label>
            <Label x={100} y={290} size="xs" wrap={170} tone="muted">
              misses the append
            </Label>
          </>
        }
        right={
          <>
            <Label x={100} y={120} size="sm" wrap={170} tone="muted">
              reset clears nums
            </Label>
            <Label x={100} y={200} size="sm" mono tone="danger">
              []
            </Label>
            <Label x={100} y={290} size="xs" wrap={170} tone="muted">
              wrong too
            </Label>
          </>
        }
      />
      <Label x={750} y={575} size="lg" mono tone="accent" show={c.at(4)}>
        [1, 2, 3, 4]
      </Label>
      <Label x={750} y={640} size="sm" tone="muted" show={c.at(5)} wrap={420}>
        Python does neither. It does call-by-sharing.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'By value or by reference?',
  steps: [
    { caption: '“Does Python pass arguments by value or by reference?” is one of the most common Python interview questions. Here is a program that settles it.' },
    { caption: '`add` appends to its parameter.' },
    { caption: '`reset` assigns a brand-new empty list to its parameter.' },
    {
      caption: 'We call both on `nums`, then print it. Predict before reading on.',
      checkpoint: {
        prompt: 'After `add(nums)` and `reset(nums)`, what does `print(nums)` show?',
        options: ['`[1, 2, 3]`', '`[1, 2, 3, 4]`', '`[]`'],
        answer: 1,
        explanation: '`add` mutated the caller’s list, so the change is visible. `reset` only rebound its own local name, so the caller is unaffected.',
      },
    },
    { caption: 'It prints `[1, 2, 3, 4]`. Pure **pass-by-value** would give `add` a copy, so the append would be lost. Pure **pass-by-reference**, as in C++ `&`, would let `reset` replace the caller’s variable, giving `[]`. **Both models are wrong.**', duration: 11000 },
    {
      caption: 'Python uses a third model, called **call-by-sharing** (also “pass by object reference” or “pass by assignment”). The next chapter shows exactly what happens at the call.',
      notes: 'The term “call by sharing” comes from Barbara Liskov’s CLU (1974). The Python docs FAQ calls it “arguments are passed by assignment”.',
    },
  ],
  Scene,
});

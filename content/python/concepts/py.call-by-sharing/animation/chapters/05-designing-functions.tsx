'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def sort_scores(scores):     # mutates, returns None
    scores.sort()

def sorted_scores(scores):   # returns a new list
    return sorted(scores)

def with_zero(items):        # defensive copy
    items = list(items)      # rebind to a copy
    items.append(0)
    return items`;

function Scene() {
  const c = useLessonClock();
  const final = c.at(7);
  return (
    <>
      <SceneTitle sub="say which kind of function you are writing">Designing functions, and the answer</SceneTitle>
      {!final && (
        <>
          <CodeBlock
            x={60}
            y={140}
            w={720}
            size="xs"
            lineH={34}
            code={CODE}
            highlight={c.pick({ 0: [], 1: [1, 2], 2: [4, 5], 3: [], 4: [7, 8, 9, 10], 6: [] })}
            highlightTone={c.during(4, 4) ? 'success' : 'accent'}
            focus={c.during(1, 4)}
          />
          <Label x={500} y={560} size="md" mono tone="danger" show={c.during(3, 3)}>
            result = nums.sort()   # result is None
          </Label>
          <Label x={500} y={560} size="sm" tone="muted" show={c.during(5, 6)} wrap={860}>
            Need several results? Return a tuple: lo, hi = bounds(xs). Python has no “out” parameters.
          </Label>
          <Label x={500} y={630} size="sm" tone="muted" show={c.during(6, 6)} wrap={860}>
            And never use a mutable default (def f(x=[])): that object is shared by every call.
          </Label>
        </>
      )}
      {final && (
        <Box x={500} y={400} w={880} h={240} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “Python passes arguments by assignment, often called call-by-sharing. The parameter becomes a new name for the caller’s object. Mutating that object is visible to the caller; rebinding the parameter is not. It is the same for every type.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Designing functions, and the answer',
  steps: [
    { caption: 'Since functions can mutate their arguments, a good function makes its contract obvious. The standard library follows a clear convention, and your code should too.' },
    { caption: '**Mutate in place and return `None`**, like `list.sort()`. The `None` return is deliberate: it tells callers that no new object was made and that their object changed.' },
    { caption: '**Leave the argument alone and return a new object**, like `sorted()`. The caller decides whether to rebind: `scores = sorted_scores(scores)`.' },
    {
      caption: 'Mixing the two styles causes bugs. What does `result = nums.sort()` give you?',
      checkpoint: {
        prompt: '`nums = [3, 1, 2]; result = nums.sort()`. What is `result`?',
        options: ['`[1, 2, 3]`', '`None`', '`[3, 1, 2]`'],
        answer: 1,
        explanation: '`list.sort` mutates in place and returns `None`. Use `sorted(nums)` if you want a new sorted list.',
      },
    },
    { caption: 'When a function must not change the caller’s data but needs to work on it, take a **defensive copy** and rebind the local name to it: `items = list(items)`. That copy is shallow, which is the subject of the copying lesson.' },
    { caption: 'Need several results back? Return a tuple and let the caller unpack it, as in `lo, hi = bounds(xs)`. Python has no out-parameters, because a callee can never rebind the caller’s names.' },
    {
      caption: 'One more consequence: a mutable **default** value is a single object bound to the parameter on every call that omits the argument. Mutating it leaks state between calls (see the mutable-default-args lesson).',
      notes: 'The same call-by-sharing rule explains it: the default object is created once at def time and the parameter is bound to it each time.',
    },
    {
      caption: 'The interview answer. Name the mechanism, then give the consequence for mutation and for rebinding, and finish with “for every type”, which pre-empts the by-value myth.',
      duration: 10000,
    },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE_MM = `def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([4, 1, 9])`;
const CODE_PD = `def show_double(x):
    print(x * 2)

y = show_double(5) + 1`;
const CODE_SIGN = `def sign(n):
    if n < 0:
        return "negative"
    return "not negative"`;

function Scene() {
  const c = useLessonClock();
  const tuplePart = c.during(0, 3);
  const printPart = c.during(4, 5);
  const signPart = c.at(6);
  const code = signPart ? CODE_SIGN : printPart ? CODE_PD : CODE_MM;
  return (
    <>
      <SceneTitle sub="one object comes back; a comma makes it a tuple">return</SceneTitle>
      <CodeBlock x={40} y={140} w={560} lineH={42} code={code} highlight={c.pick({ 0: [2], 2: [4], 4: [2], 5: [4], 6: [2, 3], 7: [4] })} highlightTone={c.during(5, 5) ? 'danger' : 'accent'} focus lineNumbers={false} />

      {/* tuple travels back */}
      <Label x={800} y={200} size="sm" tone="muted" show={tuplePart}>
        the function returns ONE object
      </Label>
      <Box x={800} y={290} w={240} h={90} tag="tuple" tone="accent" fill="soft" glow={c.during(1, 1)} show={tuplePart && c.at(0)}>
        <Cells values={[1, 9]} x={-75} y={0} cell={62} gap={26} indices={false} highlight={c.at(2) ? { 0: 'success', 1: 'success' } : {}} />
      </Box>
      <Arrow from={[740, 345]} to={[600, 470]} tone="success" show={c.during(2, 3)} />
      <Arrow from={[860, 345]} to={[760, 470]} tone="success" show={c.during(2, 3)} />
      <Box x={580} y={520} w={130} h={70} mono label="lo = 1" tone="success" fill="soft" show={c.during(2, 3)} />
      <Box x={780} y={520} w={130} h={70} mono label="hi = 9" tone="success" fill="soft" show={c.during(2, 3)} />
      <Label x={500} y={640} size="sm" mono tone="muted" show={c.during(1, 1)}>
        {'r = min_max([4, 1, 9])   →   r is (1, 9)'}
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={c.during(3, 3)}>
        names must match the item count, or ValueError
      </Label>

      {/* print vs return */}
      <Label x={800} y={200} size="md" mono tone="ink" show={printPart}>
        screen: 10
      </Label>
      <Box x={800} y={300} w={240} h={90} mono label="None" tag="returned" tone="danger" fill="soft" show={printPart} />
      <Label x={500} y={500} size="sm" mono weight={620} tone="danger" wrap={900} show={c.during(5, 5)}>
        {"TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'"}
      </Label>
      <Label x={500} y={570} size="sm" weight={620} tone="success" show={c.during(5, 5)}>
        {'fix: return x * 2, and let the caller print'}
      </Label>

      {/* early return */}
      <Label x={500} y={420} size="md" mono tone="accent" show={c.during(6, 6)}>
        {'sign(-3)  →  "negative"   (line 4 never runs)'}
      </Label>
      <Label x={500} y={420} size="md" weight={620} tone="accent" wrap={880} show={c.at(7)}>
        compute and return; let the caller print
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={880} show={c.at(7)}>
        {'easy to test: min_max([4, 1, 9]) == (1, 9)'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One tuple back',
  steps: [
    { caption: '`return min(nums), max(nums)` looks like it returns two values. But a function always returns exactly **one** object.' },
    { caption: 'The comma builds a **tuple**. So `min_max([4, 1, 9])` hands back one object: `(1, 9)`. Store it in one name and you get the tuple.' },
    {
      caption: 'The calling line writes `lo, hi = min_max([4, 1, 9])`.',
      checkpoint: {
        prompt: 'What are lo and hi?',
        options: ['lo = (1, 9), hi is empty', 'lo = 1, hi = 9', 'An error: two names, one value'],
        answer: 1,
        explanation: 'The one returned object is a tuple, and the assignment unpacks it: first item to lo, second to hi.',
      },
    },
    { caption: 'The assignment **unpacks** the tuple: first item to `lo`, second to `hi`. The number of names must match the number of items, or Python raises `ValueError`.' },
    { caption: '`print` and `return` are different. `show_double(5)` prints 10 on the screen for a person, but it has no `return`, so it hands back `None`.' },
    { caption: '`show_double(5) + 1` becomes `None + 1`, a `TypeError`. The fix: `return x * 2` and let the caller decide whether to print.', duration: 7500 },
    { caption: '`return` also **ends** the function at once. `sign(-3)` returns "negative" on line 3, and line 4 never runs. That is an **early return**: handle the special case, then leave.' },
    { caption: 'Rule of thumb: functions that compute something return it, and the caller prints. That keeps them reusable and testable: `min_max([4, 1, 9]) == (1, 9)`.' },
  ],
  Scene,
});

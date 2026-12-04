'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE_A = `a = [[1, 2], [3]]
c = a.copy()
a[0].append(9)
print(c)`;
const CODE_B = `a = [[1, 2], [3]]
d = copy.deepcopy(a)
a[0].append(9)
print(d)`;

function Scene() {
  const c = useLessonClock();
  const deep = c.at(5);
  const summary = c.at(7);
  const mutated = deep ? c.at(6) : c.at(4);
  const i1 = mutated ? '[1, 2, 9]' : '[1, 2]';
  const hasA = c.at(1);
  const hasCopy = deep ? c.at(5) : c.at(2);
  const copyName = deep ? 'd' : 'c';
  return (
    <>
      <SceneTitle sub="a copy of a list that contains lists">Shallow vs deep copy</SceneTitle>
      {!summary && (
        <>
          <CodeBlock key={deep ? 'b' : 'a'} x={60} y={130} w={480} code={deep ? CODE_B : CODE_A} highlight={deep ? c.pick({ 5: [2], 6: [3] }) : c.pick({ 0: [], 1: [1], 2: [2], 3: [3], 4: [3] })} focus={c.at(1)} />

          <Box x={90} y={450} w={100} h={60} label="a" mono tone="ink" show={hasA} />
          <Arrow from={[142, 450]} to={[240, 450]} show={hasA} trim={0} />
          <Box x={330} y={450} w={170} h={64} label="outer" sub="2 references" tone="ink" show={hasA} />
          <Arrow from={[415, 440]} to={[595, 425]} show={hasA} trim={[0, 4]} />
          <Arrow from={[415, 460]} to={[595, 545]} show={hasA} trim={[0, 4]} />
          <Box x={700} y={420} w={200} h={62} tag="inner list 1" label={i1} mono tone={mutated ? 'accent' : 'ink'} fill={mutated ? 'soft' : 'surface'} glow={mutated && (deep ? c.during(6, 6) : c.during(4, 4))} show={hasA} />
          <Box x={700} y={540} w={200} h={62} tag="inner list 2" label="[3]" mono tone="ink" show={hasA} />

          <Box x={90} y={630} w={100} h={60} label={copyName} mono tone="ink" show={hasCopy} />
          <Arrow from={[142, 630]} to={[240, 630]} show={hasCopy} trim={0} />
          <Box x={330} y={630} w={170} h={64} label="outer" sub={deep ? 'new copy' : 'new copy'} tone="info" show={hasCopy} />
          {!deep && (
            <>
              <Arrow from={[415, 618]} to={[605, 440]} bend={-0.18} tone="info" show={c.at(2)} trim={[0, 4]} />
              <Arrow from={[415, 640]} to={[605, 548]} tone="info" show={c.at(2)} trim={[0, 4]} />
            </>
          )}
          {deep && (
            <>
              <Arrow from={[415, 625]} to={[625, 620]} tone="info" show trim={[0, 4]} />
              <Arrow from={[415, 645]} to={[625, 700]} tone="info" show trim={[0, 4]} />
              <Box x={740} y={625} w={200} h={54} tag="its own copy" label="[1, 2]" mono tone="info" show />
              <Box x={740} y={700} w={200} h={54} tag="its own copy" label="[3]" mono tone="info" show />
            </>
          )}
          <Label x={760} y={250} size="md" weight={620} tone="danger" wrap={380} show={!deep && c.at(4)}>
            the inner list is shared, so c changed too
          </Label>
          <Label x={760} y={250} size="md" weight={620} tone="success" wrap={380} show={deep && c.at(6)}>
            d is fully independent
          </Label>
          <Label x={760} y={250} size="sm" tone="muted" wrap={380} show={!deep && c.during(2, 3)}>
            shallow: new outer list, same inner lists
          </Label>
          <Label x={760} y={250} size="sm" tone="muted" wrap={380} show={c.during(5, 5)}>
            deep: copies the inner lists too
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={290} y={260} size="md" weight={650} tone="info">
            SHALLOW
          </Label>
          <Label x={290} y={330} size="sm" tone="muted" wrap={400}>
            new container, same items inside. Fine for flat data
          </Label>
          <Label x={290} y={400} size="sm" mono tone="ink">
            a.copy()  list(a)  a[:]
          </Label>
          <Label x={710} y={260} size="md" weight={650} tone="success">
            DEEP
          </Label>
          <Label x={710} y={330} size="sm" tone="muted" wrap={400}>
            copies every nested level. Needed for nested data you will change
          </Label>
          <Label x={710} y={400} size="sm" mono tone="ink">
            copy.deepcopy(a)
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Shallow vs deep copy',
  steps: [
    { caption: 'Copying a list can mean two things. We will copy a **list of lists** both ways, and see what is still shared.' },
    { caption: '`a` is an outer list. It holds two **references** (arrows) to two inner lists.', duration: 6500 },
    { caption: '`c = a.copy()` is a **shallow copy**: it builds a new outer list, but fills it with the same references. The inner lists are not copied.', duration: 8000 },
    {
      caption: 'Now `a[0].append(9)` changes the first inner list.',
      checkpoint: {
        prompt: 'After `a[0].append(9)`, what does `print(c)` show?',
        options: ['`[[1, 2], [3]]`, the copy is separate', '`[[1, 2, 9], [3]]`, the inner list is shared'],
        answer: 1,
        explanation: 'A shallow copy has its own outer list, but its items are the very same inner lists. Mutating an inner list is visible through both.',
      },
    },
    { caption: '`c` shows `[[1, 2, 9], [3]]`. The inner list is shared, so the "copy" changed too. This is the classic copy bug.', duration: 8000 },
    { caption: 'Start again with a **deep copy**: `d = copy.deepcopy(a)` copies the outer list **and** every inner list, all the way down.', duration: 8000 },
    { caption: '`a[0].append(9)` now changes only `a`\'s inner list. `d` keeps `[[1, 2], [3]]` because it owns separate inner lists.', duration: 7500 },
    { caption: 'Remember: a **shallow** copy is a new container with the same items inside. A **deep** copy copies the items too. Use deep copy for nested data you will change.', duration: 9000 },
  ],
  Scene,
});

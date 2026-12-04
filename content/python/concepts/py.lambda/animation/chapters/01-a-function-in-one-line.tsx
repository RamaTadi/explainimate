'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const DEF = `def second(p):
    return p[1]`;

function Scene() {
  const c = useLessonClock();
  const compare = c.during(0, 2);
  const sortPart = c.during(3, 5);
  const order = c.pick<string[]>({ 3: ['("Bo", 25)', '("Ada", 36)', '("Cy", 19)'], 5: ['("Cy", 19)', '("Bo", 25)', '("Ada", 36)'] });
  return (
    <>
      <SceneTitle sub="a small function with no name, written where it is used">lambda</SceneTitle>

      {/* def vs lambda */}
      <Label x={250} y={180} size="sm" weight={620} tone="muted" show={compare}>
        with def
      </Label>
      <CodeBlock x={40} y={210} w={420} code={DEF} lineNumbers={false} show={compare} highlight={c.during(2, 2) ? [2] : []} />
      <Label x={750} y={180} size="sm" weight={620} tone="accent" show={compare}>
        with lambda
      </Label>
      <Box x={750} y={260} w={380} h={90} mono label="lambda p: p[1]" tone="accent" fill="soft" glow={c.during(1, 1)} show={compare} />
      <Label x={630} y={350} size="xs" tone="faint" show={c.during(1, 1)}>
        parameters
      </Label>
      <Label x={780} y={350} size="xs" tone="faint" show={c.during(1, 1)}>
        one expression, returned
      </Label>
      <Label x={500} y={460} size="sm" weight={620} tone="muted" wrap={880} show={c.during(0, 0)}>
        both build an ordinary function: given p, give back p[1]
      </Label>
      <Label x={500} y={460} size="sm" weight={620} tone="accent" wrap={880} show={c.during(1, 1)}>
        no name, no return keyword: the expression's value comes back automatically
      </Label>
      <Label x={500} y={460} size="sm" weight={620} tone="muted" wrap={880} show={c.during(2, 2)}>
        the lambda is just this body, inlined
      </Label>

      {/* used as key */}
      <Label x={500} y={180} size="md" mono weight={620} tone="accent" show={sortPart}>
        {'sorted(pairs, key=lambda p: p[1])'}
      </Label>
      {order.map((t, i) => (
        <Box key={t} x={200 + i * 300} y={320} w={260} h={80} mono labelSize="sm" label={t} tone={c.at(5) ? 'success' : 'ink'} fill="soft" show={sortPart} />
      ))}
      <Label x={500} y={440} size="sm" mono tone="info" show={c.during(4, 5)}>
        {c.at(5) ? 'keys:  19 · 25 · 36' : 'keys:  25 · 36 · 19'}
      </Label>
      <Arrow from={[500, 470]} to={[500, 520]} tone="muted" show={c.during(4, 4)} />
      <Label x={500} y={560} size="sm" weight={620} tone="muted" wrap={880} show={c.during(4, 4)}>
        sorted calls the lambda once per pair to get its sort value
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="success" wrap={880} show={c.during(5, 5)}>
        ordered by age, built and thrown away in one line
      </Label>

      {/* limits and when */}
      <Label x={500} y={220} size="md" mono tone="danger" show={c.during(6, 6)}>
        {'lambda x: y = x    →  SyntaxError'}
      </Label>
      <Label x={500} y={290} size="md" mono tone="success" show={c.during(6, 6)}>
        {'lambda n: "even" if n % 2 == 0 else "odd"'}
      </Label>
      <Label x={500} y={380} size="sm" weight={620} tone="muted" wrap={880} show={c.during(6, 6)}>
        one expression only: no assignments, loops or return
      </Label>

      <Split x={60} y={200} w={880} h={360} leftTitle="lambda" rightTitle="def" leftTone="accent" rightTone="info" show={c.at(7)} />
      <Label x={280} y={330} size="sm" tone="ink" wrap={380} show={c.at(7)}>
        short, throwaway, passed inline: key=, a small callback
      </Label>
      <Label x={720} y={330} size="sm" tone="ink" wrap={380} show={c.at(7)}>
        several lines, reused, worth a name; shows its name in errors
      </Label>
      <Label x={500} y={620} size="sm" mono tone="warning" show={c.at(7)}>
        {'square = lambda x: x * x   →  write a def instead'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A function in one line',
  steps: [
    { caption: 'Two ways to write "given `p`, give back `p[1]`". On the left a `def` named `second`; on the right `lambda p: p[1]`. Both build an ordinary function.' },
    { caption: 'A **lambda** is the word `lambda`, the parameters, a colon, and **one expression**. It has no name and no `return`: when called, the expression\'s value comes back automatically.', duration: 8500 },
    { caption: 'So the lambda is just the body of `second`, written inline. Calling either one with `("Bo", 25)` returns 25.' },
    { caption: 'Where lambdas shine: passed straight into another call. `sorted(pairs, key=lambda p: p[1])` should sort the pairs by age.' },
    { caption: '`sorted` calls the lambda once per pair to get its **sort value**: 25, 36 and 19.' },
    {
      caption: 'The pairs come back ordered by those values: Cy, Bo, Ada. The function was built, used and thrown away in one line.',
      checkpoint: {
        prompt: 'What order does sorted(pairs, key=lambda p: p[1]) give?',
        options: ['Bo, Ada, Cy (unchanged)', 'Ada, Bo, Cy (by name)', 'Cy, Bo, Ada (by age)'],
        answer: 2,
        explanation: 'The key returns each pair\'s second item, the age, and sorted orders by those values: 19, 25, 36.',
      },
    },
    { caption: 'The limit: the body must be a single **expression**. Assignments, loops and `return` are statements, so `lambda x: y = x` is a `SyntaxError`. A conditional expression is fine.' },
    { caption: 'Lambda or `def`? Use a lambda for short throwaway functions passed inline. If you would name it, as in `square = lambda x: x * x`, write a `def`: it can hold more lines and its name shows up in error messages.', duration: 9000 },
  ],
  Scene,
});

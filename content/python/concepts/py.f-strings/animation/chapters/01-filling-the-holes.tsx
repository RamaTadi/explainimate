'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ROWS: Record<number, (string | number)[][]> = {
  5: [
    ['f"{n * 2}"', '84'],
    ['f"{name.upper()}"', 'ADA'],
  ],
  6: [
    ['f"{price:.2f}"', '3.14'],
    ['f"{n:>6}"', "'    42'"],
    ['f"{1234567:,}"', '1,234,567'],
    ['f"{0.256:.1%}"', '25.6%'],
  ],
  7: [
    ['"Hi %s" % name', 'Hi Ada'],
    ['"Hi {}".format(name)', 'Hi Ada'],
    ['f"Hi {name}"', 'Hi Ada'],
  ],
};

function Scene() {
  const c = useLessonClock();
  const template = c.during(1, 4);
  const filled1 = c.at(2);
  const filled2 = c.at(3);
  const rows = c.pick<(string | number)[][]>({ 0: [], 5: ROWS[5] ?? [], 6: ROWS[6] ?? [], 7: ROWS[7] ?? [], 8: [] });
  return (
    <>
      <SceneTitle sub="values drop into the { } holes">f-strings</SceneTitle>

      <Label x={500} y={300} size="lg" mono show={c.during(0, 0)}>
        "Hi name, total price"
      </Label>
      <Label x={500} y={380} size="sm" tone="muted" wrap={760} show={c.during(0, 0)}>
        a plain string just prints the words "name" and "price"
      </Label>

      {/* the template: text + two holes */}
      <Label x={70} y={290} size="lg" mono anchor="start" show={template}>
        f"Hi
      </Label>
      <Box x={290} y={290} w={170} h={70} mono labelSize="md" label={filled1 ? 'Ada' : '{name}'} tone={filled1 ? 'success' : 'accent'} fill="soft" dashed={!filled1} show={template} />
      <Label x={385} y={290} size="lg" mono anchor="start" show={template}>
        , total
      </Label>
      <Box x={710} y={290} w={240} h={70} mono labelSize="md" label={filled2 ? '3.14' : '{price:.2f}'} tone={filled2 ? 'success' : 'accent'} fill="soft" dashed={!filled2} glow={c.during(3, 3)} show={template} />
      <Label x={840} y={290} size="lg" mono anchor="start" show={template}>
        "
      </Label>

      {/* the variables */}
      <Box x={290} y={480} w={220} h={70} mono labelSize="sm" label={'name = "Ada"'} tone={c.during(2, 2) ? 'accent' : 'ink'} show={template} />
      <Box x={710} y={480} w={280} h={70} mono labelSize="sm" label="price = 3.14159" tone={c.during(3, 3) ? 'accent' : 'ink'} show={template} />
      <Arrow from={[290, 442]} to={[290, 330]} trim={0} tone="accent" show={c.during(2, 2)} />
      <Arrow from={[710, 442]} to={[710, 330]} trim={0} tone="accent" label=".2f: 2 decimals" show={c.during(3, 3)} />

      <Label x={500} y={610} size="md" mono tone="success" weight={620} show={c.during(4, 4)}>
        Hi Ada, total 3.14
      </Label>
      <Label x={500} y={665} size="sm" tone="muted" show={c.during(4, 4)}>
        price itself still holds 3.14159
      </Label>

      <Label x={500} y={190} size="sm" mono tone="muted" show={c.during(5, 6)}>
        name = "Ada"   price = 3.14159   n = 42
      </Label>
      <Label x={500} y={190} size="sm" tone="muted" show={c.during(7, 7)}>
        three styles, one result
      </Label>
      <Table columns={['code', 'result']} rows={rows} x={150} y={240} colW={[440, 260]} rowH={64} rowKeys={rows.map((r) => String(r[0]))} highlightRows={c.during(7, 7) ? { 2: 'success' } : {}} show={c.during(5, 7)} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={820} show={c.during(6, 6)}>
        after the colon: a format spec saying how the value should look
      </Label>

      <Label x={500} y={350} size="md" weight={620} tone="success" wrap={860} show={c.at(8)}>
        {'f"…{expression:spec}…" → evaluated now, inserted as text'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Filling the holes',
  steps: [
    { caption: 'You want text that includes values, like a name and a price. A plain string cannot do that: `"Hi name"` prints the word "name", not its value.' },
    { caption: 'Put an `f` in front of the string and mark holes with `{ }`. Each hole holds an **expression**: any code that produces a value.' },
    { caption: 'When the line runs, Python evaluates `name`, gets `"Ada"`, and drops it into the first hole as text.' },
    {
      caption: 'The second hole is `{price:.2f}`. The part after the colon is a **format spec**: an instruction for how to show the value. `.2f` means "a decimal number with 2 digits after the point".',
      duration: 7500,
      checkpoint: {
        prompt: 'price is 3.14159. What appears in the second hole?',
        options: ['3.14159', '3.14', '3'],
        answer: 1,
        explanation: '`.2f` shows the number with exactly two digits after the decimal point, so 3.14159 appears as 3.14.',
      },
    },
    { caption: 'The finished text: `Hi Ada, total 3.14`. The format spec changed only how the value **looks**; the variable `price` still holds 3.14159.' },
    { caption: 'A hole can hold any expression, not just a name: `{n * 2}` gives 84, and `{name.upper()}` calls a method and inserts `ADA`.' },
    { caption: 'A few common format specs: `.2f` for decimals, `>6` to right-align in 6 spaces, `,` for thousands separators, `.1%` to show a fraction as a percentage.', duration: 7000 },
    { caption: 'You will also meet two older styles: the percent operator `"Hi %s" % name` and the method `"Hi {}".format(name)`. All three give `Hi Ada`. Prefer f-strings: each value sits right where it appears in the text.', duration: 8000 },
    { caption: 'An f-string evaluates each `{expression}` when the line runs and inserts it as text, with an optional format spec after a colon.' },
  ],
  Scene,
});

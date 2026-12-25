'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const MAGIC = `if status == 2:        # 2 means... paid? shipped?
    send_receipt()`;

const CLASS = `from enum import Enum

class Status(Enum):
    PENDING = 1
    PAID = 2
    SHIPPED = 3`;

const USE: Record<number, string> = {
  2: `status = Status.PAID
if status == Status.PAID:     # reads like a sentence
    send_receipt()`,
  3: `Status.PAID.name      # 'PAID'
Status.PAID.value     # 2
Status(2)             # Status.PAID   (look up by value)`,
  4: `Status.PAID == 2      # False: a member is not its number
status == Status.PAID # True: compare members with members`,
  5: `for s in Status:      # PENDING, PAID, SHIPPED
    print(s.name)
Status.PAYED          # AttributeError: a typo fails loudly`,
};

const MEMBERS = [
  { name: 'PENDING', value: 1, y: 218 },
  { name: 'PAID', value: 2, y: 312 },
  { name: 'SHIPPED', value: 3, y: 406 },
];

function Scene() {
  const c = useLessonClock();
  const magic = c.during(0, 0);
  const use = c.pick<string>({ 0: '', 2: USE[2] ?? '', 3: USE[3] ?? '', 4: USE[4] ?? '', 5: USE[5] ?? '' });
  const memberTone = (name: string): Tone => {
    if (c.at(5)) return 'success';
    if (c.during(2, 4) && name === 'PAID') return 'accent';
    return 'ink';
  };
  return (
    <>
      <SceneTitle sub="a fixed set of named constants">Enum</SceneTitle>

      {/* magic number */}
      <CodeBlock x={40} y={170} w={920} lineH={40} lineNumbers={false} code={MAGIC} highlight={[1]} highlightTone="warning" show={magic} />
      <Label x={500} y={380} size="xl" mono weight={700} tone="warning" show={magic}>
        2 = ?
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={magic}>
        a magic number: its meaning lives only in someone's head
      </Label>

      {/* the enum */}
      <CodeBlock x={30} y={140} w={460} lineH={38} lineNumbers={false} code={CLASS} highlight={c.during(1, 1) ? [4, 5, 6] : []} show={c.at(1)} />
      <Label x={770} y={152} size="sm" tone="faint" show={c.at(1)}>
        members of Status
      </Label>
      {MEMBERS.map((m, i) => (
        <Box
          key={m.name}
          x={770}
          y={m.y}
          w={300}
          h={76}
          mono
          labelSize="sm"
          label={`Status.${m.name}`}
          sub={`value ${m.value}`}
          tone={memberTone(m.name)}
          fill="soft"
          glow={c.during(3, 3) && m.name === 'PAID'}
          delay={c.during(1, 1) ? i * 0.12 : 0}
          show={c.at(1)}
        />
      ))}
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
        one class lists every allowed choice; each one is a member with a name and a value
      </Label>

      <CodeBlock x={40} y={470} w={920} lineH={40} lineNumbers={false} code={use} show={c.at(2)} />
    </>
  );
}

export default defineChapter({
  title: 'Named constants',
  steps: [
    { caption: '`if status == 2:` What does 2 mean? Paid? Shipped? A bare value like this is a **magic number**: its meaning is not written anywhere in the code.' },
    { caption: 'An **Enum** (short for enumeration) is a class that lists a fixed set of named constants. Each one, like `Status.PAID`, is a **member** with a name and a value.', duration: 8500 },
    { caption: 'Now the code uses names: `status == Status.PAID`. Anyone reading it knows what is being checked.' },
    { caption: 'Every member knows its `.name` and its `.value`, and `Status(2)` finds a member from its value.' },
    {
      caption: 'Compare a member with the number 2. A member is **not its number**: it equals only itself, so the answer is `False`. Compare members with members.',
      checkpoint: {
        prompt: 'What does Status.PAID == 2 give?',
        options: ['True: PAID has the value 2', 'False: a member only equals itself', 'TypeError'],
        answer: 1,
        explanation: 'A plain Enum member is not equal to its value. Use status == Status.PAID, or Status.PAID.value if you really need the number.',
      },
    },
    { caption: 'The set is fixed and complete: a `for` loop visits every member, and a typo like `Status.PAYED` raises an error at once, where a misspelt string would silently never match.', duration: 9000 },
  ],
  Scene,
});

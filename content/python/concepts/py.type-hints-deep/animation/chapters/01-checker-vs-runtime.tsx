'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const SIGS = `from typing import Optional

def find_age(name: str,
             ages: dict[str, int]) -> Optional[int]:
    return ages.get(name)

def label(value: int | str) -> str:
    return f'#{value}'`;

const CALLS = `label(3.5)
age = find_age('bob', {'ana': 31})
print(age + 1)`;

const FIXED = `age = find_age('bob', {'ana': 31})
if age is not None:
    print(age + 1)`;

function Lane({ x, title, line, tone, show, glow }: { x: number; title: string; line: string; tone: Tone; show: boolean; glow?: boolean }) {
  return (
    <Box x={x} y={560} w={440} h={170} tone={tone} fill="soft" glow={glow} show={show}>
      <Label y={-50} size="sm" weight={650} tone={tone}>
        {title}
      </Label>
      <Label y={10} size="sm" mono wrap={400}>
        {line}
      </Label>
    </Box>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(7);
  const sigs = c.during(0, 3);
  const calls = c.during(4, 5);
  const fixed = s === 6;

  const hl = c.pick<number[]>({ 0: [3, 4], 1: [4], 2: [7], 3: [4] });
  const code = sigs ? SIGS : calls ? CALLS : FIXED;
  const callHl = c.pick<number[]>({ 4: [1], 5: [3], 6: [2, 3] });

  return (
    <>
      <SceneTitle sub="hints are read by tools, ignored by Python">Typing in depth</SceneTitle>

      <CodeBlock key={code} x={40} y={140} w={920} lineH={sigs ? 40 : 46} code={code} lineNumbers={false} highlight={sigs ? hl : callHl} focus show={!summary} />

      {/* generics */}
      <Cells values={["'ana'", "'bob'"]} x={180} y={600} cell={110} indices={false} label="list[str]: every item a str" show={s === 1} />
      <Box x={720} y={600} w={340} h={110} label="dict[str, int]" sub="str keys → int values" mono tone="accent" show={s === 1} />

      {/* union */}
      <Box x={300} y={600} w={260} h={100} label="int" mono tone="accent" show={s === 2} />
      <Label x={500} y={600} size="lg" weight={650} tone="muted" show={s === 2}>
        or
      </Label>
      <Box x={700} y={600} w={260} h={100} label="str" mono tone="accent" show={s === 2} />
      <Label x={500} y={690} size="sm" tone="muted" show={s === 2}>
        int | str is a Union: either one
      </Label>

      {/* optional */}
      <Box x={300} y={600} w={260} h={100} label="int" sub="name found: 31" mono tone="success" show={s === 3} />
      <Label x={500} y={600} size="lg" weight={650} tone="muted" show={s === 3}>
        or
      </Label>
      <Box x={700} y={600} w={260} h={100} label="None" sub="name missing" mono tone="warning" show={s === 3} />
      <Label x={500} y={690} size="sm" tone="muted" show={s === 3}>
        Optional[int] is exactly int | None
      </Label>

      {/* checker vs runtime */}
      <Lane x={265} title="mypy: before it runs" line={s === 4 ? 'float is not int | str' : 'age might be None'} tone="danger" glow={s === 5} show={calls} />
      <Lane x={735} title="Python: while it runs" line={s === 4 ? "prints '#3.5', no complaint" : 'TypeError, but only when age is None'} tone={s === 4 ? 'muted' : 'warning'} show={calls} />

      <Lane x={265} title="mypy: before it runs" line="no errors: age is an int inside the if" tone="success" glow show={fixed} />
      <Lane x={735} title="Python: while it runs" line="skips the print when age is None" tone="success" show={fixed} />

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        Describe the data, let the checker check
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        list[str], int | str, Optional[int] = int | None
      </Label>
      <Label x={500} y={450} size="md" tone="danger" wrap={820} show={summary} delay={0.4}>
        Python ignores hints while running
      </Label>
      <Label x={500} y={550} size="sm" tone="success" wrap={780} show={summary} delay={0.6}>
        mypy reads them first and flags mistakes, like a missing None check
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The checker reads, Python ignores',
  steps: [
    { caption: 'Simple hints like `name: str` name one type. Real data is often a **container of** something, **one of several** types, or **possibly missing**. `typing` has words for all three.', duration: 9000 },
    { caption: '**Generics** describe what a container holds. `list[str]` is a list whose items are strings; `dict[str, int]` has string keys and int values.' },
    { caption: '`int | str` means "an int **or** a str". This is a **Union**; the older spelling is `Union[int, str]`.' },
    { caption: '`ages.get(name)` returns `None` when the name is missing. So the honest return type is `Optional[int]`: an int **or** `None`, exactly `int | None`.', duration: 8500 },
    {
      caption: '**mypy** is a separate program that reads code **without running it**. It flags `label(3.5)`: a float is not `int | str`. Python, running it, ignores the hint and prints `#3.5`.',
      duration: 10000,
      checkpoint: {
        prompt: 'label is hinted to take int | str. You run label(3.5) with plain Python. What happens?',
        options: ['TypeError: float is not int | str', "It runs and returns '#3.5'", 'Python refuses to start the program'],
        answer: 1,
        explanation: 'Python stores hints but never checks them while running. Only a type checker such as mypy reports the mismatch.',
      },
    },
    { caption: '`age + 1` is the real catch. mypy says `age` might be `None`. Python only fails when it actually is `None`, with a `TypeError`, perhaps in production.', duration: 9000 },
    { caption: 'The fix: check first. Inside `if age is not None:`, mypy **narrows** the type from `int | None` to `int`, so the error is gone, and the code is safe when the name is missing.', duration: 9500 },
    { caption: 'Remember: `list[str]` and `dict[str, int]` describe contents, `int | str` is a Union, `Optional[int]` is int or None. Python ignores hints; mypy checks them before you run.', duration: 9000 },
  ],
  Scene,
});

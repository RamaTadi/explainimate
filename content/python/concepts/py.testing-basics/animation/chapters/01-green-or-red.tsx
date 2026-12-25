'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const FUNC = `def add_tax(price, rate=0.2):
    if price < 0:
        raise ValueError('price must not be negative')
    return round(price * (1 + rate), 2)`;

const TESTS = `def test_adds_tax():
    assert add_tax(100) == 120

def test_zero_rate():
    assert add_tax(50, rate=0) == 50

def test_negative_raises():
    with pytest.raises(ValueError):
        add_tax(-1)

def test_wrong():
    assert add_tax(10) == 11`;

const UNIT = `import unittest

class TestAddTax(unittest.TestCase):
    def test_adds_tax(self):
        self.assertEqual(add_tax(100), 120)`;

const LINE_H = 38;
const TOP = 140;
const rowY = (line: number) => TOP + 12 + (line - 1) * LINE_H + LINE_H / 2;

// test name, first line, result, tone
const ROWS = [
  { name: 'test_adds_tax', line: 1, res: 'passed', tone: 'success' as Tone },
  { name: 'test_zero_rate', line: 4, res: 'passed', tone: 'success' as Tone },
  { name: 'test_negative_raises', line: 7, res: 'passed', tone: 'success' as Tone },
  { name: 'test_wrong', line: 11, res: 'FAILED', tone: 'danger' as Tone },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(8);
  const tests = c.during(1, 6);

  // how many rows have a result
  const done = c.pick<number>({ 1: 0, 2: 1, 4: 3, 5: 4 });
  const hl = c.pick<number[]>({ 1: [1, 2], 2: [2], 3: [1, 4, 7, 11], 4: [], 5: [12], 6: [8, 9] });

  return (
    <>
      <SceneTitle sub="call the code, assert the answer">Unit tests</SceneTitle>

      {/* the code under test */}
      <CodeBlock x={40} y={170} w={860} lineH={44} code={FUNC} title="prices.py" lineNumbers={false} show={s === 0} />
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 0}>
        how do we know it works, and keeps working after the next change?
      </Label>

      {/* the test file */}
      <CodeBlock x={30} y={TOP} w={560} lineH={LINE_H} code={TESTS} lineNumbers={false} highlight={hl} focus={s !== 4} show={tests} />

      {ROWS.map((r, i) => (
        <Box
          key={r.name}
          x={800}
          y={rowY(r.line) + LINE_H / 2}
          w={330}
          h={64}
          label={i < done ? r.res : s === 3 ? 'collected' : 'not run yet'}
          mono
          labelSize="sm"
          tone={i < done ? r.tone : s === 3 ? 'accent' : 'faint'}
          fill={i < done ? 'soft' : 'surface'}
          dashed={i >= done}
          glow={(s === 2 && i === 0) || (s === 5 && i === 3)}
          show={tests && c.at(1) && (s !== 1 || i === 0)}
        />
      ))}

      <Label x={300} y={TOP + 12 * LINE_H + 70} size="sm" mono weight={650} tone="danger" show={s === 5}>
        assert 12.0 == 11
      </Label>
      <Label x={760} y={666} size="sm" mono weight={650} tone={s === 5 ? 'danger' : 'muted'} show={s === 4 || s === 5}>
        {s === 5 ? '...F  1 failed, 3 passed' : '...'}
      </Label>
      <Label x={800} y={122} size="xs" tone="faint" show={tests}>
        pytest results
      </Label>

      {/* unittest */}
      <CodeBlock x={60} y={170} w={880} lineH={44} code={UNIT} title="the same test with unittest (built in)" lineNumbers={false} highlight={[3, 5]} show={s === 7} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 7}>
        a TestCase class and assert methods; pytest can run these too
      </Label>

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        Green or red
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        a test calls the code with a known input and asserts the answer
      </Label>
      <Label x={500} y={450} size="md" tone="success" wrap={820} show={summary} delay={0.4}>
        pytest collects test_* functions and runs each separately
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        failures show the actual values; unittest is the built-in, class-based option
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Green or red',
  steps: [
    { caption: '`add_tax` adds 20% tax and refuses negative prices. How do we know it works, and that it still works after the next change? We write **tests**.' },
    { caption: 'A **unit test** is a small function that checks one piece of code. `test_adds_tax` calls `add_tax(100)` with a known input and states the answer we expect: 120.' },
    { caption: '`assert` does nothing when its condition is true. `add_tax(100)` returns 120, so the test finishes without an error: it **passes**.' },
    { caption: 'Running `pytest` **collects** tests: every file named `test_*.py`, and every function in it named `test_*`. Here it finds four.' },
    { caption: 'pytest runs each test **separately** and prints a dot for each pass. The first three pass.' },
    {
      caption: '`test_wrong` expects 11, but `add_tax(10)` returns `12.0`. The `assert` raises `AssertionError`, so the test **fails**, and pytest shows the actual values.',
      duration: 9500,
      checkpoint: {
        prompt: 'add_tax(10) returns 12.0 but the test asserts it equals 11. What does pytest report?',
        options: ['All tests stop at the first failure', 'This test fails with the actual values; the others still pass', 'Nothing, because assert is ignored in tests'],
        answer: 1,
        explanation: 'A false assert raises AssertionError, which fails only that test. pytest reports 1 failed, 3 passed and shows 12.0 == 11.',
      },
    },
    { caption: 'To test that code **raises** an error, use `with pytest.raises(ValueError):`. It passes only if the error happens: the test version of `try`/`except`.', duration: 8000 },
    { caption: '**unittest** is built into Python. Tests are methods of a class that inherits from `unittest.TestCase`, and checks are methods like `self.assertEqual`. pytest needs less code and runs these too.', duration: 9500 },
    { caption: 'Remember: a unit test calls one piece of code with a known input and asserts the answer. pytest collects `test_*` functions, runs each separately and shows the values of every failure.', duration: 9000 },
  ],
  Scene,
});

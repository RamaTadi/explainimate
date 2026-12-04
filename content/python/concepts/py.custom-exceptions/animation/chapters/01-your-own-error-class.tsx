'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `class PaymentError(Exception):
    pass

class DeclinedError(PaymentError):
    pass

def pay(balance, amount):
    if amount > balance:
        raise DeclinedError("need 80")
    return balance - amount`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'a custom exception is just a class that inherits from Exception', tone: 'muted' },
  1: { text: 'a more specific error inherits from your base class', tone: 'muted' },
  2: { text: 'pay(50, 80): raise creates a DeclinedError object and throws it', tone: 'danger' },
  3: { text: 'caught by its own name', tone: 'success' },
  4: { text: 'caught by its parent too: a DeclinedError is a PaymentError', tone: 'success' },
  5: { text: 'one base class: catch one specific problem, or the whole family', tone: 'accent' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hl = c.pick<number[]>({ 0: [1, 2], 1: [4, 5], 2: [8, 9], 5: [1, 4] });
  const exc = c.pick<string>({ 0: '', 3: 'except DeclinedError as e:', 4: 'except PaymentError as e:', 5: 'except PaymentError:' });
  const catchAt = c.pick<string | null>({ 0: null, 3: 'DeclinedError', 4: 'PaymentError', 5: 'PaymentError' });
  const nodeTone = (id: string, base: Tone): Tone => (catchAt === id ? 'success' : catchAt === 'PaymentError' && (id === 'DeclinedError') ? 'success' : base);
  return (
    <>
      <SceneTitle sub="a class that inherits from Exception">Custom exceptions</SceneTitle>

      <CodeBlock x={30} y={150} w={565} lineH={38} code={CODE} lineNumbers={false} highlight={hl} focus={hl.length > 0} />

      <Box x={815} y={205} w={240} h={60} label="Exception" labelSize="sm" tone="muted" />
      <Box x={815} y={315} w={240} h={60} label="PaymentError" labelSize="sm" tone={nodeTone('PaymentError', s <= 0 ? 'accent' : 'ink')} fill={catchAt === 'PaymentError' ? 'soft' : 'surface'} glow={s === 0 || (s === 4 && catchAt === 'PaymentError')} />
      <Arrow from={[815, 285]} to={[815, 235]} tone="faint" />
      <Box x={815} y={425} w={240} h={60} label="DeclinedError" labelSize="sm" tone={nodeTone('DeclinedError', s === 1 ? 'accent' : 'ink')} fill={catchAt ? 'soft' : 'surface'} glow={s === 1 || s === 3} show={c.at(1)} />
      <Arrow from={[815, 395]} to={[815, 345]} tone="faint" show={c.at(1)} />

      {/* the raised object */}
      <Box x={790} y={600} w={390} h={60} mono labelSize="sm" label={'DeclinedError("need 80")'} tone={s >= 3 ? 'success' : 'danger'} fill="soft" glow={s === 2} show={c.during(2, 4)} />
      <Label x={790} y={662} size="sm" mono weight={620} tone="success" show={c.at(3)}>
        {exc}
      </Label>

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={714} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Your own error class',
  steps: [
    { caption: 'A custom exception is a class that **inherits from `Exception`**. `class PaymentError(Exception): pass` is all it takes: a new error type named in your program\'s own words.' },
    { caption: 'A more specific error inherits from it: `DeclinedError(PaymentError)`. Now you have a small family tree, with `PaymentError` as its base.' },
    { caption: '`pay(50, 80)` hits `raise DeclinedError("need 80")`. `raise` creates an **object** of your class, with its message, and throws it up to whoever called `pay`.', duration: 8000 },
    { caption: 'The caller writes `except DeclinedError as e:`. The error is an instance of that class, so it is caught **by its own name**, and `e` holds the object.' },
    {
      caption: 'Matching follows inheritance: a `DeclinedError` **is a** `PaymentError`, so `except PaymentError` catches it as well. So does `except Exception`.',
      duration: 8000,
      checkpoint: {
        prompt: 'The caller writes except PaymentError: instead. Does it catch the DeclinedError?',
        options: ['Yes: DeclinedError inherits from PaymentError', 'No: the names must match exactly'],
        answer: 0,
        explanation: 'An except clause matches the named class and every class below it, so the parent catches the child.',
      },
    },
    { caption: 'That is why a module gets **one base class**: callers catch a single specific problem, or every payment problem with one clause. Inherit from `Exception`, not `BaseException`, so Ctrl+C stays separate.', duration: 9500 },
  ],
  Scene,
});

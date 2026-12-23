'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   outside code muted · the Account capsule info · private field accent
 *   public methods (the doors) success · a call or value in flight warning · refused danger
 */

const CALLER = { x: 150, y: 430 };
const DEP = { x: 545, y: 330 };
const GET = { x: 545, y: 530 };
const FIELD = { x: 800, y: 430 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const balance = s >= 3 ? 100 : 0;
  const stmt = c.pick<string>({ 0: 'Account acct = new Account();', 1: 'acct.balance = -500;', 2: 'acct.deposit(-500);', 3: 'acct.deposit(100);', 4: 'acct.getBalance();' });
  const stmtTone = c.pick<'muted' | 'danger' | 'success'>({ 0: 'muted', 1: 'danger', 2: 'danger', 3: 'success' });

  return (
    <>
      <SceneTitle sub="the data stays inside; methods are the only doors">Encapsulation</SceneTitle>

      {/* outside code */}
      <Box x={CALLER.x} y={CALLER.y} w={210} h={110} label="outside code" sub="any other class" tone="muted" show={diagram} />

      {/* the capsule */}
      <Swimlane x={420} y={170} w={540} h={440} title="class Account" sub="data + the methods that guard it" tone="info" show={diagram} />
      <Box x={FIELD.x} y={FIELD.y} w={250} h={110} tag="private" label={`balance = ${balance}`} mono labelSize="sm" tone="accent" fill="soft" show={diagram} glow={s === 3} glowTone="success" />
      <Box x={DEP.x} y={DEP.y} w={210} h={70} tag="public" label="deposit(amount)" mono labelSize="xs" tone={s === 2 ? 'danger' : 'success'} fill="soft" show={diagram} glow={s === 2 || s === 3} glowTone={s === 2 ? 'danger' : 'success'} />
      <Box x={GET.x} y={GET.y} w={210} h={70} tag="public" label="getBalance()" mono labelSize="xs" tone="success" fill="soft" show={diagram} glow={s === 4} glowTone="success" />

      {/* the statement being run */}
      <Label x={500} y={665} size="sm" mono tone={stmtTone} show={diagram}>
        {stmt}
      </Label>

      {/* step 1: direct poke stops at the wall */}
      {s === 1 && <Travel key="poke" path={[[CALLER.x + 105, FIELD.y], [FIELD.x - 125, FIELD.y]]} until={0.42} label="-500" size="xs" tone="warning" duration={1.2} delay={0.3} />}
      <Label x={300} y={FIELD.y + 75} size="xs" tone="danger" show={s === 1} delay={1}>
        ✕ compile error: private
      </Label>

      {/* step 2: through the door, but the check refuses */}
      {s === 2 && <Travel key="neg" path={[[CALLER.x + 105, CALLER.y - 30], [DEP.x - 105, DEP.y]]} label="-500" size="xs" tone="warning" absorb duration={1} delay={0.3} />}
      <Label x={DEP.x} y={DEP.y + 60} size="xs" tone="danger" show={s === 2} delay={1.3}>
        amount &gt; 0? no: ignored
      </Label>

      {/* step 3: a valid deposit reaches the field */}
      {s === 3 && <Travel key="ok" path={[[CALLER.x + 105, CALLER.y - 30], [DEP.x - 105, DEP.y], [DEP.x + 105, DEP.y], [FIELD.x, FIELD.y - 55]]} label="100" size="xs" tone="warning" absorb duration={1.6} delay={0.3} />}

      {/* step 4: the getter reads it back out */}
      {s === 4 && <Travel key="ask" path={[[CALLER.x + 105, CALLER.y + 30], [GET.x - 105, GET.y]]} label="ask" size="xs" tone="warning" absorb duration={0.8} delay={0.2} />}
      {s === 4 && <Travel key="back" path={[[FIELD.x, FIELD.y + 55], [GET.x + 105, GET.y], [GET.x - 105, GET.y], [CALLER.x + 105, CALLER.y + 30]]} label="100" size="xs" tone="success" duration={1.4} delay={1.1} />}

      <Table
        x={60}
        y={180}
        columns={['access modifier', 'who may use the member']}
        colW={[320, 560]}
        rowH={64}
        rows={[
          ['private', 'only code inside the class'],
          ['protected', 'the class and its child classes'],
          ['public', 'any code'],
          ['_name (Python)', 'a convention only: "internal"'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s === 5}
      />

      <Box x={280} y={360} w={420} h={160} label="one guard, one place" sub="no caller can break the rule" tone="success" fill="soft" show={s === 6} />
      <Box x={720} y={360} w={420} h={160} label="free to change inside" sub="store cents tomorrow; callers never notice" tone="info" fill="soft" show={s === 6} delay={0.4} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Encapsulation bundles data with the methods that use it and restricts direct access with modifiers like private and public.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Private data, public methods',
  steps: [
    { caption: '**Encapsulation**: the `Account` class keeps its data, `balance`, together with the methods that work on it. The field is marked **private**; the methods `deposit` and `getBalance` are **public**, the only doors in.', duration: 12000 },
    { caption: 'Outside code tries to write the field directly: `acct.balance = -500`. It never gets in. Because `balance` is private, the compiler rejects the line before the program runs.', duration: 10500 },
    {
      caption: 'So the caller goes through the door: `acct.deposit(-500)`. The method checks `amount > 0` first. The check fails, so the bad amount is ignored and the balance stays 0.',
      duration: 11000,
      checkpoint: {
        prompt: 'balance is private and deposit only adds when amount > 0. What happens on acct.deposit(-500)?',
        options: ['balance becomes -500', 'the method ignores it; balance stays 0', 'compile error, like the direct write'],
        answer: 1,
        explanation: 'Calling a public method is allowed, so it compiles. But every change passes the method\'s check, which refuses negative amounts. The rule is enforced in one place.',
      },
    },
    { caption: '`acct.deposit(100)` passes the check and the method updates the private field: the balance is now 100.', duration: 8500 },
    { caption: 'Reading works the same way. `getBalance()` is a **getter**, a method whose job is to return a field. A **setter** is the matching method that changes a field after checking the value.', duration: 10500 },
    { caption: 'The labels `private`, `protected` and `public` are **access modifiers**: they decide which code may use a member. Python has no `private`; a leading underscore only signals "internal" by convention.', duration: 12000 },
    { caption: 'Why bother: every change passes one guard, so callers cannot break the rule. And because callers only use the methods, the class can change how it stores the balance without breaking them.', duration: 11000 },
    { caption: 'The interview answer: encapsulation bundles data with the methods that operate on it and restricts direct access with access modifiers, so the object enforces its own rules and can change its internals freely.', duration: 10000 },
  ],
  Scene,
});

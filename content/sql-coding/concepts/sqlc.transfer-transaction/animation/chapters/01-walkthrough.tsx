'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: Asha = info, Ben = accent, the money = warning, success = saved, danger = crash or refused.
const code = (amount: number, end: string) => `BEGIN;
UPDATE accounts SET balance = balance - ${amount}
WHERE id = 1 AND balance >= ${amount};
UPDATE accounts SET balance = balance + ${amount}
WHERE id = 2;
${end};`;
const TRANSFER = code(100, 'COMMIT');
const TOO_MUCH = `BEGIN;
UPDATE accounts SET balance = balance - 600
WHERE id = 1 AND balance >= 600;
-- UPDATE 0: no row was changed
ROLLBACK;`;

const AX = 220;
const BX = 780;
const Y = 480;
const HALF: Point[] = [[AX + 90, Y], [500, Y]];
const REST: Point[] = [[500, Y], [BX - 60, Y]];
const BACK: Point[] = [[500, Y], [AX + 60, Y]];

function Account({ x, name, id, tone, value, delay, glow }: { x: number; name: string; id: number; tone: Tone; value: number; delay: number; glow?: boolean }) {
  return (
    <>
      <Box x={x} y={Y} w={280} h={140} tone={tone} fill="soft" tag={`${name} (id ${id})`} glow={glow} glowTone={tone} from="none" />
      <Counter x={x} y={Y} value={value} size="xl" delay={delay} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // Balances inside the open transaction, and what is saved for everybody else.
  const asha = c.pick({ 0: 500, 2: 400, 5: 500 });
  const ben = c.pick({ 0: 200, 3: 300, 5: 200 });
  const saved = c.during(4, 4) || s === 8 ? 'Asha 400   Ben 300' : 'Asha 500   Ben 200';
  const status = c.pick<string>({
    0: 'Move 100 from Asha to Ben',
    1: 'Transaction open',
    2: 'UPDATE 1: one row changed, go on',
    3: 'UPDATE 1: one row changed, go on',
    4: 'COMMIT: both changes saved together',
    5: 'Server stops after the first UPDATE: it is undone',
    6: 'UPDATE 0: Asha does not have 600',
    7: 'ROLLBACK: nothing was moved',
    8: 'Both changes, or neither',
  });
  const statusTone: Tone = c.during(5, 7) ? 'danger' : s === 4 || s === 8 ? 'success' : 'accent';

  return (
    <>
      <SceneTitle>Move money: both changes or neither</SceneTitle>
      <CodeBlock x={40} y={90} w={730} lineH={36} lang="sql" code={TRANSFER} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2, 3], 3: [4, 5], 4: [6], 5: [2, 3], 8: [1, 6] })} highlightTone={s === 5 ? 'danger' : 'accent'} show={!c.during(6, 7)} />
      <CodeBlock x={40} y={90} w={730} lineH={36} lang="sql" code={TOO_MUCH} focus highlight={s === 6 ? [3, 4] : [5]} highlightTone="danger" show={c.during(6, 7)} />

      <Account x={AX} name="Asha" id={1} tone="info" value={s === 8 ? 400 : asha} delay={s === 5 ? 2.1 : s === 2 ? 0.2 : 0} glow={s === 2} />
      <Account x={BX} name="Ben" id={2} tone="accent" value={s === 8 ? 300 : ben} delay={s === 3 ? 1.2 : 0} glow={s === 3} />

      {s === 2 && <Travel key="half" path={HALF} label="100" tone="warning" delay={0.3} duration={1} glow />}
      {s === 3 && <Travel key="rest" path={REST} label="100" tone="warning" delay={0.2} duration={1} absorb glow />}
      {s === 5 && <Travel key="back" path={BACK} label="100" tone="danger" delay={1} duration={1.1} absorb glow />}
      <Label x={500} y={Y} size="sm" weight={700} tone="danger" show={c.during(6, 7)}>
        600 stays put
      </Label>

      <Label key={`st${s}`} x={500} y={584} weight={650} tone={statusTone} delay={s === 2 || s === 3 ? 1.2 : s === 5 ? 1.8 : 0.2}>
        {status}
      </Label>
      <Box x={500} y={688} w={620} h={76} tone={s === 4 || s === 8 ? 'success' : 'muted'} tag="saved: what everybody else sees" from="none" />
      <Label key={saved} x={500} y={688} mono weight={650} delay={s === 4 ? 0.7 : 0}>
        {saved}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Transfer money between two accounts safely',
  steps: [
    { caption: 'Asha has 500 and Ben has 200. Moving 100 takes **two** updates: one takes the money out, the other puts it in. The total must stay 700.' },
    { caption: '`BEGIN` opens a **transaction**: a group of changes that succeeds or fails as one.' },
    { caption: 'Take 100 from Asha, but only if `balance >= 100`. The database reports **UPDATE 1**: one row changed. Nobody else can see this yet.', duration: 8500 },
    { caption: 'The debit worked, so add 100 to Ben. For everybody else, both balances are still the old ones.' },
    { caption: '`COMMIT` saves both changes **in one moment**. Nobody ever sees the money missing.' },
    {
      caption: 'Start again from 500 and 200, and let the server stop after the first update. There was no `COMMIT`, so the database **undoes** the debit. No money is lost.',
      duration: 9500,
      checkpoint: {
        prompt: 'The server stops after the first UPDATE and before COMMIT. What is Asha’s balance after the restart?',
        options: ['400', '500'],
        answer: 1,
        explanation: 'Changes that were never committed are undone, so the balance is 500 again.',
      },
    },
    { caption: 'Now try to move 600. The check `balance >= 600` matches no row, so the answer is **UPDATE 0**. That is not an error, so your program must look at this number.', duration: 9500 },
    { caption: 'If the program did not look, the next update would still give Ben 600 from nowhere. It sees 0, so it sends `ROLLBACK`, which cancels everything.', duration: 9000 },
    { caption: 'The successful transfer ends at 400 and 300. Say it as: *one transaction, a guarded debit, check the row count, then commit*.' },
  ],
  Scene,
});

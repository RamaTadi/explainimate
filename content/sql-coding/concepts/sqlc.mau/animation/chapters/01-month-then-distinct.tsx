'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: danger = outside the month or lost, accent = the action being counted, success = a counted user.
const QUERY = `SELECT COUNT(DISTINCT user_name) AS mau
FROM actions
WHERE action_at >= '2025-07-01'
  AND action_at < '2025-08-01';`;
const TRAP = `SELECT COUNT(DISTINCT user_name) AS mau
FROM actions
WHERE action_at BETWEEN '2025-07-01'
  AND '2025-07-31';`;

const ROWS = [
  ['Ana', '2025-06-30 22:10'],
  ['Ana', '2025-07-02 09:00'],
  ['Ben', '2025-07-05 14:20'],
  ['Ana', '2025-07-19 11:45'],
  ['Cara', '2025-07-31 18:30'],
  ['Dev', '2025-08-01 00:00'],
] as const;

const TX = 40;
const TY = 326;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const UX = [570, 720, 870];
const UY = 440;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const tint = c.pick<Record<number, Tone>>({ 0: {}, 1: { 0: 'danger' }, 2: { 5: 'danger' }, 3: { 1: 'accent', 2: 'accent' }, 4: { 3: 'accent' }, 5: { 4: 'accent' }, 6: { 4: 'danger' }, 7: { 1: 'success', 2: 'success', 3: 'success', 4: 'success' } });
  const dim = c.pick<number[]>({ 0: [], 2: [0], 3: [0, 5] });
  const seen = [3, 3, 5];
  const landed = [1.3, 2.1, 1.3];
  const count = c.pick({ 0: '', 3: '2', 5: '3', 6: '2', 7: '3' });

  return (
    <>
      <SceneTitle>Monthly active users in July</SceneTitle>
      <CodeBlock x={40} y={94} w={650} lineH={38} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 3: [1], 7: [] })} show={!trap} />
      <CodeBlock x={40} y={94} w={650} lineH={38} lang="sql" code={TRAP} highlight={[3, 4]} highlightTone="danger" show={trap} />

      <Table label="actions" columns={['user_name', 'action_at']} rows={ROWS} x={TX} y={TY} rowH={RH} colW={[130, 270]} highlightRows={tint} dimRows={dim} />

      <Label x={UX[0]! - 60} y={UY - 75} anchor="start" size="sm" mono tone="muted" show={s >= 3}>
        different users seen
      </Label>
      {['Ana', 'Ben', 'Cara'].map((u, i) => (
        <Box key={u} x={UX[i]!} y={UY} w={120} h={64} label={u} mono labelSize="sm" fill="soft" tone="success" show={s >= seen[i]! && !(trap && i === 2)} delay={s === seen[i] ? landed[i]! : 0} glow={s === 4 && i === 0} glowTone="success" />
      ))}
      <Label x={UX[0]! - 60} y={560} anchor="start" mono weight={650} show={s >= 3}>
        mau =
      </Label>
      <Label key={`m${count}${trap}`} x={UX[0]! + 60} y={560} anchor="start" mono size="lg" weight={750} tone={trap ? 'danger' : 'success'} show={s >= 3} delay={s === 3 ? 2.5 : s === 5 ? 1.7 : s === 6 ? 0.8 : 0}>
        {count}
      </Label>

      {s === 3 && <Travel path={[[TX + 45, rowY(1)], [UX[0]!, UY]]} label="Ana" tone="accent" delay={0.3} duration={1} absorb />}
      {s === 3 && <Travel path={[[TX + 45, rowY(2)], [UX[1]!, UY]]} label="Ben" tone="accent" delay={1.1} duration={1} absorb />}
      {s === 4 && <Travel path={[[TX + 45, rowY(3)], [UX[0]!, UY]]} label="Ana" tone="accent" delay={0.3} duration={1.1} absorb />}
      {s === 5 && <Travel path={[[TX + 45, rowY(4)], [UX[2]!, UY]]} label="Cara" tone="accent" delay={0.3} duration={1} absorb />}

      <Label key={`n${s}`} x={UX[0]! - 60} y={s <= 2 ? rowY(2) : 640} anchor="start" size="sm" weight={650} tone={s === 0 ? 'muted' : c.during(1, 2) || trap ? 'danger' : 'success'} wrap={450} show={s <= 2 || s === 4 || trap} delay={s === 4 ? 1.5 : s === 0 ? 0 : 0.6}>
        {c.pick<string>({ 0: 'How many different people did something in July 2025?', 1: '30 June is before the start', 2: 'Midnight on 1 August is already the next month', 3: '', 4: 'Ana is already there: still 2 users', 6: "'2025-07-31' means 00:00 that day, so 18:30 is too late", 7: '' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep one month, then count people once',
  steps: [
    { caption: 'A table of user actions. **Monthly active users** means the number of different people who did something in that month. Our month is July 2025.' },
    { caption: 'The first test keeps actions from **1 July** onwards. Ana\'s action on 30 June is out.' },
    { caption: 'The second test keeps actions **before 1 August**. Dev\'s action at midnight belongs to August, so it is out.' },
    { caption: '`COUNT(DISTINCT user_name)` keeps a set of names it has seen. Ana is new, then Ben is new: **2** so far.', duration: 8000 },
    {
      caption: 'Ana acts again on 19 July. That name was already seen, so the count **does not change**.',
      checkpoint: {
        prompt: 'Ana has a second action in July. What happens to the number of active users?',
        options: ['It goes up to 3', 'It stays at 2'],
        answer: 1,
        explanation: 'DISTINCT counts each different user once, however many actions they have.',
      },
    },
    { caption: 'Cara acts on the evening of 31 July, which is still July. A new name: **3** active users.' },
    { caption: 'The trap is `BETWEEN` with the last day. A date without a time means **midnight**, so nearly all of 31 July is cut off. Cara is lost and the answer is 2.', duration: 10500 },
    { caption: 'The correct answer is **3**. Say it as: *from the first of this month, up to but not including the first of the next, count distinct users*.', duration: 8500 },
  ],
  Scene,
});

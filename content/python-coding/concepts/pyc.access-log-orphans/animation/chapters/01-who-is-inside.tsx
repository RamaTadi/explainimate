'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: event being read accent · open entry info · matched pair success · orphans danger
 */

const CODE = 'def find_orphans(log):\n    inside, no_exit, no_entry = {}, [], []\n    for badge, action, t in log:\n        old = inside.pop(badge, None)\n        if action == "in":\n            if old:\n                no_exit.append((badge, old))\n            inside[badge] = t\n        elif not old:\n            no_entry.append((badge, t))\n    no_exit += inside.items()\n    return no_exit, no_entry';
const LOG: [string, string, string][] = [
  ['A', 'in', '09:00'],
  ['B', 'in', '09:05'],
  ['A', 'out', '09:30'],
  ['C', 'out', '09:40'],
  ['B', 'in', '10:00'],
  ['B', 'out', '10:30'],
  ['D', 'in', '11:00'],
];
const TX = 766;
const TY = 125;
const RH = 41;
const ry = (i: number) => TY + RH * (i + 1.5);
const LOGX = TX + 95;
const TRAY: Record<string, number> = { inside: 185, no_exit: 500, no_entry: 815 };
const BY = 628;
const slotY = (k: number) => BY - 32 + k * 64;

type Chip = { id: string; tray: 'inside' | 'no_exit' | 'no_entry'; slot: number };
/** Chips after each step. */
const CHIPS: Record<number, Chip[]> = {
  0: [],
  1: [{ id: 'A 09:00', tray: 'inside', slot: 0 }, { id: 'B 09:05', tray: 'inside', slot: 1 }],
  2: [{ id: 'B 09:05', tray: 'inside', slot: 1 }],
  3: [{ id: 'B 09:05', tray: 'inside', slot: 1 }, { id: 'C 09:40', tray: 'no_entry', slot: 0 }],
  4: [{ id: 'B 09:05', tray: 'no_exit', slot: 0 }, { id: 'C 09:40', tray: 'no_entry', slot: 0 }, { id: 'B 10:00', tray: 'inside', slot: 1 }],
  5: [{ id: 'B 09:05', tray: 'no_exit', slot: 0 }, { id: 'C 09:40', tray: 'no_entry', slot: 0 }],
  6: [{ id: 'B 09:05', tray: 'no_exit', slot: 0 }, { id: 'C 09:40', tray: 'no_entry', slot: 0 }, { id: 'D 11:00', tray: 'inside', slot: 0 }],
  7: [{ id: 'B 09:05', tray: 'no_exit', slot: 0 }, { id: 'C 09:40', tray: 'no_entry', slot: 0 }, { id: 'D 11:00', tray: 'no_exit', slot: 1 }],
};
/** Log rows read in each step. */
const READ: Record<number, number[]> = { 1: [0, 1], 2: [2], 3: [3], 4: [4], 5: [5], 6: [6] };
const pos = (ch: Chip): [number, number] => [TRAY[ch.tray] ?? 0, slotY(ch.slot)];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chips = c.pick(CHIPS);
  const reading = READ[s] ?? [];
  const exit = s === 2 || s === 5;
  const last = reading[reading.length - 1] ?? (s >= 7 ? 7 : -1);
  const hl: Record<number, Tone> = {};
  reading.forEach((i) => (hl[i] = 'accent'));
  if (s >= 7) [1, 3, 6].forEach((i) => (hl[i] = 'danger'));
  /** A chip that arrives from the log in this step, with its landing delay. */
  const landing = (ch: Chip) => {
    const i = LOG.findIndex(([b, , t]) => `${b} ${t}` === ch.id);
    const k = reading.indexOf(i);
    return k >= 0 ? { i, delay: (s === 4 ? 1.3 : 0.4) + k * 1 } : null;
  };
  const paired: Record<number, [string, number]> = { 2: ['A 09:00', 0], 5: ['B 10:00', 1] };
  const pair = paired[s];

  return (
    <>
      <SceneTitle sub="who never left, and who was never seen coming in?">Door log with missing events</SceneTitle>
      <CodeBlock x={30} y={125} w={722} lineH={28} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5, 8], 2: [4], 3: [4, 9, 10], 4: [4, 5, 6, 7, 8], 5: [4], 6: [4, 5, 8], 7: [11, 12], 8: [] })} />
      <Table columns={['id', 'action', 'time']} colW={[44, 90, 88]} rowH={RH} x={TX} y={TY} rows={LOG} highlightRows={hl} dimRows={LOG.map((_, i) => i).filter((i) => s <= 6 && i < last && !reading.includes(i))} />

      {Object.entries(TRAY).map(([name, x]) => (
        <Box key={name} x={x} y={BY} w={280} h={145} dashed tag={name} tone={name === 'inside' ? 'info' : 'danger'} fill="none" show={s >= 1} />
      ))}
      <Label x={TRAY.inside} y={BY} size="sm" tone="faint" show={s >= 7} delay={s === 7 ? 1 : 0}>empty</Label>

      {chips.map((ch) => {
        const l = landing(ch);
        const [x, y] = pos(ch);
        return <Box key={ch.id} x={x} y={y} w={190} h={50} label={ch.id} labelSize="sm" mono tone={ch.tray === 'inside' ? 'info' : 'danger'} fill="soft" delay={l ? l.delay + 0.9 : s === 4 || s === 7 ? 0.3 : 0} />;
      })}
      {chips.map((ch) => {
        const l = landing(ch);
        return l ? <Travel key={`t${s}${ch.id}`} path={[[LOGX, ry(l.i)], pos(ch)]} label={ch.id} tone={ch.tray === 'inside' ? 'accent' : 'danger'} delay={l.delay} duration={0.9} absorb /> : null;
      })}
      {pair && (
        <g key={`pair${s}`}>
          <Box x={TRAY.inside} y={slotY(pair[1])} w={190} h={50} label={pair[0]} labelSize="sm" mono tone="info" fill="soft" from="none" />
          <Box x={TRAY.inside} y={slotY(pair[1])} w={250} h={50} tone="success" delay={1.3} />
          <Box x={TRAY.inside} y={slotY(pair[1])} w={250} h={50} label={`${pair[0]} → ${LOG[reading[0] ?? 0]?.[2]}`} labelSize="sm" mono tone="success" fill="soft" delay={1.3} />
          <Travel path={[[LOGX, ry(reading[0] ?? 0)], [TRAY.inside ?? 0, slotY(pair[1])]]} label={`out ${LOG[reading[0] ?? 0]?.[2]}`} tone="accent" delay={0.4} duration={0.9} absorb />
        </g>
      )}

      <Label key={`n${s}`} x={500} y={515} size="sm" weight={650} tone={exit ? 'success' : c.during(3, 4) || s === 8 ? 'danger' : 'muted'} show={s >= 1} delay={s === 1 || s >= 7 ? 0.4 : 1.4}>
        {c.pick({ 1: 'entries wait in the dictionary inside', 2: 'A came in and went out: a pair, nothing to report', 3: 'C goes out, but was never inside', 4: 'B is already inside: the 09:05 exit is missing', 5: 'out at 10:30 closes the 10:00 entry', 6: 'D comes in, and the log ends', 7: 'still inside at the end: no exit', 8: '{A, B, D} - {A, B, C} = {D}: B 09:05 is missed', 9: 'one pass, one dictionary: O(n)' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find entries without exits and exits without entries',
  steps: [
    { caption: 'A door log, oldest event first. A clean visit is an `in` followed by an `out` of the same badge. Some events are missing. Which ones have no partner?' },
    { caption: 'Keep a dictionary `inside`: badge → time it came in. A and B enter, so both are stored as **open entries**.', duration: 8000 },
    { caption: 'A goes out. `pop` takes A\'s open entry out of the dictionary. Entry and exit form a **pair**, so there is nothing to report.', duration: 7500 },
    { caption: 'C goes out, but `pop` finds no open entry and returns `None`. This is an **exit without an entry**.', duration: 7500 },
    {
      caption: 'B comes in **again** without having gone out. So the exit for 09:05 is missing: that older entry is an orphan, and 10:00 becomes the open one.',
      duration: 10000,
      checkpoint: {
        prompt: 'B is inside since 09:05. Now the log says: B, in, 10:00. What do you conclude?',
        options: ['The 10:00 entry is a mistake, ignore it', 'The exit for the 09:05 entry is missing', 'B has two open entries, keep both'],
        answer: 1,
        explanation: 'Nobody can enter twice in a row, so an exit went unrecorded. The older entry has no exit.',
      },
    },
    { caption: 'B goes out at 10:30. That closes the 10:00 entry.', duration: 6000 },
    { caption: 'D comes in at 11:00. There are no more events.', duration: 5500 },
    { caption: 'Whatever is **still inside** when the log ends never got an exit. D joins `no_exit`.', duration: 7000 },
    { caption: 'A trap: comparing the **sets** of badges, those that came in minus those that went out. It finds D, but B went out once, so its lost exit is missed.', duration: 10000 },
    { caption: 'In the interview: a dictionary of **open entries**. An exit closes one or is an orphan, a second entry exposes the first, and the leftovers never exited.' },
  ],
  Scene,
});

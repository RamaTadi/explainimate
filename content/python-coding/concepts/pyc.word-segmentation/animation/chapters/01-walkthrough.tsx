'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: position i accent · words on the first route info · words on the second route warning · dead end danger · success success
 */

const CODE = '@cache\ndef can_split(i):\n    if i == len(s):\n        return True\n    for w in words:\n        if s.startswith(w, i) and can_split(i+len(w)):\n            return True\n    return False';
const S = 'nowhereto'.split('');
const X = 60;
const CELL = 64;
const G = 6;
const Y = 480;
/** x of the cut in front of letter i. */
const cut = (i: number) => X + i * (CELL + G) - G / 2;

function Word({ from, to, label, y, tone, show, delay = 0 }: { from: number; to: number; label: string; y: number; tone: Tone; show: boolean; delay?: number }) {
  return <Box x={(cut(from) + cut(to)) / 2} y={y} w={cut(to) - cut(from) - 6} h={48} label={label} labelSize="sm" mono tone={tone} fill="soft" show={show} delay={delay} from="up" />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = c.pick({ 0: 0, 2: 3, 3: 7, 4: 0, 5: 2, 6: 7, 7: 0, 8: 9, 9: 9 });
  const known = s >= 4 && s <= 7;
  const withTo = s >= 8;
  const hl: Record<number, Tone> = {};
  const r1 = withTo ? 'success' : 'info';
  if (withTo) S.forEach((_, k) => { hl[k] = 'success'; });
  if (s === 3 || s === 6) { hl[7] = 'danger'; hl[8] = 'danger'; }
  const words = withTo ? ['now', 'no', 'here', 'where', 'to'] : ['now', 'no', 'here', 'where'];
  const lit = c.pick<number>({ 0: -1, 1: 0, 2: 2, 3: -1, 4: 1, 5: 3, 6: -1, 8: 4, 9: -1 });

  return (
    <>
      <SceneTitle sub="use every letter, only words from the list">Split a string into words</SceneTitle>
      <CodeBlock x={40} y={125} w={860} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6], 3: [5, 8], 4: [5, 6], 6: [1], 7: [8], 8: [3, 4], 9: [] })} />

      <Label x={X} y={424} anchor="start" size="sm" mono tone="muted">words</Label>
      {words.map((w, k) => (
        <Label key={w} x={X + 110 + [0, 72, 130, 217, 318][k]!} y={424} anchor="start" size="sm" mono weight={lit === k ? 700 : 500} tone={lit === k ? 'accent' : w === 'to' ? 'success' : 'ink'}>{w}</Label>
      ))}

      <Cells values={S} x={X} y={Y} cell={CELL} gap={G} indices={false} highlight={hl} />
      <Pointer x={cut(i)} y={Y + 38} label={`i = ${i}`} show={s >= 1} length={30} />

      <Word from={0} to={3} label="now" y={624} tone={r1} show={s >= 1 && s <= 3 || withTo} delay={s === 1 ? 0.7 : 0} />
      <Word from={3} to={7} label="here" y={624} tone={r1} show={s === 2 || s === 3 || withTo} delay={s === 2 ? 0.7 : 0} />
      <Word from={7} to={9} label="to" y={624} tone="success" show={withTo} delay={s === 8 ? 0.7 : 0} />
      <Word from={0} to={2} label="no" y={624} tone="warning" show={s >= 4 && s <= 6} delay={s === 4 ? 0.7 : 0} />
      <Word from={2} to={7} label="where" y={624} tone="warning" show={s === 5 || s === 6} delay={s === 5 ? 0.7 : 0} />
      <Label x={cut(7) + 10} y={624} anchor="start" size="sm" weight={650} tone="danger" show={s === 3} delay={0.8}>no word fits</Label>
      <Label x={cut(8) - 20} y={624} anchor="start" size="sm" weight={650} tone="danger" show={s === 6} delay={2}>already known</Label>

      <Label x={735} y={452} anchor="start" size="sm" mono tone="muted" show={s >= 3 && s <= 7}>cache</Label>
      <Box x={840} y={500} w={210} h={52} tone="faint" dashed fill="none" show={s >= 3 && s <= 7} />
      <Label x={755} y={500} anchor="start" size="sm" mono weight={700} tone="danger" show={s === 3 || known} delay={s === 3 ? 2.2 : 0}>{'7 → False'}</Label>
      {s === 3 && <Travel path={[[cut(8), 624], [840, 500]]} label="False" tone="danger" delay={1.3} duration={0.9} absorb />}
      {s === 6 && <Travel path={[[840, 500], [cut(8) + 40, 624]]} label="False" tone="danger" delay={0.9} duration={1} absorb />}

      <Label key={`a${s}`} x={X} y={685} anchor="start" size="sm" weight={650} tone={c.pick<Tone>({ 0: 'muted', 1: 'info', 4: 'warning', 7: 'danger', 8: 'success', 9: 'success' })} show={s !== 9} delay={s === 0 ? 0 : 1.2} wrap={880}>
        {c.pick({
          0: 'no spaces: where are the cuts?',
          1: 'first route: now',
          2: 'first route: now + here',
          3: 'letters "to" are left over: dead end',
          4: 'second route: no',
          5: 'second route: no + where, position 7 again',
          6: 'read the stored answer, no new work',
          7: "can_split(0) = False",
          8: 'now + here + to: can_split(0) = True',
        })}
      </Label>
      <Label x={X} y={685} anchor="start" size="sm" weight={650} tone="success" show={s === 9}>n positions × m words: at most n × m checks</Label>
    </>
  );
}

export default defineChapter({
  title: 'Can the string be split into dictionary words?',
  steps: [
    { caption: 'Can we cut `nowhereto` into words from the list, using **every** letter? The list has four words.' },
    { caption: '`can_split(i)` asks: can the rest **from position i** be split? Start at 0 and try the words in order. `now` fits.', duration: 7500 },
    { caption: 'Now ask the same question for the rest, from position 3. `here` fits.', duration: 5500 },
    { caption: 'From position 7 only `to` is left, and no word fits. This rest is a **dead end**. The function returns `False`, and `@cache` stores that answer.', duration: 9000 },
    { caption: 'Go back to position 0 and try the next word that fits: `no`.', duration: 5000 },
    { caption: 'From position 2, `where` fits. And we are at position 7 once more.', duration: 5500 },
    {
      caption: 'Position 7 is already in the cache: `False`. The words before it don’t matter, so nothing is worked out **twice**.',
      duration: 8000,
      checkpoint: {
        prompt: 'A different route has reached position 7 again. What does the function do?',
        options: ['Try all words from 7 again', 'Read the stored answer', 'Start again at 0'],
        answer: 1,
        explanation: 'The cache is keyed by i, and i = 7 was solved before.',
      },
    },
    { caption: 'No other word fits at position 0. Every route is a dead end, so the answer is **False**.', duration: 6000 },
    { caption: 'Add `to` to the list. Now the first route reaches the end of the string, and `i == len(s)` returns **True**.', duration: 7000 },
    { caption: 'In the interview: one question per **position**, try every word that fits, cache the answer. Without the cache the time can grow exponentially.' },
  ],
  Scene,
});

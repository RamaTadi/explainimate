'use client';
import { Box, CodeBlock, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the line and words being handled accent · counts info · top 5 success · uncleaned words danger
 */

const CODE = 'def top_words(path, k=5):\n    counts = Counter()\n    with open(path) as f:\n        for line in f:\n            for w in line.lower().split():\n                counts[w.strip(".,!?")] += 1\n    return counts.most_common(k)';
const LINES = ['The cat saw the dog.', 'The dog ran!', 'A cat ran, the dog saw.'];
const clean = (l: string) => l.toLowerCase().split(' ').map((w) => w.replace(/[.,!?]/g, ''));
const WORDS = LINES.map(clean);
const SEEN = ['the', 'cat', 'saw', 'dog', 'ran', 'a'];
const RANKED = ['the', 'dog', 'cat', 'saw', 'ran', 'a'];
const RAW: [string, number][] = [['The', 2], ['the', 2], ['dog', 2], ['dog.', 1], ['ran!', 1], ['ran,', 1]];
const LX = 60;
const lineY = (i: number) => 468 + i * 48;
const chipX = (i: number) => 88 + i * 78;
const CY = 655;
const WX = 590;
const BX = 700;
const ry = (r: number) => 450 + r * 50;
const count = (w: string, lines: number) => WORDS.slice(0, lines).flat().filter((v) => v === w).length;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Index of the line being handled, and how many lines are counted after the step. */
  const li = c.pick({ 0: -1, 1: 0, 4: 1, 5: 2, 6: -1 });
  const counted = c.pick({ 0: 0, 3: 1, 4: 2, 5: 3 });
  const flying = c.during(3, 5);
  const trap = s === 7;
  const ranked = s >= 6;
  const words = li >= 0 ? WORDS[li]! : [];
  const start = s === 3 ? 0.3 : 1.5;
  const land = (k: number) => start + 0.9 + k * 0.2;
  const order = ranked ? RANKED : SEEN;

  return (
    <>
      <SceneTitle sub="The and the are one word, and dog. is just dog">Top 5 words in a text file</SceneTitle>
      <CodeBlock x={40} y={125} w={710} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 2: [6], 4: [4, 5, 6], 6: [7], 7: [], 8: [] })} />

      <Label x={LX - 10} y={420} anchor="start" size="sm" mono tone="muted">notes.txt</Label>
      {LINES.map((l, k) => (
        <g key={k}>
          <Box x={LX + 180} y={lineY(k)} w={380} h={42} tone="accent" fill="soft" show={li === k} />
          <Label x={LX} y={lineY(k)} anchor="start" size="sm" mono opacity={li >= 0 && k < li ? 0.35 : 1}>{l}</Label>
        </g>
      ))}

      {words.map((w, k) => {
        const messy = s === 1 && w === 'dog';
        return (
          <g key={`${li}${k}`}>
            <Box x={chipX(k)} y={CY} w={72} h={48} label={messy ? 'dog.' : w} labelSize="sm" mono tone={messy ? 'warning' : 'accent'} delay={s === 1 || s === 4 || s === 5 ? 0.9 : 0} glow={s === 2 && w === 'dog'} />
            {(s === 1 || s === 4 || s === 5) && <Travel key={`d${s}${k}`} path={[[LX + 30 + k * 62, lineY(li)], [chipX(k), CY]]} label={messy ? 'dog.' : w} tone="accent" delay={0.2} duration={0.8} absorb />}
          </g>
        );
      })}
      <Label x={LX - 10} y={708} anchor="start" size="sm" mono tone="muted" show={s === 1} delay={1.1}>.lower().split()</Label>
      <Label x={LX - 10} y={708} anchor="start" size="sm" mono tone="accent" show={s === 2} delay={0.3}>.strip(".,!?")  dog. → dog</Label>

      <Label x={WX - 10} y={412} anchor="start" size="sm" mono tone={trap ? 'danger' : ranked ? 'success' : 'info'} show={s >= 3}>{trap ? 'counts without cleaning' : ranked ? 'most_common(5)' : 'counts'}</Label>
      {!trap && SEEN.map((w) => {
        const n = count(w, counted);
        const prev = flying ? count(w, counted - 1) : n;
        const row = order.indexOf(w);
        const cut = ranked && row === 5;
        const hits = words.map((v, k) => (v === w ? k : -1)).filter((k) => k >= 0);
        const tone: Tone = ranked ? 'success' : 'info';
        const at = (b: number) => (flying && b >= prev ? land(hits[b - prev] ?? 0) : 0);
        return (
          <Place key={w} x={0} y={ry(row)} show={n > 0} opacity={cut ? 0.3 : 1} delay={s === 6 ? 0.4 : 0}>
            <Label x={WX} anchor="start" size="sm" mono delay={prev === 0 ? at(0) : 0}>{w}</Label>
            {Array.from({ length: n }, (_, b) => <Box key={b} x={BX + b * 46} w={38} h={36} tone={cut ? 'muted' : tone} fill="soft" delay={at(b)} />)}
            <Label key={`n${n}`} x={BX + 180} anchor="start" size="sm" mono weight={650} tone={cut ? 'muted' : tone} delay={at(n - 1)}>{String(n)}</Label>
          </Place>
        );
      })}
      {flying && words.map((w, k) => (
        <Travel key={`f${s}${k}`} path={[[chipX(k), CY], [BX + (count(w, counted - 1) + words.slice(0, k).filter((v) => v === w).length) * 46, ry(SEEN.indexOf(w))]]} label={w} tone="info" delay={start + k * 0.2} duration={0.9} absorb />
      ))}

      {trap && RAW.map(([w, n], r) => (
        <g key={w}>
          <Label x={WX} y={ry(r)} anchor="start" size="sm" mono tone="danger" delay={0.3 + r * 0.15}>{w}</Label>
          {Array.from({ length: n }, (_, b) => <Box key={b} x={BX + b * 46} y={ry(r)} w={38} h={36} tone="danger" fill="soft" delay={0.3 + r * 0.15} />)}
          <Label x={BX + 180} y={ry(r)} anchor="start" size="sm" mono weight={650} tone="danger" delay={0.3 + r * 0.15}>{String(n)}</Label>
        </g>
      ))}
      <Label x={LX - 10} y={640} anchor="start" size="sm" tone="danger" wrap={440} show={trap} delay={1.4}>one word is split over several counts, and no error warns you</Label>
      <Label x={LX - 10} y={640} anchor="start" size="sm" tone="success" wrap={440} show={s >= 8} delay={0.4}>one line in memory at a time: fine for very large files</Label>
    </>
  );
}

export default defineChapter({
  title: 'Top 5 words in a text file',
  steps: [
    { caption: 'A small text file. Which 5 words are the most frequent? `The` and `the` must count as one word, and the full stop in `dog.` is not part of the word.', duration: 9000 },
    { caption: 'Read **one line at a time**. `lower()` makes everything lower case, and `split()` cuts the line at the spaces. `dog.` still has its full stop.', duration: 8500 },
    { caption: '`strip(".,!?")` removes those characters from both ends of a word. Now the words are **clean**.', duration: 6500 },
    { caption: 'Count them. A `Counter` is a dictionary made for counting: a new word starts at 0. `the` appears twice in this line.', duration: 8000 },
    {
      caption: 'The second line goes the same way. `the` rises to 3, `dog` to 2, and `ran` is new.',
      duration: 7000,
      checkpoint: {
        prompt: 'The count of "the" is 2. The next line is "The dog ran!". What is the count of "the" after it?',
        options: ['2, because The is a different word', '3'],
        answer: 1,
        explanation: 'lower() turns The into the before it is counted, so the count rises to 3.',
      },
    },
    { caption: 'The third line. Every word lands on its count, and `a` is new.', duration: 6500 },
    { caption: '`most_common(5)` sorts by count, largest first, and keeps five. `a` is sixth, so it is **left out**.', duration: 7500 },
    { caption: 'A trap: counting without cleaning. `The` and `the` are counted apart, and so are `dog` and `dog.`. These are some of the wrong counts.', duration: 9000 },
    { caption: 'In the interview: **clean, count, rank**, one line at a time. Counting n words is O(n), and memory depends on how many different words there are. Ask what counts as a word.' },
  ],
  Scene,
});

'use client';
import { Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: a accent · b info · the winning order and the answer success · wrong orders danger
 */

const CODE = 'def bigger_first(a, b):\n    if a + b > b + a:\n        return -1\n    if a + b < b + a:\n        return 1\n    return 0\n\ns.sort(key=cmp_to_key(bigger_first))\n"".join(s)';
/** Order of the texts after each step. */
const ORDER: Record<number, string[]> = { 0: ['5', '50', '56', '9'], 3: ['5', '56', '50', '9'], 4: ['56', '5', '50', '9'], 5: ['9', '56', '5', '50'] };
/** The pair compared in each step: a, b, a + b, b + a. */
const PAIR: Record<number, [string, string]> = { 2: ['5', '50'], 3: ['56', '50'], 4: ['56', '5'], 5: ['9', '56'] };
const X = 60;
const Y = 535;
const PX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const order = c.pick(ORDER);
  const pair = PAIR[s];
  const [a, b] = pair ?? ['', ''];
  const hl: Record<number, Tone> = {};
  order.forEach((v, i) => {
    if (pair && v === a) hl[i] = 'accent';
    if (pair && v === b) hl[i] = 'info';
    if (s === 6 || s === 8) hl[i] = 'success';
  });
  const waiting = c.pick<string[]>({ 0: [], 2: ['56', '9'], 3: ['9'], 5: [] });
  const trap = s === 7;
  const quoted = s >= 1;

  return (
    <>
      <SceneTitle sub="place the numbers side by side">Form the largest number</SceneTitle>
      <CodeBlock x={40} y={125} w={600} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 2: [2, 3], 6: [9], 7: [], 8: [] })} />

      <Label x={PX} y={165} anchor="start" size="sm" mono tone="accent" weight={650} show={!!pair}>{`a = "${a}"`}</Label>
      <Label x={PX} y={203} anchor="start" size="sm" mono tone="info" weight={650} show={!!pair}>{`b = "${b}"`}</Label>
      <Label key={`ab${s}`} x={PX} y={262} anchor="start" size="sm" mono weight={700} tone="success" show={!!pair} delay={0.5}>{`a + b = ${a}${b}`}</Label>
      <Label key={`ba${s}`} x={PX} y={300} anchor="start" size="sm" mono tone="muted" show={!!pair} delay={0.8}>{`b + a = ${b}${a}`}</Label>
      <Label key={`w${s}`} x={PX} y={360} anchor="start" size="sm" weight={650} tone="success" show={!!pair} delay={1.2}>{`${a} goes before ${b}`}</Label>

      <Cells values={order} keys={order} x={X} y={Y} cell={90} gap={14} indices={false} label={quoted ? 's (as text)' : 'nums'} highlight={hl} dim={order.map((_, i) => i).filter((i) => waiting.includes(order[i]!))} delay={pair ? 1.6 : 0} stagger={0} show={!trap} />
      <Label x={520} y={Y} anchor="start" size="sm" tone="muted" wrap={430} show={s === 0}>5, 50, 56, 9 gives 550569. Which order gives the most?</Label>
      <Label x={520} y={Y} anchor="start" size="sm" tone="muted" wrap={430} show={s === 1}>with text, + means join: "5" + "50" is "550"</Label>
      <Label x={520} y={Y} anchor="start" size="sm" tone="muted" wrap={430} show={s === 5} delay={2}>9 also beats 5 (95 against 59) and 50 (950 against 509)</Label>
      <Label x={X} y={660} anchor="start" size="lg" mono weight={700} tone="success" show={s === 6 || s === 8} delay={s === 6 ? 0.6 : 0}>956550</Label>

      <Table
        label="other ways to sort"
        columns={['sorted high to low as', 'order', 'result']}
        colW={[300, 230, 150]}
        rowH={56}
        x={60}
        y={490}
        rows={[['numbers', '56 50 9 5', '565095'], ['text', '9 56 50 5', '956505'], ['both orders tried', '9 56 5 50', '956550']]}
        highlightRows={{ 0: 'danger', 1: 'danger', 2: 'success' }}
        show={trap}
      />
    </>
  );
}

export default defineChapter({
  title: 'Arrange numbers to form the largest number',
  steps: [
    { caption: 'Put these four numbers side by side in any order. Which order makes the **largest** number?' },
    { caption: 'First turn the numbers into text. With text, `+` **joins** two pieces instead of adding them.', duration: 6500 },
    { caption: 'Take 5 and 50. There are only two ways to join them: **550** or 505. The first is larger, so 5 goes before 50. They already stand that way.', duration: 9500 },
    { caption: 'Now 56 and 50: **5650** beats 5056, so 56 moves in front of 50. The function returns −1, which tells the sort "a goes first".', duration: 9000 },
    {
      caption: '56 against 5: **565** beats 556. So 56 moves in front of 5 as well.',
      duration: 7500,
      checkpoint: {
        prompt: 'Which one goes first, 56 or 5? Try both orders.',
        options: ['56, because 565 > 556', '5, because 556 > 565', 'It makes no difference'],
        answer: 0,
        explanation: 'Joined, 56 then 5 gives 565 and 5 then 56 gives 556. The larger one wins.',
      },
    },
    { caption: '9 wins against everyone: against 56 it is **956** to 569. It moves to the very front.', duration: 8000 },
    { caption: 'The order is settled. Join the texts: **956550**.', duration: 5000 },
    { caption: 'A plain sort is not enough. High to low as numbers puts 56 first. As text it is closer, but 50 lands before 5. Only trying **both orders** gets it right.', duration: 10000 },
    {
      caption: 'In the interview: sort with a **comparator**, a function that compares two items. a goes before b if `a + b` is larger than `b + a`. Then join.',
      notes: 'The real sort may compare the pairs in a different order than shown here. The final order is the same.',
    },
  ],
  Scene,
});

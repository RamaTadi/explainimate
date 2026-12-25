'use client';
import { Fragment } from 'react';
import { Box, Counter, Dim, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   in-bag cells info · out-of-bag cells faint (dashed) · OOB vote in flight warning
 *   correct success · wrong danger · the score accent
 * Bags are fixed illustrative bootstrap draws of 8 rows from A–H (counts per row).
 */

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const TRUE = ['spam', 'not', 'spam', 'not', 'spam', 'not', 'spam', 'not'];
// times each row was drawn into each tree's bootstrap sample (0 = out of bag)
const BAGS = [
  [2, 1, 0, 1, 0, 2, 1, 1],
  [0, 1, 2, 1, 1, 0, 1, 2],
  [1, 1, 1, 2, 0, 1, 2, 0],
  [2, 0, 1, 0, 2, 1, 0, 2],
];
// OOB vote per row (only trees with a 0 in that column vote)
const OOB_PRED = ['spam', 'not', 'spam', 'not', 'spam', 'not', 'not', 'not'];
const cx = (i: number) => 250 + i * 90;
const cy = (t: number) => 250 + t * 72;
const E = 4;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const focusE = c.during(2, 3);
  const all = c.at(4) && s <= 7;
  const correct = OOB_PRED.filter((p, i) => p === TRUE[i]).length;

  return (
    <>
      <SceneTitle sub="test each tree on the rows it never saw">Out-of-bag error</SceneTitle>

      <Dim when={final} to={0.12}>
        {ROWS.map((r, i) => (
          <Label key={r} x={cx(i)} y={192} size="sm" weight={650} mono tone={focusE && i === E ? 'accent' : 'ink'}>
            {r}
          </Label>
        ))}
        {BAGS.map((bag, t) => (
          <Fragment key={t}>
            <Label x={170} y={cy(t)} anchor="end" size="sm" tone="info">
              {`tree ${t + 1}`}
            </Label>
            {bag.map((n, i) => {
              const out = n === 0;
              const dimmed = focusE && i !== E;
              const sawE = s === 3 && i === E && !out;
              const tone: Tone = sawE ? 'danger' : out ? (s >= 1 ? 'faint' : 'info') : 'info';
              return (
                <Box
                  key={i}
                  x={cx(i)}
                  y={cy(t)}
                  w={76}
                  h={56}
                  label={out ? (s >= 1 ? 'out' : '×0') : `×${n}`}
                  labelSize="sm"
                  mono
                  tone={tone}
                  fill={out && s >= 1 ? 'none' : 'soft'}
                  dashed={out && s >= 1}
                  opacity={dimmed ? 0.25 : 1}
                  glow={focusE && i === E && out}
                  glowTone="warning"
                  delay={t * 0.08}
                />
              );
            })}
          </Fragment>
        ))}
        <Label x={cx(E)} y={515} size="xs" tone="danger" show={s === 3}>
          trees 2 and 4 trained on E: no vote
        </Label>

        {/* true label row */}
        <Label x={170} y={560} anchor="end" size="sm" tone="muted" show={c.at(2)}>
          true
        </Label>
        {TRUE.map((v, i) => (
          <Label key={`t${i}`} x={cx(i)} y={560} size="xs" mono tone="muted" show={(focusE && i === E) || all}>
            {v}
          </Label>
        ))}

        {/* OOB votes for E travel down */}
        {focusE &&
          [0, 2].map((t) => <Travel key={`ve${t}-${s}`} path={[[cx(E), cy(t)], [cx(E) + 30, cy(t)], [cx(E) + 30, 620]]} tone="warning" w={22} h={22} duration={1} delay={0.6 + t * 0.2} absorb />)}

        {/* OOB predictions row */}
        <Label x={170} y={630} anchor="end" size="sm" tone="warning" show={c.at(2)}>
          OOB vote
        </Label>
        {OOB_PRED.map((p, i) => {
          const ok = p === TRUE[i];
          const visible = (focusE && i === E) || all;
          return (
            <Box key={`p${i}`} x={cx(i)} y={630} w={80} h={46} label={p} labelSize="xs" mono tone={ok ? 'success' : 'danger'} fill="soft" show={visible} delay={focusE ? 1.8 : 0.3 + i * 0.25} glow={all && !ok} glowTone="danger" />
          );
        })}

        <Label x={585} y={148} size="sm" tone="success" show={c.during(6, 6)}>
          every row trains some trees and tests the others
        </Label>
        <Label x={585} y={148} size="sm" tone="warning" show={c.during(7, 7)}>
          each row is judged by only about a third of the trees
        </Label>

        {/* the score */}
        <Counter x={620} y={712} value={c.at(5) ? (correct / ROWS.length) * 100 : 0} format={(v) => `OOB accuracy ${v.toFixed(1)}%`} size="md" tone="accent" show={c.during(5, 7)} />
        <Label x={250} y={712} size="sm" tone="muted" show={c.during(5, 7)}>
          {`${correct} of ${ROWS.length} right`}
        </Label>
      </Dim>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Judge each row only by trees that never saw it.
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        A validation score with no held-out data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The rows left out',
  steps: [
    { caption: 'A bagged ensemble of four trees. Each row of the grid shows one tree\'s bootstrap sample: how many times each email A to H was drawn for it.', duration: 8000 },
    { caption: 'The dashed cells are rows a tree **never** saw: its **out-of-bag** rows. Drawing with replacement leaves out about a third of the rows for each tree.', duration: 8500 },
    { caption: 'Take email E. Trees 1 and 3 never trained on it, so they can test it fairly. Both vote **spam**, and E really is spam: correct.', duration: 9000 },
    {
      caption: 'Tree 2 and tree 4 trained on E, so they must **not** vote. Asking them is like grading a student on a question they already saw the answer to.',
      checkpoint: {
        prompt: 'Should tree 2 also vote on email E?',
        options: ['Yes, more votes are better', 'No, it trained on E'],
        answer: 1,
        explanation: 'Tree 2 learned from E, so its answer is too optimistic. Only trees that never saw a row can test it honestly.',
      },
      duration: 9000,
    },
    { caption: 'Do the same for **every row**: each is predicted only by the trees that left it out. Seven predictions match the true label; G is wrong.', duration: 9500 },
    { caption: 'The **OOB score** is the accuracy of those predictions: 7 of 8, so **87.5%**, an OOB error of 12.5%.', duration: 7500 },
    { caption: 'It is **free**: no rows are held back. Every row trains some trees and tests the others, all from one training run. That makes it handy for comparing a forest\'s settings.', duration: 9500 },
    { caption: 'Limits: each row is judged by only about a third of the trees, so the score is slightly pessimistic. And if you tune heavily on it, still report a final, untouched test set.', duration: 9500 },
    { caption: 'Interview answer: each bagged model leaves out about a third of the rows. Predicting each row with only the models that never saw it gives the out-of-bag error, a free validation estimate.', duration: 9500 },
  ],
  Scene,
});

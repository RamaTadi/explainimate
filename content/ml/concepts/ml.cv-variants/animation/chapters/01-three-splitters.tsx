'use client';
import { Fragment } from 'react';
import { Box, Label, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training rows info · validation fold accent · unused (future) rows faint · problems danger
 * Each row shows ONE round of a 3-fold split; the validation fold is highlighted. Illustrative data.
 */

type Kind = 'train' | 'val' | 'unused';
interface Row {
  id: string;
  label: string;
  cells: readonly string[];
  kinds: readonly Kind[];
  bad?: readonly number[]; // cells to ring as a problem
}

const fromFold = (folds: readonly number[]): Kind[] => folds.map((f) => (f === 0 ? 'val' : 'train'));
const CLASS = ['−', '+', '−', '−', '−', '−', '+', '+', '−', '−', '−', '−'];
const USERS = ['A', 'A', 'A', 'B', 'B', 'C', 'C', 'C', 'D', 'D', 'E', 'E'];
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const fwd = (trainTo: number, valTo: number): Kind[] => MONTHS.map((_, i) => (i < trainTo ? 'train' : i < valTo ? 'val' : 'unused'));

const LANES = [
  {
    id: 'strat', y: 132, h: 168, problem: 'a rare class', fix: 'stratified k-fold', step: 1,
    rows: [
      { id: 's-plain', label: 'shuffled', cells: CLASS, kinds: fromFold([0, 1, 2, 0, 2, 0, 1, 2, 0, 1, 2, 1]), bad: [0, 3, 5, 8] },
      { id: 's-good', label: 'stratified', cells: CLASS, kinds: fromFold([0, 1, 2, 0, 1, 2, 0, 2, 1, 0, 1, 2]) },
    ] as Row[],
  },
  {
    id: 'group', y: 312, h: 168, problem: 'many rows per user', fix: 'group k-fold', step: 2,
    rows: [
      { id: 'g-plain', label: 'shuffled', cells: USERS, kinds: fromFold([0, 1, 2, 1, 0, 2, 0, 1, 2, 0, 1, 2]), bad: [0, 4, 6, 9] },
      { id: 'g-good', label: 'grouped', cells: USERS, kinds: fromFold([1, 1, 1, 0, 0, 2, 2, 2, 0, 0, 1, 2]).map((k, i) => (i === 11 ? 'train' : k)) },
    ] as Row[],
  },
  {
    id: 'time', y: 492, h: 252, problem: 'rows in time order', fix: 'time-series split', step: 3,
    rows: [
      { id: 't-plain', label: 'shuffled', cells: MONTHS, kinds: fromFold([1, 0, 2, 1, 0, 2, 1, 2, 0, 1, 0, 2]), bad: [1, 4, 8, 10] },
      { id: 't-r1', label: 'round 1', cells: MONTHS, kinds: fwd(3, 6) },
      { id: 't-r2', label: 'round 2', cells: MONTHS, kinds: fwd(6, 9) },
      { id: 't-r3', label: 'round 3', cells: MONTHS, kinds: fwd(9, 12) },
    ] as Row[],
  },
];

const CX = (i: number) => 362 + i * 48;
const TONE: Record<Kind, Tone> = { train: 'info', val: 'accent', unused: 'faint' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(5);
  const summary = s === 4;

  return (
    <>
      <SceneTitle sub="split the way new data will arrive">Choosing a cross-validation splitter</SceneTitle>

      {!final &&
        LANES.map((lane) => {
          const active = s === lane.step || summary;
          const open = s >= lane.step;
          return (
            <Fragment key={lane.id}>
              <Swimlane x={40} y={lane.y} w={920} h={lane.h} tone={active ? 'accent' : 'muted'} active={active} dim={s > 0 && !active} title={open ? `${lane.problem} → ${lane.fix}` : lane.problem} />
              {lane.rows.map((row, ri) => {
                const ry = lane.y + 92 + ri * (lane.id === 'time' ? 44 : 48);
                const isPlain = ri === 0;
                const visible = isPlain ? s >= 0 && !summary : open;
                const faded = (isPlain && open && !summary) || (!active && s > 0);
                return (
                  <Fragment key={row.id}>
                    <Label x={330} y={ry} anchor="end" size="sm" tone={isPlain ? 'muted' : 'ink'} show={visible} opacity={faded ? 0.45 : 1}>
                      {row.label}
                    </Label>
                    {row.cells.map((v, i) => {
                      const k = row.kinds[i]!;
                      const problem = isPlain && active && (row.bad ?? []).includes(i);
                      return (
                        <Box
                          key={i}
                          x={CX(i)}
                          y={ry}
                          w={42}
                          h={34}
                          radius={6}
                          fill={k === 'unused' ? 'none' : 'soft'}
                          tone={problem ? 'danger' : TONE[k]}
                          dashed={k === 'unused'}
                          label={v}
                          mono
                          labelSize="sm"
                          glow={problem}
                          glowTone="danger"
                          show={visible}
                          opacity={faded && !problem ? 0.45 : 1}
                          delay={isPlain ? 0 : 0.5 + ri * 0.35 + i * 0.03}
                        />
                      );
                    })}
                  </Fragment>
                );
              })}
            </Fragment>
          );
        })}

      {/* one-line verdicts for the shuffled rows */}
      <Label x={60} y={242} anchor="start" size="xs" tone="danger" wrap={150} show={s === 1}>
        validation fold has no + rows
      </Label>
      <Label x={60} y={422} anchor="start" size="xs" tone="danger" wrap={150} show={s === 2}>
        A, B, C, D sit on both sides
      </Label>
      <Label x={60} y={630} anchor="start" size="xs" tone="danger" wrap={150} show={s === 3}>
        trains on later months
      </Label>
      <Label x={60} y={242} anchor="start" size="xs" tone="success" wrap={150} show={summary}>
        same class ratio per fold
      </Label>
      <Label x={60} y={422} anchor="start" size="xs" tone="success" wrap={150} show={summary}>
        scores unseen users
      </Label>
      <Label x={60} y={630} anchor="start" size="xs" tone="success" wrap={150} show={summary}>
        always past → future
      </Label>

      <Box x={500} y={380} w={820} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={335} size="md" wrap={760} show={final}>
        Copy deployment in the split
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        rare class → stratified · new users → group · future dates → time-series split
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three splitters side by side',
  steps: [
    { caption: 'Plain k-fold **shuffles** rows into folds, which assumes rows are independent and from the same population. Here are three datasets where that is false. Each row shows one round: orange cells are the validation fold, blue cells train.', duration: 11000 },
    { caption: 'A **rare class**: 3 positive rows out of 12. Shuffling left this validation fold with **no positives**, so recall cannot be measured. **Stratified** k-fold splits each class separately: every fold gets exactly one + row.', duration: 11000 },
    { caption: '**Several rows per user.** Shuffled, users A to D appear in training *and* validation, so the model is partly recognising people it has seen. **Group** k-fold keeps each user in one fold: validation holds all of B and D, users the model has never met.', duration: 12000 },
    {
      caption: '**Rows in time order**, months 1 to 12. Shuffling trains on later months to predict earlier ones. A **time-series split** trains on the past and validates on the next block, then grows the window: 1–3 → 4–6, 1–6 → 7–9, 1–9 → 10–12.',
      checkpoint: {
        prompt: 'You are building a model to forecast next month’s sales. Which split matches how it will be used?',
        options: ['Shuffled k-fold', 'Stratified k-fold', 'Train on earlier months, validate on later ones'],
        answer: 2,
        explanation: 'In use the model only ever sees the past and predicts the future, so validation must do the same. Shuffling leaks future months into training.',
      },
      duration: 13000,
    },
    { caption: 'Side by side: stratified folds keep the class ratio, group folds keep each user together, time folds only look backward. Each one makes the validation score answer the question the business will ask.', duration: 10000 },
    { caption: 'Interview answer: match the split to deployment. Stratify for rare classes, group by user, patient or device so you score unseen ones, and for time-ordered data always train on the past and validate on the future.', duration: 10000 },
  ],
  Scene,
});

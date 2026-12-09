'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Cell = 'TP' | 'FN' | 'FP' | 'TN';
// 10 transactions; 3 are really fraud. The model flags #1, #3, #5, #6.
const TX: { n: number; fraud: boolean; flag: boolean; at: number }[] = [
  { n: 1, fraud: true, flag: true, at: 1 },
  { n: 2, fraud: true, flag: false, at: 2 },
  { n: 3, fraud: false, flag: true, at: 3 },
  { n: 4, fraud: false, flag: false, at: 4 },
  { n: 5, fraud: true, flag: true, at: 5 },
  { n: 6, fraud: false, flag: true, at: 5 },
  { n: 7, fraud: false, flag: false, at: 5 },
  { n: 8, fraud: false, flag: false, at: 5 },
  { n: 9, fraud: false, flag: false, at: 5 },
  { n: 10, fraud: false, flag: false, at: 5 },
];
const cellOf = (t: { fraud: boolean; flag: boolean }): Cell => (t.fraud ? (t.flag ? 'TP' : 'FN') : t.flag ? 'FP' : 'TN');

// matrix geometry: rows = what it really was, columns = what the model said
const GX = 540;
const GY = 250;
const CW = 210;
const CH = 170;
const CELL: Record<Cell, { cx: number; cy: number; tone: Tone; name: string; small: number; big: string }> = {
  TP: { cx: GX + CW / 2, cy: GY + CH / 2, tone: 'success', name: 'TP · caught', small: 2, big: '8' },
  FN: { cx: GX + CW * 1.5, cy: GY + CH / 2, tone: 'danger', name: 'FN · missed', small: 1, big: '2' },
  FP: { cx: GX + CW / 2, cy: GY + CH * 1.5, tone: 'warning', name: 'FP · false alarm', small: 2, big: '24' },
  TN: { cx: GX + CW * 1.5, cy: GY + CH * 1.5, tone: 'muted', name: 'TN', small: 5, big: '966' },
};
const CELLS: Cell[] = ['TP', 'FN', 'FP', 'TN'];

const NOW: Record<number, string> = {
  1: '#1: really fraud, model says fraud',
  2: '#2: really fraud, model says legit',
  3: '#3: really legit, model says fraud',
  4: '#4: really legit, model says legit',
  5: '#5 to #10: the rest drop in',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 9;
  const scaled = s === 8;
  const tokens = !scaled && !final;

  // slot of each token inside its cell, in arrival order
  const seen: Record<Cell, number> = { TP: 0, FN: 0, FP: 0, TN: 0 };
  const slot = TX.map((t) => seen[cellOf(t)]++);
  const count = (k: Cell) => TX.filter((t) => cellOf(t) === k && s >= t.at).length;
  const cur = s >= 1 && s <= 4 ? TX[s - 1] : undefined;
  const focusCell: Cell | null = cur ? cellOf(cur) : null;

  return (
    <>
      <SceneTitle sub="actual class versus predicted class, counted">Confusion matrix</SceneTitle>

      {/* the matrix */}
      <Label x={GX + CW / 2} y={GY - 40} size="sm" weight={650} show={!final}>
        {'model says\nfraud'}
      </Label>
      <Label x={GX + CW * 1.5} y={GY - 40} size="sm" weight={650} show={!final}>
        {'model says\nlegit'}
      </Label>
      <Label x={GX - 16} y={GY + CH / 2} anchor="end" size="sm" weight={650} tone="danger" show={!final}>
        {'really\nfraud'}
      </Label>
      <Label x={GX - 16} y={GY + CH * 1.5} anchor="end" size="sm" weight={650} show={!final}>
        {'really\nlegit'}
      </Label>
      {CELLS.map((k) => {
        const g = CELL[k];
        const lit = focusCell === k || (s === 7 && (k === 'TP' || k === 'TN'));
        const named = s >= 1 && (count(k) > 0 || scaled);
        return (
          <Box key={k} x={g.cx} y={g.cy} w={CW - 8} h={CH - 8} tone={named ? g.tone : 'faint'} fill={lit ? 'soft' : 'surface'} glow={lit && s === 7} show={!final}>
            <Label x={-CW / 2 + 18} y={-CH / 2 + 30} anchor="start" size="xs" weight={650} tone={named ? g.tone : 'faint'}>
              {named ? g.name : ''}
            </Label>
            <Label x={CW / 2 - 22} y={CH / 2 - 30} anchor="end" size="md" weight={700} mono tone="ink" show={named && !scaled}>
              {String(count(k))}
            </Label>
            <Label y={16} size="xl" weight={700} mono tone={g.tone === 'muted' ? 'ink' : g.tone} show={scaled}>
              {g.big}
            </Label>
          </Box>
        );
      })}

      {/* the transactions */}
      <Label x={60} y={200} anchor="start" size="sm" tone="muted" show={tokens && s < 6}>
        10 transactions to check
      </Label>
      {TX.map((t, i) => {
        const done = s >= t.at;
        const k = cellOf(t);
        const g = CELL[k];
        const j = slot[i] ?? 0;
        const x = done ? g.cx - 58 + (j % 3) * 58 : 90 + (i % 5) * 76;
        const y = done ? g.cy + 4 + Math.floor(j / 3) * 44 : 270 + Math.floor(i / 5) * 62;
        return (
          <Box
            key={t.n}
            x={x}
            y={y}
            w={52}
            h={38}
            radius={8}
            label={`#${t.n}`}
            labelSize="xs"
            mono
            tone={t.fraud ? 'danger' : 'muted'}
            fill="soft"
            glow={s === t.at && s <= 4}
            show={tokens}
            delay={done && t.at === 5 ? (i - 4) * 0.12 : 0}
          />
        );
      })}
      <Label x={60} y={410} anchor="start" size="xs" tone="danger" show={tokens && s < 6}>
        red = really fraud
      </Label>
      <Label x={250} y={410} anchor="start" size="xs" tone="muted" show={tokens && s < 6}>
        grey = really legit
      </Label>
      <Label x={60} y={480} anchor="start" size="sm" weight={650} tone="accent" wrap={440} show={s >= 1 && s <= 5}>
        {c.pick(NOW) ?? ''}
      </Label>

      {/* reading the names */}
      <Box x={245} y={300} w={370} h={190} tone="accent" fill="soft" show={s === 6}>
        <Label y={-60} size="sm" weight={650}>
          FP = said positive, was false
        </Label>
        <Label y={-14} size="sm" tone="muted">
          2nd word: the model's answer
        </Label>
        <Label y={26} size="sm" tone="muted">
          1st word: right or wrong?
        </Label>
        <Label y={68} size="xs" tone="muted">
          positive = what we look for
        </Label>
      </Box>
      <Label x={60} y={270} anchor="start" size="sm" weight={650} tone="success" wrap={440} show={s === 7}>
        correct answers sit on the diagonal
      </Label>
      <Label x={60} y={350} anchor="start" size="md" weight={650} mono show={s === 7}>
        (2 + 5) ÷ 10 = 70%
      </Label>
      <Label x={60} y={410} anchor="start" size="xs" tone="muted" show={s === 7}>
        accuracy = (TP + TN) ÷ total
      </Label>
      <Label x={60} y={260} anchor="start" size="sm" weight={650} wrap={420} show={scaled}>
        Scale up: 1,000 transactions, 10 fraud.
      </Label>
      <Label x={60} y={390} anchor="start" size="sm" tone="muted" wrap={420} show={scaled}>
        Accuracy says 97.4%. The matrix shows 2 frauds got through and 24 honest customers were flagged.
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={300} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          TP caught · FN missed · FP false alarm · TN
        </Label>
        <Label y={-10} size="sm" wrap={760}>
          Rows: what each example really was. Columns: what the model said.
        </Label>
        <Label y={70} size="sm" wrap={760} tone="muted">
          Accuracy, precision and recall are all computed from these four counts.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Every prediction lands in one of four cells',
  steps: [
    { caption: 'Accuracy said how often a model is wrong, not **how**. A **confusion matrix** sorts every prediction by two questions: what was it really (rows), and what did the model say (columns)?', duration: 8000 },
    { caption: 'Transaction #1 is really fraud, and the model says fraud. It lands in the top-left cell: a **true positive (TP)**, a fraud caught. "Positive" means the class we are looking for.', duration: 8000 },
    { caption: '#2 is really fraud, but the model says legit. That is a **false negative (FN)**: fraud that got through.' },
    { caption: '#3 is honest, but the model says fraud. That is a **false positive (FP)**: a false alarm on a real customer.' },
    { caption: '#4 is honest and the model says legit: a **true negative (TN)**. Nothing to do, and nothing wrong.' },
    {
      caption: 'The remaining six drop in. #6 is honest but flagged, so it joins #3 as a false alarm. Final counts: TP 2, FN 1, FP 2, TN 5, adding up to all 10.',
      checkpoint: {
        prompt: 'Transaction #6 is really legit, but the model flags it as fraud. Which cell does it land in?',
        options: ['TP', 'FN', 'FP', 'TN'],
        answer: 2,
        explanation: 'The model said positive (fraud) and was wrong, so it is a false positive: a false alarm.',
      },
      duration: 8000,
    },
    { caption: 'Reading the names: the **second word** is what the model said, positive or negative. The **first word** is whether it was right. So a false positive is "said fraud, was wrong".', duration: 8500 },
    { caption: 'The correct predictions sit on the **diagonal**: TP and TN. So accuracy is (TP + TN) ÷ total = 7 ÷ 10 = 70%. Every other metric is built from these same four counts.', duration: 8000 },
    { caption: 'At real scale the matrix earns its keep. 1,000 transactions, 10 fraud: accuracy says 97.4%, but the matrix shows **2 frauds missed** and **24 honest customers flagged**. Those cost different things.', duration: 9000 },
    { caption: 'The interview line: a confusion matrix counts predictions by actual versus predicted class: TP caught, FN missed, FP false alarm, TN. It shows which kind of error the model makes, and every classification metric comes from those four counts.', duration: 9500 },
  ],
  Scene,
});

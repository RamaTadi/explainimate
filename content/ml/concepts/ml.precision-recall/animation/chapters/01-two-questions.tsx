'use client';
import { Box, Counter, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// 1,000 transactions, 10 fraud. 32 alerts: 8 fraud (TP) + 24 honest (FP). 2 fraud missed (FN). 966 TN.
const FRAUD_SLOTS = new Set([1, 4, 9, 12, 18, 22, 27, 30]);
const BX = 300; // flagged box center
const BY = 350;
const dotX = (i: number) => BX - 175 + (i % 8) * 50;
const dotY = (i: number) => BY - 50 + Math.floor(i / 8) * 50;
const MISS_X = 600;
const PX = 670; // right panel left edge

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 9;
  const dots = !final && s !== 7;
  const precisionFocus = c.during(2, 3);
  const recallFocus = c.during(4, 5);

  const flaggedTone = (fraud: boolean): Tone => (fraud ? 'danger' : 'muted');

  return (
    <>
      <SceneTitle sub="same alerts, two different questions">Precision and recall</SceneTitle>

      {/* the alerts */}
      <Box x={BX} y={BY} w={460} h={250} tone={precisionFocus ? 'accent' : 'faint'} fill={precisionFocus ? 'soft' : 'surface'} glow={s === 3} show={dots}>
        <Label x={-214} y={-100} anchor="start" size="sm" weight={650} tone={precisionFocus ? 'accent' : 'ink'}>
          32 alerts (flagged)
        </Label>
      </Box>
      {Array.from({ length: 32 }, (_, i) => {
        const fraud = FRAUD_SLOTS.has(i);
        const glow = recallFocus && fraud;
        const dim = recallFocus && !fraud;
        return (
          <Box
            key={i}
            x={dotX(i)}
            y={dotY(i)}
            w={30}
            h={30}
            radius={15}
            fill={fraud ? 'solid' : 'soft'}
            tone={flaggedTone(fraud)}
            glow={glow && s === 5}
            show={dots}
            delay={i * 0.015}
            {...(dim ? { opacity: 0.25 } : {})}
          />
        );
      })}
      {[0, 1].map((i) => (
        <Box
          key={`miss${i}`}
          x={MISS_X}
          y={BY - 25 + i * 50}
          w={30}
          h={30}
          radius={15}
          fill="solid"
          tone="danger"
          glow={s === 5}
          show={dots}
          {...(precisionFocus ? { opacity: 0.25 } : {})}
        />
      ))}
      <Label x={MISS_X} y={BY - 80} size="xs" tone="danger" weight={650} show={dots}>
        2 missed
      </Label>
      <Label x={60} y={520} anchor="start" size="xs" tone="danger" show={dots}>
        red = really fraud (10 in all)
      </Label>
      <Label x={330} y={520} anchor="start" size="xs" tone="muted" show={dots}>
        grey = honest customer
      </Label>
      <Label x={60} y={560} anchor="start" size="xs" tone="faint" show={dots}>
        not drawn: 966 honest transactions, correctly left alone
      </Label>

      {/* confusion-matrix names */}
      <Label x={PX} y={260} anchor="start" size="sm" tone="danger" weight={650} show={s === 1}>
        TP = 8: red in the box
      </Label>
      <Label x={PX} y={320} anchor="start" size="sm" tone="muted" weight={650} show={s === 1}>
        FP = 24: grey in the box
      </Label>
      <Label x={PX} y={380} anchor="start" size="sm" tone="danger" weight={650} show={s === 1}>
        FN = 2: red outside it
      </Label>

      {/* precision */}
      <Label x={PX} y={240} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={precisionFocus}>
        Of what we flagged, how many were right?
      </Label>
      <Label x={PX} y={330} anchor="start" size="sm" mono show={s === 3}>
        TP ÷ (TP + FP)
      </Label>
      <Label x={PX} y={375} anchor="start" size="sm" mono show={s === 3}>
        8 ÷ 32
      </Label>
      <Counter x={PX} y={450} anchor="start" value={25} format={(v) => `${v.toFixed(0)}%`} size="xl" tone="accent" label="PRECISION" show={s === 3} />

      {/* recall */}
      <Label x={PX} y={240} anchor="start" size="sm" weight={650} tone="danger" wrap={300} show={recallFocus}>
        Of all real fraud, how much did we find?
      </Label>
      <Label x={PX} y={330} anchor="start" size="sm" mono show={s === 5}>
        TP ÷ (TP + FN)
      </Label>
      <Label x={PX} y={375} anchor="start" size="sm" mono show={s === 5}>
        8 ÷ 10
      </Label>
      <Counter x={PX} y={450} anchor="start" value={80} format={(v) => `${v.toFixed(0)}%`} size="xl" tone="danger" label="RECALL" show={s === 5} />

      {/* same top, different bottom */}
      <Box x={815} y={270} w={310} h={150} tone="accent" fill="soft" show={s === 6}>
        <Label y={-42} size="sm" weight={650} tone="accent">
          precision
        </Label>
        <Label y={0} size="sm" weight={650} mono>
          TP ÷ all flagged
        </Label>
        <Label y={42} size="xs" tone="muted">
          false alarms pull it down
        </Label>
      </Box>
      <Box x={815} y={450} w={310} h={150} tone="danger" fill="soft" show={s === 6}>
        <Label y={-42} size="sm" weight={650} tone="danger">
          recall
        </Label>
        <Label y={0} size="sm" weight={650} mono>
          TP ÷ all real fraud
        </Label>
        <Label y={42} size="xs" tone="muted">
          misses pull it down
        </Label>
      </Box>

      {/* the trade-off */}
      <Box x={270} y={330} w={400} h={200} tone="muted" show={s === 7}>
        <Label y={-60} size="sm" weight={650}>
          flag all 1,000
        </Label>
        <Label y={0} size="md" mono tone="danger" weight={650}>
          recall 100%
        </Label>
        <Label y={50} size="md" mono tone="faint" weight={650}>
          precision 1%
        </Label>
      </Box>
      <Box x={730} y={330} w={400} h={200} tone="muted" show={s === 7}>
        <Label y={-60} size="sm" weight={650}>
          flag only the surest one
        </Label>
        <Label y={0} size="md" mono tone="accent" weight={650}>
          precision 100%
        </Label>
        <Label y={50} size="md" mono tone="faint" weight={650}>
          recall 10%
        </Label>
      </Box>
      <Label x={500} y={510} size="sm" weight={600} wrap={860} show={s === 7}>
        Either number alone is easy to game. Report both.
      </Label>

      <Label x={500} y={640} size="sm" weight={600} wrap={880} show={s === 8}>
        Misses costly (cancer, fraud losses): favour recall. False alarms costly (spam filter, few investigators): favour precision.
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={300} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          precision = TP ÷ (TP + FP)
        </Label>
        <Label y={-40} size="md" weight={650}>
          recall = TP ÷ (TP + FN)
        </Label>
        <Label y={50} size="sm" wrap={760} tone="muted">
          Precision: how often an alert is right. Recall: how much of the real thing was caught.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Two questions about the same alerts',
  steps: [
    { caption: 'A fraud model checks 1,000 transactions; 10 are really fraud. It raises **32 alerts** (the box). Red dots are real fraud, grey dots are honest customers it flagged.', duration: 8000 },
    { caption: 'In confusion-matrix terms: **8 TP** (red inside the box), **24 FP** (grey inside), **2 FN** (red outside, missed). The 966 honest transactions left alone are TN and play no part here.', duration: 9000 },
    { caption: 'An investigator working the alerts asks: **of what we flagged, how many were right?** That is **precision**. Only the box matters.', duration: 7000 },
    {
      caption: 'Precision = TP ÷ (TP + FP) = 8 ÷ 32 = **25%**. Three in four alerts are false alarms.',
      checkpoint: {
        prompt: '32 alerts, 8 of them real fraud. What is the precision?',
        options: ['8%', '25%', '80%', '97%'],
        answer: 1,
        explanation: 'Precision divides true positives by everything flagged: 8 / 32 = 25%.',
      },
      duration: 6500,
    },
    { caption: 'A manager asks the other question: **of all the real fraud, how much did we find?** That is **recall**. Now only the red dots matter, inside or outside the box.', duration: 7500 },
    { caption: 'Recall = TP ÷ (TP + FN) = 8 ÷ 10 = **80%**. The model finds most of the fraud.', duration: 6000 },
    { caption: 'Both have TP on top; only the bottom differs. Precision divides by **what was flagged**, so false alarms hurt it. Recall divides by **what was really there**, so misses hurt it.', duration: 8500 },
    { caption: 'They pull against each other. Flag everything: recall 100%, precision 1%. Flag only the surest case: precision 100%, recall 10%. One number alone is easy to game.', duration: 8500 },
    { caption: 'Which matters more depends on cost. A missed cancer or a big fraud loss: favour **recall**. A spam filter hiding real email, or too few investigators for the alerts: favour **precision**.', duration: 9000 },
    { caption: 'The interview line: precision is TP over everything flagged, how often an alert is right; recall is TP over all real positives, how much we caught. Favour recall when misses are costly, precision when false alarms are, and report both.', duration: 9500 },
  ],
  Scene,
});

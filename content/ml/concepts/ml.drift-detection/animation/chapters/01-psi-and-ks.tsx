'use client';
import { Arrow, Box, Counter, Dim, Label, LineChart, Meter, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training distribution info · live distribution warning · drift score accent
 *   alert danger · the per-bin contributions muted
 * Illustrative shares (computed below): PSI week 1 ≈ 0.002, week 2 ≈ 0.26; KS gap week 2 = 0.22.
 */

const BINS = ['<20', '20–50', '50–100', '100–200', '>200'];
const TRAIN = [0.1, 0.2, 0.3, 0.25, 0.15];
const WEEK1 = [0.11, 0.19, 0.29, 0.26, 0.15];
const WEEK2 = [0.04, 0.1, 0.24, 0.32, 0.3];
const term = (e: number, a: number) => (a - e) * Math.log(a / e);
const psi = (live: readonly number[]) => TRAIN.reduce((s, e, i) => s + term(e, live[i]!), 0);
const cum = (p: readonly number[]) => p.reduce<[number, number][]>((acc, v, i) => [...acc, [i + 1, acc[i]![1] + v]], [[0, 0]]);
const CT = cum(TRAIN);
const CW = cum(WEEK2);
const KS = CT.reduce((best, [x, y], i) => (Math.abs(y - CW[i]![1]) > best.gap ? { gap: Math.abs(y - CW[i]![1]), at: x } : best), { gap: 0, at: 0 });

const BASE = 500;
const SCALE = 750; // stage units per share
const bx = (i: number) => 130 + i * 100;
const PSI_MAX = 0.4;
const MX = 640;
const MW = 300;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const week = c.pick<0 | 1 | 2>({ 0: 0, 1: 1, 2: 2 });
  const live = week === 1 ? WEEK1 : WEEK2;
  const score = week === 0 ? 0 : psi(live);
  const hist = s <= 4;
  const ks = c.during(5, 6);
  const alert = c.during(4, 4);
  // KS chart geometry (matches the LineChart below)
  const kx = (v: number) => 80 + (v / 5) * 500;
  const ky = (v: number) => 480 - v * 280;

  return (
    <>
      <SceneTitle sub="compare live and training distributions, alert on a threshold">Detecting drift: PSI and KS</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* histograms */}
        <Label x={80} y={170} anchor="start" size="sm" weight={650} show={hist}>
          transaction amount: share of rows per bin
        </Label>
        {BINS.map((b, i) => (
          <Box key={`t${b}`} x={bx(i) - 20} y={BASE - (TRAIN[i]! * SCALE) / 2} w={36} h={TRAIN[i]! * SCALE} radius={4} fill="soft" tone="info" show={hist} />
        ))}
        {BINS.map((b, i) => (
          <Box key={`l${b}`} x={bx(i) + 20} y={BASE - (live[i]! * SCALE) / 2} w={36} h={live[i]! * SCALE} radius={4} fill="solid" tone="warning" show={hist && week > 0} />
        ))}
        {BINS.map((b, i) => (
          <Label key={`b${b}`} x={bx(i)} y={BASE + 25} size="xs" tone="muted" show={hist}>
            {b}
          </Label>
        ))}
        {BINS.map((b, i) => (
          <Label key={`c${b}`} x={bx(i)} y={BASE + 65} size="xs" mono tone={s === 3 ? 'accent' : 'muted'} show={c.during(3, 4)} delay={i * 0.25}>
            {`+${term(TRAIN[i]!, WEEK2[i]!).toFixed(3)}`}
          </Label>
        ))}
        <Label x={80} y={620} anchor="start" size="xs" tone="info" show={hist}>
          ■ training
        </Label>
        <Label x={230} y={620} anchor="start" size="xs" tone="warning" show={hist && week > 0}>
          {`■ live, week ${week}`}
        </Label>
        <Label x={330} y={690} size="sm" tone="muted" wrap={560} show={s === 3} delay={1.3}>
          (live − train) × ln(live ÷ train), summed over bins
        </Label>

        {/* PSI meter */}
        <Label x={MX} y={230} anchor="start" size="sm" weight={650} tone="accent" show={hist && week > 0}>
          PSI
        </Label>
        <Counter x={MX + MW} y={230} value={score} format={(v) => v.toFixed(3)} size="md" tone={score > 0.25 ? 'danger' : 'accent'} anchor="end" show={hist && week > 0} />
        <Meter x={MX} y={290} w={MW} h={22} value={score / PSI_MAX} tone={score > 0.25 ? 'danger' : 'accent'} show={hist && week > 0} duration={1.2} delay={0.4} />
        {[0.1, 0.25].map((t) => (
          <Arrow key={t} from={[MX + (t / PSI_MAX) * MW, 330]} to={[MX + (t / PSI_MAX) * MW, 280]} tone="muted" head="none" width="hair" show={hist && week > 0 && s >= 4} />
        ))}
        <Label x={MX + (0.1 / PSI_MAX) * MW} y={350} size="xs" mono tone="muted" show={hist && week > 0 && s >= 4}>
          0.1
        </Label>
        <Label x={MX + (0.25 / PSI_MAX) * MW} y={350} size="xs" mono tone="muted" show={hist && week > 0 && s >= 4}>
          0.25
        </Label>
        <Label x={MX} y={450} anchor="start" size="sm" tone="muted" wrap={320} lineHeight={1.45} show={s === 4}>
          {'< 0.1 little change\n0.1–0.25 watch\n> 0.25 large shift'}
        </Label>
        <Box x={MX + 150} y={560} w={300} h={80} fill="soft" tone="danger" label="ALERT: amount drifted" labelSize="sm" show={alert} delay={0.8} glow glowTone="danger" />

        {/* KS: cumulative curves */}
        <Label x={80} y={170} anchor="start" size="sm" weight={650} show={ks}>
          cumulative share: rows at or below each bin
        </Label>
        <LineChart
          series={[
            { id: 'ct', points: CT, tone: 'info' },
            { id: 'cw', points: CW, tone: 'warning', dashed: true },
          ]}
          x={80}
          y={200}
          w={500}
          h={280}
          xDomain={[0, 5]}
          yDomain={[0, 1]}
          xLabel="bins, small → large"
          show={ks}
        />
        <Arrow from={[kx(KS.at), ky(CT[KS.at]![1])]} to={[kx(KS.at), ky(CW[KS.at]![1])]} head="both" tone="accent" width="bold" show={ks} delay={1.2} />
        <Label x={MX} y={260} anchor="start" size="sm" weight={650} tone="accent" show={ks} delay={1.2}>
          {`KS statistic = ${KS.gap.toFixed(2)}`}
        </Label>
        <Label x={MX} y={320} anchor="start" size="sm" tone="muted" wrap={320} show={ks} delay={1.4}>
          the largest vertical gap between the curves
        </Label>
        <Box x={500} y={630} w={860} h={120} fill="soft" tone="danger" show={s === 6} />
        <Label x={500} y={630} size="sm" wrap={810} show={s === 6}>
          millions of rows → p-value near 0 even for tiny, harmless shifts. Alert on the size of the gap, then investigate before retraining.
        </Label>
      </Dim>

      <Box x={500} y={420} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={370} size="md" wrap={780} show={final}>
        One number per feature, one tuned threshold
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        PSI sums binned share differences; KS takes the biggest gap between cumulative curves. Judge size, not p-values.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Measure the gap, alert on a threshold',
  steps: [
    { caption: 'A fraud model uses **transaction amount**. Its training data, in blue, is split into five bins: the share of rows in each (illustrative numbers).', duration: 8500 },
    { caption: 'Week 1 of live data, in yellow, matches training closely. Turn the difference into one number, the **PSI** (population stability index): here about 0.002, almost nothing.', duration: 10000 },
    { caption: 'Week 2: far more large transactions. The live bars have shifted right, toward big amounts.', duration: 7500 },
    { caption: 'PSI adds one term per bin: (live share − training share) × ln(live share ÷ training share). Each term is zero when the shares match. Week 2 sums to about **0.26**.', duration: 11000 },
    {
      caption: 'A common rule of thumb: below 0.1 little change, 0.1 to 0.25 worth watching, above 0.25 a **large shift**. Week 2 crosses the line, so the monitor raises an alert.',
      checkpoint: {
        prompt: 'Week 2 has PSI ≈ 0.26. Using the rule of thumb (> 0.25 = large shift), should the monitor alert?',
        options: ['Yes, it crosses 0.25', 'No, PSI must reach 1 to matter', 'Only if the model’s code changed'],
        answer: 0,
        explanation: 'PSI is a distance between the two distributions. 0.26 is above the usual 0.25 threshold for a large shift.',
      },
      duration: 10000,
    },
    { caption: 'The **KS (Kolmogorov–Smirnov) test** looks at **cumulative curves**: the share of rows at or below each value. Its statistic is the **largest vertical gap** between the two curves: 0.22 here.', duration: 11000 },
    { caption: 'The trap: KS also gives a **p-value**, and with millions of rows even a tiny, harmless shift gets a p-value near zero. Alert on the size of the gap with a tuned threshold, then investigate: real change, season, or a pipeline bug?', duration: 12000 },
    { caption: 'Interview answer: compare each feature’s live and training distributions with PSI or the KS statistic, alert on tuned effect-size thresholds rather than p-values, and investigate before retraining.', duration: 9500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Sweep, Swimlane, alongValue, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the feature (hours, moved one unit at a time) info · linear prediction accent
 *   odds success · probability warning · caveats muted
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Linear model (from the linear regression lesson): score = 0.8 × hours + 1.8
const linPred = (h: number) => 0.8 * h + 1.8;
// Logistic model, illustrative: log-odds = 0.7 × hours − 3
const logOdds = (h: number) => 0.7 * h - 3;
const odds = (h: number) => Math.exp(logOdds(h));
const prob = (h: number) => odds(h) / (1 + odds(h));
const HOURS = [3, 4, 5, 6];

// left lane: linear
const LX = 40;
const LW = 440;
const L_BASE = 560;
const L_UNIT = 40; // px per score point
// right lane: logistic
const RX = 510;
const RW = 450;
const O_BASE = 520;
const O_UNIT = 70; // px per unit of odds

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 7;
  const lin = s <= 1;
  const logi = s >= 2 && s <= 5;
  const h = c.pick({ 0: [3, 4, 5, 6], 1: [6], 2: [3], 3: [3, 4, 5, 6], 4: [6] });
  return (
    <>
      <SceneTitle sub="move one feature up by one unit, watch the output">Reading coefficients</SceneTitle>

      <Swimlane x={LX} y={130} w={LW} h={560} title="linear: the weight adds" sub="score = 0.8 × hours + 1.8" tone="accent" active={lin} dim={logi} show={!card && s !== 6} />
      <Swimlane x={RX} y={130} w={RW} h={560} title="logistic: multiplies the odds" sub="log-odds = 0.7 × hours − 3" tone="success" active={logi} dim={lin} show={!card && s !== 6} />

      <Sweep values={h} duration={s === 0 || s === 3 ? 5 : 0.1} delay={0.6} ease="inOut">
        {(v) => {
          const lp = linPred(v);
          const k = Math.round(v);
          return (
            <>
              {/* linear: one growing bar, +0.8 per hour */}
              <Place show={!card && s !== 6}>
                <Box x={LX + 140} y={L_BASE - (lp * L_UNIT) / 2} w={100} h={lp * L_UNIT} radius={6} tone="accent" fill="soft" />
                <Label x={LX + 140} y={L_BASE - lp * L_UNIT - 24} size="sm" mono tone="accent" weight={650}>
                  {lp.toFixed(1)}
                </Label>
                <Label x={LX + 140} y={L_BASE + 30} size="sm" mono tone="info">
                  {`${v.toFixed(1)} h`}
                </Label>
                <Label x={LX + 330} y={330} size="sm" mono tone="accent" show={s === 0 && k > 3}>
                  {`+0.8 × ${k - 3}`}
                </Label>
              </Place>

              {/* logistic: odds bars per hour, and a probability meter */}
              <Place show={logi}>
                {HOURS.map((hh) => (
                  <Box key={hh} x={RX + 80 + (hh - 3) * 100} y={O_BASE - (odds(hh) * O_UNIT) / 2} w={64} h={odds(hh) * O_UNIT} radius={6} tone="success" fill={hh <= v + 0.01 ? 'soft' : 'none'} dashed={hh > v + 0.01} opacity={hh <= v + 0.01 ? 1 : 0.3} />
                ))}
                {HOURS.map((hh) => (
                  <Label key={`o${hh}`} x={RX + 80 + (hh - 3) * 100} y={O_BASE - odds(hh) * O_UNIT - 20} size="xs" mono tone="success" show={hh <= v + 0.01}>
                    {odds(hh).toFixed(2)}
                  </Label>
                ))}
                {HOURS.map((hh) => (
                  <Label key={`h${hh}`} x={RX + 80 + (hh - 3) * 100} y={O_BASE + 26} size="xs" mono tone="info">
                    {`${hh} h`}
                  </Label>
                ))}
                <Label x={RX + 24} y={245} anchor="start" size="sm" mono tone="success" show={s === 2}>
                  odds = p / (1 − p)
                </Label>
                <Meter x={RX + 30} y={615} w={RW - 60} value={prob(v)} tone="warning" label="probability of passing" valueLabel={prob(v).toFixed(2)} duration={0.2} show={s >= 2} />
              </Place>
            </>
          );
        }}
      </Sweep>
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[RX + 92 + i * 100, O_BASE - odds(i + 4) * O_UNIT - 46]} to={[RX + 168 + i * 100, O_BASE - odds(i + 4) * O_UNIT - 46]} tone="success" bend={-0.4} label="× 2" labelSize="xs" show={s === 3 || s === 4} delay={s === 3 ? 1.8 + i * 1.3 : 0} />
      ))}
      <Label x={LX + LW / 2} y={250} size="sm" tone="muted" wrap={LW - 40} show={s === 1}>
        with more features: change per unit of this one, the others held fixed
      </Label>
      <Label x={500} y={720} size="sm" tone="warning" wrap={940} show={s === 4}>
        probability: +0.16, +0.17, +0.15 … and only +0.03 from 8 h to 9 h
      </Label>
      <Label x={RX + RW / 2} y={245} size="sm" mono tone="success" wrap={RW - 40} show={s === 5}>
        odds ratio = e^0.7 ≈ 2.0
      </Label>

      {/* odds-ratio rule */}
      <Place show={s === 6} delay={0.2}>
        <Box x={500} y={410} w={820} h={380} tone="ink" fill="surface" />
        <Label x={120} y={270} anchor="start" size="sm" weight={650}>
          Before you read a weight
        </Label>
        <Label x={120} y={330} anchor="start" size="sm" tone="ink" wrap={760}>
          it is per unit: hours vs minutes changes the number, not the effect
        </Label>
        <Label x={120} y={400} anchor="start" size="sm" tone="ink" wrap={760}>
          to compare features, put them on the same scale first
        </Label>
        <Label x={120} y={470} anchor="start" size="sm" tone="ink" wrap={760}>
          it holds the other features fixed; correlated features blur it
        </Label>
        <Label x={120} y={540} anchor="start" size="sm" tone="muted" wrap={760}>
          it shows association in this data, not cause
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={800} h={250} tone="ink" fill="surface" />
        <Label x={130} y={345} anchor="start" size="sm" weight={650}>
          One more unit of a feature, others fixed:
        </Label>
        <Label x={130} y={400} anchor="start" size="sm" tone="accent">
          linear: the prediction changes by w
        </Label>
        <Label x={130} y={450} anchor="start" size="sm" tone="success">
          logistic: the odds are multiplied by e^w
        </Label>
        <Label x={130} y={495} anchor="start" size="xs" tone="muted">
          e^w above 1 raises the odds, below 1 lowers them, 1 means no effect
        </Label>
      </Place>

      <Label x={500} y={720} size="sm" tone="accent" wrap={940} show={s === 0} delay={5.6}>
        each extra hour adds the same 0.8 points, wherever you start
      </Label>
      <Label x={500} y={720} size="sm" tone="success" wrap={940} show={s === 3} delay={5.6}>
        each extra hour doubles the odds
      </Label>
      <Label x={500} y={720} size="sm" tone="success" wrap={940} show={s === 5}>
        w = 0 → × 1, no effect · w = −0.7 → × 0.5, halves the odds
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One more unit',
  steps: [
    { caption: 'A **coefficient** is the weight a model learned for one feature. In the linear model score = **0.8** × hours + 1.8, push hours up one at a time: 4.2, 5.0, 5.8, 6.6. Every extra hour adds the same **0.8 points**.', duration: 11000 },
    { caption: 'With several features, each weight is the change in the prediction for one more unit of **its** feature, with the other features **held fixed**. That is the whole reading for a linear model.', duration: 9000 },
    { caption: 'Logistic regression is different: its linear score is the **log-odds**. The **odds** are p / (1 − p): a pass probability of 0.75 means odds of 3, "3 to 1". The log-odds are the natural log of that. At 3 hours, p = 0.29 and the odds are 0.41.', duration: 13000 },
    {
      caption: 'One more hour adds **0.7** to the log-odds. Adding to a log means **multiplying** the odds, by e^0.7 ≈ **2**. Watch the odds bars: 0.41, 0.82, 1.65, 3.32. Each hour doubles them.',
      checkpoint: {
        prompt: 'The hours coefficient is 0.7 in a logistic regression. One more hour multiplies the odds of passing by about…',
        options: ['2 (e^0.7)', '0.7', '1.7'],
        answer: 0,
        explanation: 'The coefficient adds 0.7 to the log-odds, which multiplies the odds by e^0.7 ≈ 2.01.',
      },
      duration: 12500,
    },
    { caption: 'The probability does **not** move by a fixed amount: 0.29 → 0.45 → 0.62 → 0.77. Near the top of the S-curve the same doubling barely moves it: 8 to 9 hours goes from 0.93 to 0.96.', duration: 11000 },
    { caption: 'So report a logistic coefficient as an **odds ratio**, e^w. Above 1 the feature raises the odds, below 1 it lowers them (e^−0.7 ≈ 0.5 halves them), and exactly 1 (w = 0) means no effect.', duration: 10500 },
    { caption: 'Careful readings. A weight is **per unit**, so measuring in minutes instead of hours changes the number; put features on the same scale before comparing. It assumes the others are held fixed, which correlated features blur. And it shows **association**, not cause.', duration: 13000 },
    { caption: 'Interview answer: in linear regression a coefficient is the change in the prediction for one more unit of the feature, others fixed. In logistic regression it is the change in log-odds, so e^w is the factor by which the odds are multiplied.', duration: 10500 },
  ],
  Scene,
});

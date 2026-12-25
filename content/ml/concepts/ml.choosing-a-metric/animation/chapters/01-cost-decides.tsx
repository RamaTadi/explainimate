'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Sweep, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   model A (catches more, more false alarms) accent · model B (fewer alarms, misses more) info
 *   misses (false negatives) danger · false alarms (false positives) warning
 *   the scenarios are neutral ink lanes · the chosen side success
 * Colour says WHO; brightness (active / dim / glow) says WHERE TO LOOK.
 */

type Lane = {
  key: string;
  x: number;
  title: string;
  sub: string;
  miss: { cost: number; what: string };
  alarm: { cost: number; what: string };
  max: number;
  lean: number; // knob position: 0 = precision, 1 = recall
  pick: 'A' | 'B';
};

const MODELS = { A: { miss: 1, alarm: 40 }, B: { miss: 4, alarm: 4 } };
const LANES: Lane[] = [
  { key: 'cancer', x: 40, title: 'cancer screening', sub: 'positive = has cancer', miss: { cost: 100, what: 'late diagnosis' }, alarm: { cost: 1, what: 'extra test' }, max: 450, lean: 0.88, pick: 'A' },
  { key: 'spam', x: 520, title: 'spam filter', sub: 'positive = spam', miss: { cost: 1, what: 'spam in inbox' }, alarm: { cost: 50, what: 'real email hidden' }, max: 2150, lean: 0.12, pick: 'B' },
];
const LW = 440;
const LY = 250;
const LH = 445;
const CARD_Y = 375;
const ROW_A = 475;
const ROW_B = 545;
const TRACK_Y = 625;

const total = (l: Lane, m: 'A' | 'B') => MODELS[m].miss * l.miss.cost + MODELS[m].alarm * l.alarm.cost;
const fmt = (n: number) => n.toLocaleString('en-US');

function LaneBody({ l, i, s }: { l: Lane; i: number; s: number }) {
  const start = i === 0 ? 1 : 3; // cards appear
  const cost = i === 0 ? 2 : 4; // costs land
  const missCard: Point = [l.x + 115, CARD_Y];
  const alarmCard: Point = [l.x + 325, CARD_Y];
  const arrive = 2.2; // chips land, then meters fill
  const decided = s >= cost;
  const card = s === 5 || s === 6;
  // not this lane's turn (or a text card is on top): fade the whole lane back
  const faded = card || (i === 0 ? s === 3 || s === 4 : s >= 1 && s < start);
  return (
    <>
      <Swimlane x={l.x} y={LY} w={LW} h={LH} title={l.title} sub={l.sub} tone="ink" active={s === start || s === cost} dim={faded} />
      <Place show={s >= start} delay={0.2} opacity={faded ? 0.28 : 1}>
        <Box x={missCard[0]} y={missCard[1]} w={200} h={70} label={`miss: cost ${l.miss.cost}`} sub={l.miss.what} labelSize="sm" tone="danger" fill="soft" glow={s === start && l.miss.cost > l.alarm.cost} glowTone="danger" />
        <Box x={alarmCard[0]} y={alarmCard[1]} w={200} h={70} label={`alarm: cost ${l.alarm.cost}`} sub={l.alarm.what} labelSize="sm" tone="warning" fill="soft" glow={s === start && l.alarm.cost > l.miss.cost} glowTone="warning" />
      </Place>

      {/* the costs travel from the cards to each model's total */}
      {s === cost &&
        (['A', 'B'] as const).map((m, k) => {
          const y = m === 'A' ? ROW_A : ROW_B;
          return (
            <g key={m}>
              <Travel path={[[missCard[0], CARD_Y + 36], [missCard[0], y + 8], [l.x + 110, y + 8]]} delay={0.4 + k * 0.5} duration={1.2} label={`${MODELS[m].miss}×${l.miss.cost}`} tone="danger" size="xs" absorb />
              <Travel path={[[alarmCard[0], CARD_Y + 36], [alarmCard[0], y + 8], [l.x + 110, y + 8]]} delay={0.6 + k * 0.5} duration={1.4} label={`${MODELS[m].alarm}×${l.alarm.cost}`} tone="warning" size="xs" absorb />
            </g>
          );
        })}
      {(['A', 'B'] as const).map((m) => {
        const t = total(l, m);
        const win = l.pick === m;
        return (
          <Place key={m} show={decided} delay={s === cost ? arrive + 0.3 : 0} opacity={faded ? 0.28 : 1}>
            <Meter
              x={l.x + 24}
              y={m === 'A' ? ROW_A : ROW_B}
              w={LW - 48}
              value={t / l.max}
              tone={m === 'A' ? 'accent' : 'info'}
              label={`model ${m}: total cost`}
              valueLabel={fmt(t)}
              delay={s === cost ? arrive + 0.3 : 0}
              duration={1}
              dim={!win && s > cost}
            />
          </Place>
        );
      })}

      {/* the knob slides toward the side this scenario should favour, after the totals land */}
      <Place show={s >= 1} opacity={faded ? 0.28 : 1}>
        <Arrow from={[l.x + 60, TRACK_Y]} to={[l.x + LW - 60, TRACK_Y]} tone="faint" head="none" width="bold" draw={false} />
        <Label x={l.x + 24} y={TRACK_Y + 40} anchor="start" size="sm" tone="muted" opacity={decided && l.lean < 0.5 ? 0 : 1} delay={s === cost ? arrive + 3.1 : 0}>
          precision
        </Label>
        <Label x={l.x + LW - 24} y={TRACK_Y + 40} anchor="end" size="sm" tone="muted" opacity={decided && l.lean > 0.5 ? 0 : 1} delay={s === cost ? arrive + 3.1 : 0}>
          recall
        </Label>
        <Label x={l.x + LW / 2} y={TRACK_Y + 40} size="xs" tone="faint">
          lean toward
        </Label>
      </Place>
      {/* the favoured side lights up once the knob has arrived */}
      <Place show={decided} delay={s === cost ? arrive + 3.1 : 0} opacity={faded ? 0.28 : 1}>
        <Label x={l.lean < 0.5 ? l.x + 24 : l.x + LW - 24} y={TRACK_Y + 40} anchor={l.lean < 0.5 ? 'start' : 'end'} size="sm" tone="success" weight={650}>
          {l.lean < 0.5 ? 'precision' : 'recall'}
        </Label>
      </Place>
      <Sweep values={s === cost ? [0.5, l.lean] : [decided ? l.lean : 0.5]} duration={1.6} delay={arrive + 1.5}>
        {(v) => (
          <Box x={l.x + 60 + v * (LW - 120)} y={TRACK_Y} w={26} h={26} radius={13} tone={Math.abs(v - 0.5) > 0.3 ? 'success' : 'muted'} fill="solid" show={s >= 1} opacity={faded ? 0.28 : 1} glow={s === cost && v === l.lean} glowTone="success" />
        )}
      </Sweep>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  return (
    <>
      <SceneTitle sub="same two models, different costs, opposite choice">Choose the metric from the cost</SceneTitle>

      {/* the two models: identical counts in both scenarios */}
      <Box x={262} y={185} w={450} h={78} label="A: catches 9 of 10 positives" sub="40 alarms · recall 90% · precision 18%" labelSize="sm" tone="accent" fill="soft" glow={s === 0} glowTone="accent" opacity={s === 5 || s === 6 ? 0.28 : 1} />
      <Box x={738} y={185} w={450} h={78} label="B: catches 6 of 10 positives" sub="4 alarms · recall 60% · precision 60%" labelSize="sm" tone="info" fill="soft" glow={s === 0} glowTone="info" opacity={s === 5 || s === 6 ? 0.28 : 1} />

      {LANES.map((l, i) => (
        <LaneBody key={l.key} l={l} i={i} s={s} />
      ))}

      {/* step 5: regression uses the same reasoning; step 6: offline vs business metric */}
      <Place show={s === 5} delay={0.3}>
        <Box x={500} y={450} w={640} h={200} tone="ink" fill="surface" />
        <Label x={210} y={390} anchor="start" size="sm" tone="ink" weight={650}>
          Regression: what does a big miss cost?
        </Label>
        <Label x={210} y={440} anchor="start" size="sm" tone="info">
          every unit of error costs the same → MAE
        </Label>
        <Label x={210} y={490} anchor="start" size="sm" tone="accent">
          big misses hurt far more → RMSE
        </Label>
      </Place>
      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={450} w={640} h={200} tone="ink" fill="surface" />
        <Label x={210} y={390} anchor="start" size="sm" tone="ink" weight={650}>
          Offline metric → business metric
        </Label>
        <Label x={210} y={440} anchor="start" size="sm" tone="muted">
          recall on test data stands in for lives saved
        </Label>
        <Label x={210} y={490} anchor="start" size="sm" tone="success">
          check they move together (an A/B test)
        </Label>
      </Place>

      <Label x={500} y={722} size="sm" tone="muted" wrap={940} show={s === 0}>
        which model is better? not answerable without costs
      </Label>
      <Label x={500} y={722} size="sm" tone="danger" wrap={940} show={s === 1}>
        a missed cancer costs far more than an extra test
      </Label>
      <Label x={500} y={722} size="sm" tone="accent" wrap={940} show={s === 2} delay={5.5}>
        A costs 140, B costs 404 → pick A: favour recall
      </Label>
      <Label x={500} y={722} size="sm" tone="warning" wrap={940} show={s === 3}>
        a hidden real email costs far more than one more spam
      </Label>
      <Label x={500} y={722} size="sm" tone="info" wrap={940} show={s === 4} delay={5.5}>
        A costs 2,001, B costs 204 → pick B: favour precision
      </Label>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s >= 7}>
        the cost of each mistake picks the metric
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The cost of each mistake decides',
  steps: [
    { caption: 'Two models see the same 10 real positives. **A** catches 9 but raises 40 false alarms: high **recall**, low **precision**. **B** catches only 6 but raises just 4 false alarms. Which is better? There is no answer yet.', duration: 10000 },
    { caption: 'Cancer screening. A **miss** (false negative) means a late diagnosis; a **false alarm** (false positive) means an extra test. Give them illustrative costs: 100 for a miss, 1 for an alarm.', duration: 9000 },
    { caption: 'Multiply each model’s mistakes by their cost. A: 1 miss × 100 + 40 alarms × 1 = **140**. B: 4 × 100 + 4 × 1 = **404**. A is far cheaper, so the screen should favour **recall**.', duration: 11000 },
    { caption: 'Now a spam filter, with the **same two models**. A missed spam is a small annoyance (cost 1); hiding a real email, say a job offer, is costly (cost 50).', duration: 8500 },
    {
      caption: 'A: 1 × 1 + 40 × 50 = **2,001**. B: 4 × 1 + 4 × 50 = **204**. B wins: the spam filter should favour **precision**. Same models, opposite choice, because the costs swapped.',
      checkpoint: {
        prompt: 'For the spam filter (miss costs 1, false alarm costs 50), which model is cheaper?',
        options: ['A: it catches more spam', 'B: it raises far fewer false alarms', 'They cost the same'],
        answer: 1,
        explanation: 'A’s 40 false alarms cost 40 × 50 = 2,000. B’s 4 cost 200, and its extra misses add only 3. B totals 204 against A’s 2,001.',
      },
      duration: 11000,
    },
    { caption: 'Regression works the same way. If every minute or dollar of error costs the same, judge models by **MAE**. If one big miss is much worse than several small ones, use **RMSE**, which punishes big errors.', duration: 9500 },
    { caption: 'Precision, recall or RMSE on test data are **offline metrics**: stand-ins for the real goal, such as lives saved or revenue. A better offline score can still fail the business, so check that the two move together, for example with an A/B test.', duration: 11000 },
    { caption: 'Interview answer: I pick the metric from the cost of each mistake. Expensive misses, as in cancer screening, mean favour recall; expensive false alarms, as in spam filtering, mean favour precision. Then I check it tracks the business goal.', duration: 10000 },
  ],
  Scene,
});

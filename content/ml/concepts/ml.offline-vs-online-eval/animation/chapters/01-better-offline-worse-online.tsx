'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   old model muted · new model accent · offline (past data) info · online (real users) success
 *   the gap / reasons danger · guardrails warning
 * Illustrative numbers: AUC 0.80 → 0.84 offline; 32 vs 30 purchases per 1,000 visits online.
 */

const OFF = { old: 0.8, neu: 0.84 };
const ON = { old: 32, neu: 30 };
const BASE_Y = 560;
const BAR_H = (v: number, lo: number, hi: number) => 60 + ((v - lo) / (hi - lo)) * 220;

function Bar({ x, v, h, tone, text, show, delay = 0 }: { x: number; v: string; h: number; tone: 'muted' | 'accent'; text: string; show: boolean; delay?: number }) {
  return (
    <>
      <Box x={x} y={BASE_Y - h / 2} w={110} h={h} radius={6} fill={tone === 'accent' ? 'solid' : 'soft'} tone={tone} show={show} delay={delay} from="up" />
      <Label x={x} y={BASE_Y - h - 24} size="sm" mono weight={650} tone={tone === 'accent' ? 'accent' : 'ink'} show={show} delay={delay}>
        {v}
      </Label>
      <Label x={x} y={BASE_Y + 28} size="xs" tone="muted" show={show} delay={delay}>
        {text}
      </Label>
    </>
  );
}

const REASONS = [
  { t: 'the metric is a proxy', d: 'AUC rewards clicks; the shop wants purchases' },
  { t: 'the data came from the old model', d: 'logs only show reactions to what it chose to show' },
  { t: 'live conditions differ', d: 'slower answers, feature bugs, data moved since' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const panels = s <= 2;
  const reasons = c.during(3, 5);
  const flow = c.during(6, 6);

  return (
    <>
      <SceneTitle sub="offline = past data · online = real users">Offline metrics vs online experiments</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* offline panel */}
        <Swimlane x={40} y={150} w={440} h={530} title="offline: last month's saved data" tone="info" show={panels} active={s === 1} />
        <Label x={260} y={240} size="sm" tone="muted" show={panels}>
          AUC: ranks clicked above ignored
        </Label>
        <Bar x={185} v={OFF.old.toFixed(2)} h={BAR_H(OFF.old, 0.78, 0.85)} tone="muted" text="old model" show={panels && s >= 1} />
        <Bar x={335} v={OFF.neu.toFixed(2)} h={BAR_H(OFF.neu, 0.78, 0.85)} tone="accent" text="new model" show={panels && s >= 1} delay={0.4} />
        <Label x={260} y={640} size="sm" tone="info" weight={650} show={panels && s >= 1} delay={0.9}>
          new model wins
        </Label>

        {/* online panel */}
        <Swimlane x={520} y={150} w={440} h={530} title="online: A/B test, real users" tone="success" show={panels && s >= 1} active={s === 2} dim={s === 1} />
        <Label x={740} y={240} size="sm" tone="muted" show={panels && s >= 1}>
          purchases per 1,000 visits
        </Label>
        {s === 2 &&
          [0, 1, 2, 3].map((k) => (
            <Travel key={`u${k}`} path={[[740, 275], [k % 2 ? 815 : 665, 330]]} label="user" tone="success" duration={0.7} delay={0.2 + k * 0.25} absorb />
          ))}
        <Bar x={665} v={String(ON.old)} h={BAR_H(ON.old, 29, 33)} tone="muted" text="old model" show={panels && s >= 2} delay={1.3} />
        <Bar x={815} v={String(ON.neu)} h={BAR_H(ON.neu, 29, 33)} tone="accent" text="new model" show={panels && s >= 2} delay={1.6} />
        <Label x={740} y={640} size="sm" tone="danger" weight={650} show={panels && s >= 2} delay={2.1}>
          new model loses
        </Label>

        {/* reasons for the gap */}
        {REASONS.map((r, i) => (
          <Box key={r.t} x={500} y={250 + i * 150} w={860} h={120} fill="soft" tone={s - 3 === i ? 'danger' : 'muted'} show={reasons && s - 3 >= i} glow={s - 3 === i} glowTone="danger" />
        ))}
        {REASONS.map((r, i) => (
          <Label key={`t${r.t}`} x={100} y={230 + i * 150} anchor="start" size="md" weight={650} tone={s - 3 === i ? 'danger' : 'muted'} show={reasons && s - 3 >= i}>
            {`${i + 1}  ${r.t}`}
          </Label>
        ))}
        {REASONS.map((r, i) => (
          <Label key={`d${r.t}`} x={135} y={275 + i * 150} anchor="start" size="sm" tone="muted" show={reasons && s - 3 >= i} delay={0.3}>
            {r.d}
          </Label>
        ))}

        {/* how to decide */}
        <Box x={170} y={330} w={290} h={110} fill="soft" tone="info" label="offline metric" labelSize="sm" sub="filter: reject worse models" show={flow} />
        <Box x={500} y={330} w={290} h={110} fill="soft" tone="success" label="A/B test" labelSize="sm" sub="judge: business metric" show={flow} delay={0.4} />
        <Box x={830} y={330} w={290} h={110} fill="soft" tone="accent" label="ship" labelSize="sm" sub="only if it wins" show={flow} delay={0.8} glow />
        <Arrow from={[315, 330]} to={[355, 330]} tone="info" show={flow} delay={0.3} />
        <Arrow from={[645, 330]} to={[685, 330]} tone="success" show={flow} delay={0.7} />
        <Box x={500} y={520} w={560} h={90} fill="soft" tone="warning" label="guardrails must not get worse" labelSize="sm" sub="page load time · errors · complaints" show={flow} delay={1.1} />
        <Arrow from={[500, 475]} to={[500, 385]} tone="warning" show={flow} delay={1.2} />
      </Dim>

      <Box x={500} y={420} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={370} size="md" wrap={780} show={final}>
        Offline shortlists; the A/B test decides
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        A better offline score is a hypothesis, not a result: confirm it on the business metric with real users.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Better offline, worse online',
  steps: [
    { caption: 'A shop wants to replace its recommendation model. There are two ways to judge the new one: **offline**, on saved past data, and **online**, with real users.', duration: 8500 },
    { caption: 'Offline, on last month’s data, the new model’s **AUC**, a score of how well it ranks clicked items above ignored ones, rises from 0.80 to 0.84 (illustrative). It clearly wins.', duration: 10000 },
    {
      caption: 'Online, an **A/B test** sends half the visitors to each model for two weeks. The new model’s group buys less: 30 purchases per 1,000 visits against 32.',
      checkpoint: {
        prompt: 'The new model wins offline. In a live A/B test on purchases, what can happen?',
        options: ['It must win online too', 'It can lose online', 'Online tests always agree with offline ones'],
        answer: 1,
        explanation: 'The offline score measures something close to, but not the same as, what matters live. The A/B test measures the real effect.',
      },
      duration: 10500,
    },
    { caption: 'Why the gap? First, the offline metric is a **proxy**. AUC rewards predicting clicks, but the shop wants purchases. The new model got better at catchy items people click but do not buy.', duration: 10500 },
    { caption: 'Second, the saved data **came from the old model**. It only records how people reacted to what the old model chose to show, so it cannot fairly judge a model that would show different items.', duration: 11000 },
    { caption: 'Third, **live conditions differ**: the new model may answer more slowly, a feature may be computed differently in production, or the data may have moved since the test set was saved.', duration: 10500 },
    { caption: 'So: use offline metrics as a cheap **filter**, then let an **A/B test** on the business metric decide. **Guardrail metrics**, like page load time, must not get worse. Ship only if it wins beyond chance.', duration: 11000 },
    { caption: 'Interview answer: offline metrics are a proxy measured on data shaped by the old model, and live conditions differ. Shortlist offline, decide with an A/B test on the business metric plus guardrails, and investigate any disagreement.', duration: 11000 },
  ],
  Scene,
});

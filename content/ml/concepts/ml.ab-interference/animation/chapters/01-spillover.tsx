'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   treated users accent · control users info · spillover (messages crossing groups) warning
 *   contaminated numbers danger · the fix success
 * Illustrative model, computed below: base 10 messages/day; a treated user +4;
 * anyone with at least one treated friend +2.
 */

const BASE = 10;
const OWN = 4;
const SPILL = 2;
const GROUPS: [number, number][] = [[190, 290], [450, 290], [190, 560], [450, 560]];
const OFFS: [number, number][] = [[-55, -55], [55, -55], [-55, 55], [55, 55]];
const node = (g: number, k: number): [number, number] => [GROUPS[g]![0] + OFFS[k]![0], GROUPS[g]![1] + OFFS[k]![1]];
const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]];

// assignment: true = treated
const BY_USER = GROUPS.map(() => [true, false, false, true]);
const BY_CLUSTER = GROUPS.map((_, g) => [0, 3].includes(g)).map((t) => [t, t, t, t]);

function outcome(assign: boolean[][], g: number, k: number) {
  const me = assign[g]![k]!;
  const friendTreated = EDGES.some(([a, b]) => (a === k && assign[g]![b]) || (b === k && assign[g]![a]));
  return BASE + (me ? OWN : 0) + (friendTreated ? SPILL : 0);
}
function means(assign: boolean[][]) {
  const t: number[] = [];
  const c: number[] = [];
  assign.forEach((row, g) => row.forEach((on, k) => (on ? t : c).push(outcome(assign, g, k))));
  const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  return { t: avg(t), c: avg(c) };
}
const USER = means(BY_USER);
const CLUSTER = means(BY_CLUSTER);
const ALL_ON = BASE + OWN + SPILL; // everyone treated
const PX = 640;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const cluster = s >= 5;
  const assign = cluster ? BY_CLUSTER : BY_USER;
  const assigned = s >= 1;
  const showVals = c.during(3, 5);
  const res = cluster ? CLUSTER : USER;

  return (
    <>
      <SceneTitle sub="an A/B test assumes groups don't affect each other">Interference in experiments</SceneTitle>

      <Dim when={c.during(6, 6) || final} to={final ? 0.08 : 0.2}>
        {/* friend groups */}
        {GROUPS.map(([gx, gy], g) => (
          <Box key={`g${g}`} x={gx} y={gy} w={230} h={230} radius={115} fill="none" dashed tone={cluster ? (assign[g]![0] ? 'accent' : 'info') : 'faint'} strokeWidth="hair" />
        ))}
        {GROUPS.map((_, g) =>
          EDGES.map(([a, b]) => <Arrow key={`e${g}${a}${b}`} from={node(g, a)} to={node(g, b)} head="none" tone="faint" width="hair" trim={26} />),
        )}
        {/* spillover messages: treated → control friends */}
        {(s === 2 || s === 5) &&
          GROUPS.flatMap((_, g) =>
            EDGES.flatMap(([a, b]) => {
              const out: [number, number][] = [];
              if (assign[g]![a] && !assign[g]![b]) out.push([a, b]);
              if (assign[g]![b] && !assign[g]![a]) out.push([b, a]);
              return out.map(([from, to], i) => (
                <Travel key={`m${s}${g}${from}${to}`} path={[node(g, from), node(g, to)]} tone="warning" w={22} h={22} duration={0.8} delay={0.3 + g * 0.2 + i * 0.3} absorb />
              ));
            }),
          )}
        {GROUPS.map((_, g) =>
          OFFS.map((__, k) => {
            const on = assign[g]![k]!;
            const v = outcome(assign, g, k);
            const contaminated = !on && v > BASE;
            return (
              <Box
                key={`n${g}${k}`}
                x={node(g, k)[0]}
                y={node(g, k)[1]}
                w={52}
                h={52}
                radius={26}
                fill={assigned ? (on ? 'solid' : 'soft') : 'surface'}
                tone={assigned ? (on ? 'accent' : contaminated && showVals ? 'danger' : 'info') : 'ink'}
                label={showVals ? String(v) : assigned ? (on ? 'B' : 'A') : ''}
                labelSize="sm"
                mono
                glow={showVals && contaminated && s === 3}
                glowTone="danger"
              />
            );
          }),
        )}
        <Label x={320} y={700} size="sm" tone="muted" show={s <= 1}>
          4 friend groups · 16 users
        </Label>
        <Label x={320} y={700} size="sm" tone={cluster ? 'success' : 'warning'} show={s >= 2}>
          {cluster ? 'randomise whole groups' : 'randomise by user: groups are mixed'}
        </Label>

        {/* results panel */}
        <Label x={PX} y={200} anchor="start" size="sm" weight={650} show={showVals}>
          messages per day
        </Label>
        <Label x={PX} y={260} anchor="start" size="sm" tone="accent" show={showVals}>
          {`treated (B): ${res.t}`}
        </Label>
        <Label x={PX} y={310} anchor="start" size="sm" tone={cluster ? 'info' : 'danger'} show={showVals}>
          {`control (A): ${res.c}${cluster ? '' : `, not ${BASE}`}`}
        </Label>
        <Box x={PX + 150} y={390} w={300} h={70} fill="soft" tone={cluster ? 'success' : 'danger'} label={`measured: +${res.t - res.c}`} labelSize="md" mono show={showVals} delay={0.4} />
        <Box x={PX + 150} y={490} w={300} h={70} fill="soft" tone="success" label={`true: +${ALL_ON - BASE}`} labelSize="md" mono show={c.during(4, 5)} glow={s === 4} glowTone="success" />
        <Label x={PX + 150} y={580} size="xs" tone="muted" wrap={300} show={c.during(4, 5)}>
          {`everyone on: ${ALL_ON} vs everyone off: ${BASE}`}
        </Label>
      </Dim>

      {/* costs and switchbacks */}
      <Box x={500} y={300} w={860} h={130} fill="soft" tone="warning" show={s === 6} />
      <Label x={500} y={300} size="sm" wrap={800} show={s === 6}>
        cost: the sample is now 4 groups, not 16 users, so results are noisier. Real tests need many clusters with few links between them.
      </Label>
      <Box x={500} y={500} w={860} h={150} fill="soft" tone="success" show={s === 6} delay={0.3} />
      <Label x={500} y={500} size="sm" wrap={800} show={s === 6} delay={0.3}>
        switchback test: when everyone shares one resource (riders and drivers in a city), alternate the whole market between A and B every hour and compare the hours
      </Label>

      <Box x={500} y={420} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={370} size="md" wrap={780} show={final}>
        Users who interact: randomise them together
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        Spillover contaminates the control group; cluster or switchback designs keep the groups apart.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When treated users touch the control group',
  steps: [
    { caption: 'A messaging app has 16 users in 4 friend groups. It tests a feature that makes sharing easier. An A/B test assumes each user’s result depends only on their **own** group.', duration: 9500 },
    { caption: 'Randomise **by user**: in every friend group, some users get the feature (B, treated) and some don’t (A, control).', duration: 8000 },
    { caption: 'Treated users now send more messages, and many go to their control friends. The effect leaks across the line: **spillover**.', duration: 8500 },
    { caption: 'Illustrative numbers: users normally send 10 a day, a treated user sends 4 more, and anyone with a treated friend gets 2 more. Control users show **12**, not 10. The test reports **+4**.', duration: 11500 },
    {
      caption: 'Launched to everyone, each user gets +4 and +2 from friends: 16 against 10, a true effect of **+6**. The test underestimated it because the control group was **contaminated**. This is **interference**.',
      checkpoint: {
        prompt: 'The test says +4. If the feature launches to everyone, will the real effect be larger, smaller or the same?',
        options: ['Larger', 'Smaller', 'The same'],
        answer: 0,
        explanation: 'The control group was already lifted by its treated friends, so the gap between the groups understates what a full launch does: +6, not +4.',
      },
      duration: 12000,
    },
    { caption: 'Fix: **cluster randomisation**. Assign whole friend groups to one side. Spillover now stays inside treated groups, control groups stay at 10, and the test measures the true **+6**.', duration: 10500 },
    { caption: 'The cost: you now have 4 units, not 16, so results are noisier. When everyone shares one resource, like riders and drivers in a city, a **switchback** test alternates the whole market between A and B over time.', duration: 12000 },
    { caption: 'Interview answer: user-level tests assume no interference. When treated users affect control users, the control is contaminated and the estimate is biased. Randomise by cluster or use switchbacks, accepting fewer units.', duration: 10500 },
  ],
  Scene,
});

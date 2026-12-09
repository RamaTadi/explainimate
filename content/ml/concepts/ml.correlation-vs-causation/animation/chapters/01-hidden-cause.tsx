'use client';
import { Graph, Label, LineChart, SceneTitle, defineChapter, useLessonClock, type GraphEdge, type GraphNode } from '@/lesson';

// Illustrative monthly values (January..December), not real statistics.
const ICE = [2, 2.5, 4, 6, 8, 10, 11, 10.5, 8, 5.5, 3, 2];
const DROWN = [1, 1, 1.5, 2.5, 4, 5.5, 6.5, 6, 4.5, 2.5, 1.5, 1];
const pts = (v: number[]) => v.map((y, i) => [i + 1, y] as const);

const CX = 140;
const CY = 165;
const CW = 520;
const CH = 200;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hidden = s >= 3;
  const nodes: GraphNode[] = [
    { id: 'ice', label: 'ice cream', x: 200, y: 620, r: 72, tone: 'info' },
    { id: 'drown', label: 'drownings', x: 800, y: 620, r: 72, tone: 'warning' },
    ...(hidden ? [{ id: 'summer', label: 'hot weather', x: 500, y: 500, r: 84, tone: 'accent' as const }] : []),
  ];
  const edges: GraphEdge[] = hidden
    ? [
        { from: 'summer', to: 'ice', directed: true, tone: 'accent' },
        { from: 'summer', to: 'drown', directed: true, tone: 'accent' },
      ]
    : s >= 1
      ? [{ from: 'ice', to: 'drown', directed: true, dashed: true, tone: 'danger', label: 'causes?' }]
      : [];
  return (
    <>
      <SceneTitle sub="moving together is not the same as one causing the other">Correlation vs causation</SceneTitle>

      <LineChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        xDomain={[1, 12]}
        yDomain={[0, 12]}
        xLabel="month (Jan → Dec)"
        series={[
          { id: 'ice', points: pts(ICE), tone: 'info' },
          { id: 'drown', points: pts(DROWN), tone: 'warning' },
        ]}
      />
      <Label x={CX + CW + 50} y={CY + 20} anchor="start" size="sm" tone="info" weight={600}>
        ice-cream sales
      </Label>
      <Label x={CX + CW + 50} y={CY + 60} anchor="start" size="sm" tone="warning" weight={600}>
        drownings
      </Label>
      <Label x={CX + CW + 50} y={CY + 100} anchor="start" size="xs" tone="faint">
        illustrative numbers
      </Label>
      <Label x={CX + CW + 50} y={CY + 165} anchor="start" size="sm" tone="ink" wrap={270} show={s === 0}>
        both peak in summer, both dip in winter
      </Label>

      <Graph nodes={nodes} edges={edges} />

      <Label x={500} y={720} size="sm" tone="danger" weight={600} wrap={900} show={s === 2}>
        ban ice cream → drownings fall?
      </Label>
      <Label x={500} y={720} size="sm" tone="accent" weight={600} wrap={900} show={s === 3}>
        a hidden common cause (a confounder) drives both
      </Label>
      <Label x={500} y={720} size="sm" tone="warning" weight={600} wrap={900} show={s === 4}>
        a model can predict with it, but it is not a lever to pull
      </Label>
      <Label x={500} y={720} size="sm" tone="success" weight={600} wrap={900} show={s === 5}>
        to show cause: change one thing on purpose, with random groups
      </Label>
      <Label x={500} y={720} size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        correlation: move together · causation: change one, the other moves
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The hidden cause',
  steps: [
    { caption: 'Month by month, **ice-cream sales** and **drownings** rise and fall together: high in summer, low in winter. The two are strongly **correlated**: they move together.', duration: 9000 },
    { caption: 'It is tempting to draw an arrow: ice cream **causes** drowning. Causation would mean that changing one actually changes the other.', duration: 7500 },
    { caption: 'If that arrow were real, banning ice cream would save swimmers. Would it?', duration: 5500 },
    {
      caption: 'No. A third thing drives both: **hot weather**. In summer people buy ice cream, and people swim. A hidden factor behind both is called a **confounder**. Remove the arrow between them; draw arrows from the real cause.',
      checkpoint: {
        prompt: 'If a city banned ice cream all summer, what would happen to drownings?',
        options: ['They would fall', 'Roughly nothing: hot weather still brings swimmers'],
        answer: 1,
        explanation: 'Ice cream and drownings share a cause, hot weather. Removing ice cream leaves that cause in place.',
      },
      duration: 12000,
    },
    { caption: 'An ML model learns **correlations**. Using ice-cream sales, it could predict drownings quite well while the pattern holds. But a useful feature is not proof that changing it changes the outcome.', duration: 10500 },
    { caption: 'To show causation, change one thing **on purpose** and compare. In a randomized experiment, groups are assigned by chance so hidden factors even out. Without one, say "associated with", not "causes".', duration: 10500 },
    { caption: 'The interview line: correlation means two things move together; causation means changing one changes the other. A hidden common cause, reversed direction or chance can fake it. Models learn correlations, so they predict but do not tell you which lever to pull.', duration: 12500 },
  ],
  Scene,
});

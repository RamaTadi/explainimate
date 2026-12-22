'use client';
import { Arrow, Box, Dim, Label, Meter, NetNode, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   old version (control, v1) info · new version (canary, v2) warning
 *   the gate or step in focus accent · pass / healthy success · regression / guardrail breach danger
 * All rates and percentages are illustrative.
 */

const PY = 190;
const STAGES = [
  { id: 'change', x: 130, label: 'prompt v2', sub: 'the change' },
  { id: 'offline', x: 375, label: 'offline suite', sub: 'gate 1' },
  { id: 'canary', x: 620, label: '10% canary', sub: 'gate 2' },
  { id: 'full', x: 865, label: '100% rollout', sub: 'if healthy' },
];
const ROUTER: [number, number] = [330, 500];
const V1: [number, number] = [560, 420];
const V2: [number, number] = [560, 590];
const MX = 730; // dashboard meters
const MW = 240;
const SCALE = 12; // meters show 0–12% thumbs-down

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const focus = s === 1 || s === 5 ? 'offline' : s >= 2 && s <= 4 ? 'canary' : s === 6 ? 'full' : s === 0 ? 'change' : '';
  const live = s >= 2 && s <= 5;
  const rolledBack = s === 4 || s === 5;
  const v2Rate = s >= 4 ? 9 : 4.5;

  return (
    <>
      <SceneTitle sub="offline regression suite, then a canary with automatic rollback">Shipping an LLM change safely</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* pipeline */}
        {STAGES.map((st, i) => (
          <Box key={st.id} x={st.x} y={PY} w={200} h={70} label={st.label} sub={st.sub} labelSize="sm" tone={focus === st.id ? 'accent' : st.id === 'change' ? 'warning' : 'muted'} fill={focus === st.id ? 'soft' : 'surface'} glow={focus === st.id} delay={s === 0 ? i * 0.3 : 0} />
        ))}
        {[0, 1, 2].map((i) => (
          <Arrow key={i} from={[STAGES[i]!.x + 102, PY]} to={[STAGES[i + 1]!.x - 102, PY]} tone="faint" delay={s === 0 ? 0.3 + i * 0.3 : 0} />
        ))}

        {/* 1: offline regression suite */}
        <Place show={s === 1}>
          <Table
            x={130}
            y={300}
            colW={[300, 140, 140]}
            rowH={52}
            columns={['saved case', 'v1', 'v2']}
            rows={[
              ['refund window', '✓', '✓'],
              ['cancel an order', '✓', '✓'],
              ['angry customer', '✓', '✓'],
              ['order status', '✓', '✗'],
              ['legal question', '✓', '✓'],
            ]}
            highlightRows={{ 3: 'danger' }}
            stagger={0.15}
          />
          <Label x={790} y={420} size="sm" tone="danger" wrap={300} delay={1.4}>passed before, fails now: a regression</Label>
          <Label x={790} y={510} size="sm" tone="accent" wrap={300} delay={2.2}>blocked until fixed, then rerun the whole set</Label>
        </Place>

        {/* 2–5: live traffic */}
        <Place show={live}>
          <NetNode kind="user" x={120} y={500} label="users" size={90} />
          <Box x={ROUTER[0]} y={ROUTER[1]} w={130} h={64} label="router" labelSize="sm" tone="ink" />
          <Arrow from={[170, 500]} to={[ROUTER[0] - 68, 500]} tone="faint" />
          <Box x={V1[0]} y={V1[1]} w={180} h={70} label="v1 control" sub={rolledBack ? '100%' : '90%'} labelSize="sm" tone="info" fill="soft" glow={rolledBack} glowTone="info" />
          <Box x={V2[0]} y={V2[1]} w={180} h={70} label="v2 canary" sub={rolledBack ? 'rolled back' : '10%'} labelSize="sm" tone={rolledBack ? 'danger' : 'warning'} fill="soft" dashed={rolledBack} />
          <Arrow from={[ROUTER[0] + 66, 490]} to={[V1[0] - 92, V1[1]]} tone="info" />
          <Arrow from={[ROUTER[0] + 66, 510]} to={[V2[0] - 92, V2[1]]} tone="warning" dashed={rolledBack} />
        </Place>
        {s === 2 &&
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
            <Travel key={`r-${k}`} path={[ROUTER, k === 4 ? V2 : V1]} tone={k === 4 ? 'warning' : 'info'} w={26} h={26} duration={0.9} delay={0.3 + k * 0.35} absorb />
          ))}
        {s === 4 &&
          [0, 1, 2, 3, 4].map((k) => <Travel key={`rb-${k}`} path={[ROUTER, V1]} tone="info" w={26} h={26} duration={0.9} delay={2.2 + k * 0.35} absorb />)}

        {/* dashboard */}
        <Place show={s >= 3 && s <= 5}>
          <Label x={MX} y={330} anchor="start" size="sm" weight={650}>thumbs-down rate</Label>
          <Meter x={MX} y={410} w={MW} value={4 / SCALE} tone="info" label="v1" valueLabel="4%" />
          <Meter x={MX} y={510} w={MW} value={v2Rate / SCALE} tone={s >= 4 ? 'danger' : 'warning'} label="v2" valueLabel={`${v2Rate}%`} duration={s === 4 ? 1.6 : 1} delay={s === 4 ? 0.3 : 0} />
          <Arrow from={[MX + (6 / SCALE) * MW, 380]} to={[MX + (6 / SCALE) * MW, 545]} head="none" tone="danger" dashed />
          <Label x={MX + (6 / SCALE) * MW} y={570} size="xs" tone="danger">guardrail 6%</Label>
          <Label x={MX} y={640} anchor="start" size="xs" tone="muted" wrap={260} show={s === 3}>also: hand-offs to a human, cost, latency</Label>
          <Label x={MX} y={640} anchor="start" size="sm" tone="danger" weight={650} show={s === 4} delay={1.9}>auto rollback</Label>
        </Place>

        {/* 5: close the loop */}
        {s === 5 && <Travel key="loop" path={[[V2[0] + 92, V2[1]], [670, 300], [STAGES[1]!.x, PY + 40]]} label="+ failed chats" tone="danger" duration={2} delay={0.4} glow absorb />}
        <Label x={375} y={300} size="xs" tone="accent" show={s === 5} delay={2.4}>labelled, added as new cases</Label>

        {/* 6: healthy path */}
        <Place show={s === 6}>
          {[
            { pct: '10%', v: 0.1 },
            { pct: '50%', v: 0.5 },
            { pct: '100%', v: 1 },
          ].map((r, i) => (
            <Meter key={r.pct} x={180} y={360 + i * 100} w={640} value={r.v} tone="success" label={`stage ${i + 1}: v2 gets ${r.pct} of traffic`} valueLabel={r.pct} delay={0.3 + i * 0.9} />
          ))}
          <Label x={500} y={660} size="sm" tone="muted" wrap={820} delay={3}>at each stage: guardrails hold and the A/B difference is real, not noise</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Two gates for every change</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="accent">offline: regression suite blocks what used to pass</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="warning">online: canary on a small share vs the control</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="danger">guardrail crossed → automatic rollback</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="success">healthy → ramp up 10% → 50% → 100%</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="info">production failures become new test cases</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Two gates: offline suite, then a canary with rollback',
  steps: [
    { caption: 'You edit the system prompt so answers are shorter. Did that break anything? A safe change passes **two gates**: an offline test suite first, then a small live experiment, before it reaches everyone.', duration: 11000 },
    { caption: 'Gate 1 is a **regression suite**: the golden set of saved cases, rerun on every change. A **regression** is something that used to pass and now fails. Here v2 breaks “order status”, so the release is blocked until the prompt is fixed and the whole set passes again.', duration: 15000 },
    { caption: 'The golden set is only a sample; real users ask things nobody saved. So gate 2 is live. A router sends 10% of real traffic to v2, the **canary**, and keeps 90% on v1, the **control**.', duration: 12500 },
    { caption: 'Both groups are compared on live signals: thumbs-down rate, regenerate clicks, hand-offs to a human, cost and latency. Before starting you set a **guardrail**: v2’s thumbs-down rate may not exceed 6%.', duration: 13000 },
    {
      caption: 'Over the day, v2’s thumbs-down rate climbs to 9% and crosses the guardrail. A check that runs every few minutes **rolls back automatically**: the router sends all traffic to v1, with no one paged to decide.',
      checkpoint: {
        prompt: 'The canary passed the offline suite, but live its thumbs-down rate rises past the 6% guardrail. What should happen?',
        options: ['Keep it running until the full rollout', 'Switch its traffic back to v1 automatically', 'Delete the golden set: it was wrong'],
        answer: 1,
        explanation: 'Guardrails exist so a bad change is undone quickly and automatically. The golden set was not wrong, just incomplete; the next step fixes that.',
      },
      duration: 13500,
    },
    { caption: '**Close the loop.** The conversations that went wrong are pulled, labelled and added to the golden set. Next time, gate 1 catches this failure offline, before any user sees it.', duration: 11500 },
    { caption: 'If the canary had stayed healthy, you ramp up in stages: 10%, then 50%, then 100%. At each stage the guardrails must hold, and the difference from the control must be real, not random noise.', duration: 12000 },
    { caption: 'Interview answer: every change runs an offline regression suite built from real failures, then a canary on a small share of traffic compared with the control. Guardrails trigger automatic rollback, and production failures become new test cases.', duration: 12500 },
  ],
  Scene,
});

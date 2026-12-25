'use client';
import { Arrow, Label, NetNode, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   services ink · the trace header in flight accent · spans success · the collector info
 *   the slow hop danger · a broken trace warning
 * All times are illustrative and consistent across steps.
 */

type Pt = [number, number];
const N: Record<string, Pt> = {
  gw: [130, 320],
  or: [370, 320],
  inv: [620, 220],
  pay: [620, 440],
  bank: [870, 440],
};
const NODES = [
  { k: 'gw', label: 'gateway', span: 's1', parent: '—', kind: 'server' as const, step: 0 },
  { k: 'or', label: 'orders', span: 's2', parent: 's1', kind: 'server' as const, step: 1 },
  { k: 'inv', label: 'inventory', span: 's3', parent: 's2', kind: 'server' as const, step: 2 },
  { k: 'pay', label: 'payments', span: 's4', parent: 's2', kind: 'server' as const, step: 2 },
  { k: 'bank', label: 'bank call', span: 's5', parent: 's4', kind: 'cloud' as const, step: 2 },
];
const CALLS: { from: string; to: string; parent: string; step: number }[] = [
  { from: 'gw', to: 'or', parent: 's1', step: 1 },
  { from: 'or', to: 'inv', parent: 's2', step: 2 },
  { from: 'or', to: 'pay', parent: 's2', step: 2 },
  { from: 'pay', to: 'bank', parent: 's4', step: 2 },
];
const COLLECTOR: Pt = [500, 660];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 3 || s === 5;
  const broken = s === 5;

  return (
    <>
      <SceneTitle sub="one id, passed along every call">Distributed tracing</SceneTitle>

      {/* the services and the spans they open */}
      {NODES.map((n) => {
        const p = N[n.k]!;
        const lost = broken && n.k !== 'gw' && n.k !== 'or';
        return (
          <g key={n.k}>
            <NetNode kind={n.kind} x={p[0]} y={p[1]} size={90} label={n.label} tone={lost ? 'warning' : 'ink'} show={map} />
            <Label x={p[0]} y={p[1] + 92} size="xs" mono tone={lost ? 'warning' : 'success'} show={map && s >= n.step} delay={s === n.step ? (n.step === 0 ? 1 : 2) : 0}>
              {lost ? `${n.span}, trace 9e1c` : n.parent === '—' ? `${n.span} (root)` : `${n.span} ← ${n.parent}`}
            </Label>
          </g>
        );
      })}
      {s === 0 && <Travel key="in" path={[[20, 250], [130, 250]]} label="POST /checkout" size="xs" tone="muted" absorb delay={0.2} duration={0.8} />}
      <Label x={130 + 10} y={180} size="sm" tone="accent" weight={650} show={map} delay={s === 0 ? 1 : 0}>
        {broken ? 'trace 4bf9 stops at orders' : 'trace id: 4bf9'}
      </Label>

      {CALLS.map((k) => {
        const a = N[k.from]!;
        const b = N[k.to]!;
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const p0: Pt = [a[0] + ux * 55, a[1] + uy * 55];
        const p1: Pt = [b[0] - ux * 55, b[1] - uy * 55];
        const dropped = broken && k.from === 'or';
        return (
          <g key={`${k.from}${k.to}`}>
            <Arrow from={p0} to={p1} tone={dropped ? 'warning' : 'faint'} dashed={dropped} show={map && s >= k.step} />
            {s === k.step && (
              <Travel key={`h${k.from}${k.to}`} path={[p0, p1]} label={`4bf9 · parent ${k.parent}`} size="xs" tone="accent" absorb delay={k.from === 'pay' ? 1.6 : 0.4} duration={1.2} />
            )}
          </g>
        );
      })}
      <Label x={500} y={600} size="sm" mono tone="accent" show={s === 1} delay={0.4}>
        traceparent: trace=4bf9, parent=s1 (simplified)
      </Label>

      {/* step 3: spans flow to the collector */}
      <NetNode kind="db" x={COLLECTOR[0]} y={COLLECTOR[1]} size={80} label="" tone="info" show={s === 3} />
      <Label x={COLLECTOR[0] + 70} y={COLLECTOR[1]} size="sm" tone="info" anchor="start" show={s === 3}>
        collector: groups spans by trace id
      </Label>
      {s === 3 &&
        NODES.map((n, i) => (
          <Travel key={`sp${n.k}`} path={[[N[n.k]![0], N[n.k]![1] + 60], [COLLECTOR[0], COLLECTOR[1] - 45]]} label={n.span} size="xs" tone="success" absorb delay={0.4 + i * 0.35} duration={1.3} />
        ))}

      {/* step 4: the waterfall */}
      <Timeline
        x={50}
        y={190}
        w={900}
        laneH={70}
        labelW={210}
        domain={[0, 3.2]}
        ticks={[0, 1, 2, 3]}
        tickFormat={(v) => `${v} s`}
        lanes={[
          { id: 's1', label: 'gateway s1', segments: [{ start: 0, end: 3.2, tone: 'success', label: '3.2 s' }] },
          { id: 's2', label: 'orders s2', segments: [{ start: 0.1, end: 3.1, tone: 'success', label: '3.0 s' }] },
          { id: 's3', label: 'inventory s3', segments: [{ start: 0.2, end: 0.5, tone: 'success', label: '0.3' }] },
          { id: 's4', label: 'payments s4', segments: [{ start: 0.6, end: 3.0, tone: 'success', label: '2.4 s' }] },
          { id: 's5', label: 'bank call s5', segments: [{ start: 0.7, end: 2.9, tone: 'danger', label: '2.2 s, all its own' }] },
        ]}
        show={s === 4}
      />
      <Label x={500} y={610} size="sm" tone="danger" weight={650} wrap={860} show={s === 4} delay={1.4}>
        self time = duration minus children: payments 0.2 s, bank call 2.2 s
      </Label>

      {/* step 5: a missing header breaks the trace */}
      <Label x={500} y={640} size="sm" tone="warning" wrap={860} show={broken} delay={0.6}>
        orders forgot to forward the header: everything after it starts a new trace, 9e1c
      </Label>

      {/* step 6: sampling */}
      <Table
        x={60}
        y={190}
        columns={['sampling', 'decided', 'keeps']}
        colW={[220, 300, 360]}
        rowH={66}
        rows={[
          ['head', 'at the first service', 'a fixed fraction'],
          ['tail', 'after the trace ends', 'the slow and failed ones'],
        ]}
        highlightRows={{ 1: 'success' }}
        show={s >= 6}
      />
      <Label x={500} y={430} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.6}>
        Tracing every request costs storage, so systems keep a sample.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Follow the trace id',
  steps: [
    {
      caption: 'A checkout request reaches the gateway with no trace yet. The gateway creates a **trace id**, 4bf9, and opens the first **span**, s1: a timed piece of work with a start, a duration and its own id.',
      duration: 12000,
    },
    {
      caption: 'When the gateway calls orders, it adds a header carrying the trace id and its own span id. Orders reads it and opens span s2 with **parent** s1. This passing-along is **context propagation**.',
      duration: 12500,
    },
    {
      caption: 'Orders calls inventory and payments, each with parent s2. Payments calls the bank, with parent s4. Every span now shares trace 4bf9 and points at the span that called it.',
      duration: 12000,
    },
    {
      caption: 'Each service sends its finished spans in the background to a **collector**, so the request itself is not slowed. The collector groups them by trace id and uses the parent links to rebuild the tree.',
      duration: 12000,
    },
    {
      caption: 'The tree drawn as a waterfall. Outer spans are long because they wait for their children, so look at **self time**: duration minus children. The bank call spends 2.2 of 3.2 seconds on its own. That is the slow hop.',
      duration: 14000,
      checkpoint: {
        prompt: 'gateway 3.2 s, orders 3.0 s, payments 2.4 s, and payments\' child, the bank call, 2.2 s. Where is the time really spent?',
        options: ['gateway: the longest bar', 'payments: 2.4 s', 'the bank call: 2.2 s of its own'],
        answer: 2,
        explanation: 'Each outer span includes the time it waits for its children. Payments has only 0.2 s of its own; the bank call has 2.2 s with no children, so it is the slow hop.',
      },
    },
    {
      caption: 'The classic failure: one service does not forward the header. Everything after it starts a new trace id, and the request falls apart into two unrelated traces. Tracing libraries that wrap your HTTP client and server forward it for you.',
      duration: 13000,
    },
    {
      caption: 'Storing every trace is costly, so systems **sample**: decide up front to keep a fraction, or decide after the trace ends and keep the slow and failed ones. The interview line: propagate the trace id, rebuild spans into a waterfall, and find the largest self time.',
      duration: 14500,
    },
  ],
  Scene,
});

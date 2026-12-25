'use client';
/**
 * /dev/gallery — every lesson primitive rendered in BOTH themes, steppable so you
 * can see its motion. Use it to review visual consistency and token usage.
 */
import { MotionConfig, motionValue, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ClockProvider } from '@/lesson/clock';
import { baseTransition } from '@/design/motion';
import {
  Arrow, BarChart, Box, Brace, Callout, Camera, Cells, CodeBlock, Counter, Flow, Graph, Highlight, Label, LineChart, LinkedList, Matrix, Memory, Meter, NetNode, Packet, Pipeline, Pointer, Queue, SceneTitle, Split, Stage, Swimlane, Sweep, Table, Timeline, Travel, Tree, along, cellX, ink,
} from '@/lesson';

interface Demo {
  name: string;
  note: string;
  steps: number;
  render: (s: number) => ReactNode;
}

const DEMOS: Demo[] = [
  {
    name: 'Label · SceneTitle · Box · Arrow',
    note: 'Text sizes and tones; boxes in four fills; straight + curved arrows that draw in.',
    steps: 3,
    render: (s) => (
      <>
        <SceneTitle sub="sub-title in faint ink">Scene title</SceneTitle>
        <Box x={220} y={300} w={240} h={110} label="surface" sub="fill='surface'" />
        <Box x={520} y={300} w={240} h={110} label="soft accent" tone="accent" fill="soft" glow={s >= 1} />
        <Box x={810} y={300} w={200} h={110} label="solid" tone="ink" fill="solid" />
        <Arrow from={[340, 300]} to={[400, 300]} trim={[0, 4]} show={s >= 1} />
        <Arrow from={[520, 360]} to={[810, 360]} bend={-0.3} tone="accent" label="curved, labelled" show={s >= 2} trim={[8, 8]} />
        <Label x={500} y={560} size="xl" weight={650} show={s >= 2}>
          One idea per scene.
        </Label>
        <Label x={500} y={630} size="sm" tone="faint">
          xs · sm · md · lg · xl · hero
        </Label>
      </>
    ),
  },
  {
    name: 'Cells · Pointer · Brace',
    note: 'Arrays with indices, keyed movement and highlights; pointers aim at cell centers.',
    steps: 4,
    render: (s) => {
      const vals = [7, 2, 9, 4, 1, 8];
      const order = s >= 3 ? [1, 4, 3, 0, 5, 2] : [0, 1, 2, 3, 4, 5];
      const i = Math.min(s, 2);
      return (
        <>
          <Cells x={150} y={330} values={order.map((k) => vals[k]!)} keys={order} highlight={s < 3 ? { [i]: 'accent', [5 - i]: 'info' } : {}} label="nums" />
          {s < 3 && <Pointer x={cellX(150, i)} y={398} label="i" />}
          {s < 3 && <Pointer x={cellX(150, 5 - i)} y={398} label="j" tone="info" />}
          <Brace x1={150} x2={150 + 6 * 78 - 6} y={470} label="n = 6" show={s >= 3} />
        </>
      );
    },
  },
  {
    name: 'Memory (names → objects)',
    note: 'Frames hold names; heap objects show type, value and refcount; arrows are references.',
    steps: 3,
    render: (s) => (
      <Memory
        frames={[{ id: 'g', name: 'module globals', vars: [{ name: 'a', ref: 'l1' }, ...(s >= 1 ? [{ name: 'b', ref: 'l1', tone: 'accent' as const }] : [])] }]}
        objects={[{ id: 'l1', x: 640, y: 260, type: 'list', value: s >= 2 ? '[1, 2, 3]' : '[1, 2]', refcount: s >= 1 ? 2 : 1, tone: s >= 2 ? 'accent' : undefined, w: 240 }]}
      />
    ),
  },
  {
    name: 'CodeBlock',
    note: 'Token-colored syntax; highlighted lines, focus dimming, execution cursor.',
    steps: 4,
    render: (s) => (
      <CodeBlock
        x={90}
        y={120}
        w={820}
        title="example.py"
        code={`def append_to(item, bucket=[]):\n    bucket.append(item)   # mutates the default\n    return bucket\n\nprint(append_to(1))  # [1]\nprint(append_to(2))  # [1, 2] !`}
        highlight={[[1], [2], [5], [6]][s] ?? []}
        focus
        cursor={[1, 2, 5, 6][s]}
      />
    ),
  },
  {
    name: 'Tree · B-tree',
    note: 'Auto-layout; keyed nodes so splits animate; highlighted search path.',
    steps: 2,
    render: (s) =>
      s === 0 ? (
        <Tree x={500} y={170} root={{ id: 'r', keys: [10, 20, 30, 40] }} highlight={['r']} />
      ) : (
        <Tree x={500} y={170} root={{ id: 'r2', keys: [30], children: [{ id: 'r', keys: [10, 20] }, { id: 'n', keys: [40, 50] }] }} highlight={['r2', 'n']} highlightEdges={[['r2', 'n']]} />
      ),
  },
  {
    name: 'Graph · LinkedList · Queue',
    note: 'General graphs, singly linked lists and FIFO queues with enqueue/dequeue motion.',
    steps: 3,
    render: (s) => (
      <>
        <Graph
          nodes={[
            { id: 'A', x: 160, y: 200, tone: 'accent' },
            { id: 'B', x: 340, y: 140 },
            { id: 'C', x: 340, y: 270, tone: s >= 1 ? 'accent' : undefined },
          ]}
          edges={[
            { from: 'A', to: 'B', directed: true, label: '4' },
            { from: 'A', to: 'C', directed: true, label: '1', tone: s >= 1 ? 'accent' : undefined },
          ]}
        />
        <LinkedList x={470} y={200} nodes={[{ id: 'a', value: 3 }, { id: 'b', value: 5, tone: s >= 2 ? 'accent' : undefined }, ...(s >= 2 ? [{ id: 'c', value: 8 }] : [])]} w={90} gap={46} />
        <Queue x={160} y={520} capacity={7} items={['t1', 't2', 't3', 't4'].slice(s >= 2 ? 1 : 0, 2 + s).map((t) => ({ id: t, label: t }))} label="run queue" />
      </>
    ),
  },
  {
    name: 'Matrix · Tensor · Table',
    note: 'Numeric grids with row/col/cell highlights; tensors as stacks; relational rows.',
    steps: 2,
    render: (s) => (
      <>
        <Matrix x={80} y={170} data={[[1, 0, 2], [0, 1, 3], [4, 5, 6]]} label="W (3×3)" rowHighlight={s >= 1 ? { 1: 'accent' } : {}} depth={3} />
        <Table x={420} y={170} columns={['id', 'name', 'dept']} colW={[80, 160, 150]} rows={[[1, 'Ada', 'eng'], [2, 'Grace', 'eng'], [3, 'Linus', 'ops']]} highlightRows={s >= 1 ? { 1: 'accent' } : {}} label="employees" />
      </>
    ),
  },
  {
    name: 'NetNode · Packet · Flow',
    note: 'System-design vocabulary: clients, LBs, servers, caches, DBs, queues; messages in flight.',
    steps: 3,
    render: (s) => (
      <>
        <NetNode kind="client" x={110} y={300} label="client" />
        <NetNode kind="lb" x={330} y={300} label="load balancer" active={s === 1} />
        <NetNode kind="server" x={560} y={200} label="app-1" />
        <NetNode kind="server" x={560} y={400} label="app-2" active={s === 2} />
        <NetNode kind="cache" x={790} y={200} label="cache" />
        <NetNode kind="db" x={790} y={400} label="postgres" />
        <Flow from={[170, 300]} to={[270, 300]} />
        <Packet from={[330, 300]} to={[560, 400]} at={s >= 2 ? 1 : 0} label="GET" show={s >= 1} />
        <Arrow from={[620, 400]} to={[730, 400]} trim={[0, 6]} show={s >= 2} label="SQL" />
        <NetNode kind="queue" x={110} y={600} size={80} label="queue" />
        <NetNode kind="cloud" x={300} y={600} size={80} label="cloud" />
        <NetNode kind="function" x={490} y={600} size={80} label="lambda" />
        <NetNode kind="cpu" x={680} y={600} size={80} label="cpu" />
        <NetNode kind="thread" x={870} y={600} size={80} label="thread" />
      </>
    ),
  },
  {
    name: 'Swimlane · Travel · Meter · NetNode glow',
    note: 'Role-coloured lanes side by side (each actor keeps one tone), items travelling along routed paths (one at a time vs a batch, or stopping part-way), meters filling at different speeds, and a glow ping on arrival.',
    steps: 3,
    render: (s) => (
      <>
        <Swimlane x={40} y={150} w={280} h={500} title="client" sub="sends requests" tone="ink" />
        <Swimlane x={360} y={150} w={280} h={500} title="primary" sub="takes writes" tone="accent" active={s === 1} />
        <Swimlane x={680} y={150} w={280} h={500} title="replica" sub="copies changes" tone="info" active={s === 2} />
        <NetNode kind="client" x={180} y={330} size={90} />
        <NetNode kind="db" x={500} y={330} size={90} tone="accent" glow={s === 1} />
        <NetNode kind="db" x={820} y={330} size={90} tone="info" glow={s === 2} />
        {s >= 1 && [0, 1, 2].map((i) => <Travel key={`w${s}${i}`} path={[[230, 330], [450, 330]]} delay={i * 0.35} label="write" absorb />)}
        {s >= 2 && <Travel key="batch" path={[[500, 400], [500, 460], [820, 460], [820, 400]]} label="3 changes" tone="warning" glow />}
        {s === 2 && <Travel key="slow" path={[[500, 520], [820, 520]]} until={0.45} duration={2.4} label="on the way" tone="warning" />}
        <Meter x={380} y={590} w={240} value={s >= 1 ? 1 : 0} duration={0.6} tone="accent" label="commit" valueLabel={s >= 1 ? 'fast' : ''} />
        <Meter x={700} y={590} w={240} value={s >= 2 ? 0.45 : 0} duration={2.4} tone="info" label="applied" valueLabel={s >= 2 ? 'lagging' : ''} />
      </>
    ),
  },
  {
    name: 'Pipeline / DAG',
    note: 'Stages with status (idle, running, done, failed, skipped).',
    steps: 3,
    render: (s) => (
      <Pipeline
        x={60}
        y={320}
        stages={[
          { id: 'e', label: 'extract', col: 0, status: s >= 1 ? 'done' : 'running' },
          { id: 't', label: 'transform', col: 1, status: s >= 2 ? 'done' : s >= 1 ? 'running' : 'idle', sub: 'spark' },
          { id: 'q', label: 'quality', col: 2, row: -1, status: s >= 2 ? 'failed' : 'idle' },
          { id: 'l', label: 'load', col: 2, row: 1, status: s >= 2 ? 'skipped' : 'idle' },
        ]}
        edges={[['e', 't'], ['t', 'q'], ['t', 'l']]}
      />
    ),
  },
  {
    name: 'Counter · BarChart · LineChart',
    note: 'Numbers that tween; bars that grow; lines that draw.',
    steps: 3,
    render: (s) => (
      <>
        <Counter x={220} y={200} value={[0, 1024, 1_048_576][s] ?? 0} label="BYTES" tone="accent" />
        <BarChart x={420} y={120} w={480} h={200} bars={[{ label: '1 thr', value: 10 }, { label: '2 thr', value: s >= 1 ? 10.4 : 0 }, { label: '4 thr', value: s >= 2 ? 10.9 : 0, tone: 'accent' }]} max={12} format={(v) => `${v.toFixed(1)}s`} yLabel="wall time" />
        <LineChart x={100} y={420} w={800} h={220} xDomain={[0, 10]} yDomain={[0, 1]} xLabel="days" yLabel="retention" series={[{ id: 'f', points: Array.from({ length: 11 }, (_, i) => [i, Math.pow(1 + i / (9 * (s + 1)), -1)] as const), tone: 'accent', label: `S=${s + 1}` }]} />
      </>
    ),
  },
  {
    name: 'Sweep · along (continuous plot motion)',
    note: 'One number animated through keyframes; the scene is redrawn from it every frame. Left: a ball hops down a loss curve step by step (ease per hop), its trail and loss readout landing on arrival. Right: a fitted line sweeps its slope while the residual squares grow and shrink with it.',
    steps: 3,
    render: (s) => {
      const f = (x: number) => (x - 3) * (x - 3);
      const P = (x: number): [number, number] => [60 + x * 70, 640 - f(x) * 45];
      const xs = [0.2, 1.32, 2.0, 2.4, 2.64];
      const pts = xs.map(P);
      const DX = [1, 2, 3, 4, 5];
      const DY = [2, 4, 5, 4, 6];
      const Q = (x: number, y: number): [number, number] => [520 + x * 75, 640 - y * 70];
      return (
        <>
          <LineChart series={[{ id: 'bowl', points: Array.from({ length: 31 }, (_, i) => [i * 0.2, f(i * 0.2)] as const), tone: 'muted' }]} x={60} y={190} w={420} h={450} xDomain={[0, 6]} yDomain={[0, 10]} xLabel="weight" yLabel="loss" draw={false} />
          <Sweep key={`b${s}`} values={s === 0 ? [0] : [0, 1, 2, 3, 4]} duration={3} delay={0.3}>
            {(v) => (
              <>
                {pts.slice(0, Math.floor(v) + 1).map((p, i) => (
                  <Box key={i} x={p[0]} y={p[1]} w={12} h={12} radius={6} tone="accent" fill="soft" />
                ))}
                <Box x={along(pts, v)[0]} y={along(pts, v)[1]} w={26} h={26} radius={13} tone="accent" fill="solid" />
                <Label x={480} y={150} anchor="end" size="sm" mono tone="accent">{`loss ${f(xs[Math.floor(v)]!).toFixed(2)}`}</Label>
              </>
            )}
          </Sweep>
          {DX.map((x, i) => <Box key={x} x={Q(x, DY[i]!)[0]} y={Q(x, DY[i]!)[1]} w={14} h={14} radius={7} tone="ink" fill="solid" />)}
          <Sweep key={`l${s}`} values={s === 1 ? [0, 0.8] : s === 2 ? [0.8, 0] : [0]} duration={2.4} delay={0.3}>
            {(m) => {
              const b = 4.2 - 3 * m;
              return (
                <>
                  {DX.map((x, i) => {
                    const r = DY[i]! - (m * x + b);
                    const side = Math.abs(r) * 70;
                    const [px, py] = Q(x, DY[i]!);
                    return <Box key={x} x={px + side / 2} y={py + (r > 0 ? side / 2 : -side / 2)} w={side} h={side} radius={2} tone="danger" fill="soft" strokeWidth="hair" />;
                  })}
                  <Arrow from={Q(0, b)} to={Q(6, 6 * m + b)} tone="accent" head="none" width="bold" draw={false} />
                  <Label x={520} y={150} anchor="start" size="sm" mono tone="accent">{`slope ${m.toFixed(2)}`}</Label>
                </>
              );
            }}
          </Sweep>
        </>
      );
    },
  },
  {
    name: 'Timeline',
    note: 'Lanes over time (threads, requests, jobs); progressive reveal and a "now" cursor.',
    steps: 3,
    render: (s) => (
      <Timeline
        x={60}
        y={200}
        w={880}
        domain={[0, 30]}
        until={[10, 20, 30][s]}
        cursor={[10, 20, 30][s]}
        ticks={[0, 5, 10, 15, 20, 25, 30]}
        tickFormat={(v) => `${v}ms`}
        lanes={[
          { id: 't1', label: 'thread 1', segments: [{ start: 0, end: 5, tone: 'accent', label: 'GIL' }, { start: 10, end: 15, tone: 'accent', label: 'GIL' }, { start: 20, end: 25, tone: 'accent', label: 'GIL' }] },
          { id: 't2', label: 'thread 2', segments: [{ start: 5, end: 10, tone: 'info', label: 'GIL' }, { start: 15, end: 20, tone: 'info', label: 'GIL' }, { start: 25, end: 30, tone: 'info', label: 'GIL' }] },
          { id: 'io', label: 'I/O', segments: [{ start: 2, end: 14, ghost: true, label: 'waiting' }] },
        ]}
      />
    ),
  },
  {
    name: 'Callout · Highlight · Split · Camera',
    note: 'Explain-a-thing bubbles, attention rings, side-by-side compare, and camera zoom.',
    steps: 3,
    render: (s) => (
      <Camera zoom={s === 2 ? 1.6 : 1} x={s === 2 ? 270 : 500} y={s === 2 ? 380 : 375}>
        <Split
          y={150}
          h={500}
          leftTitle="BEFORE"
          rightTitle="AFTER"
          left={<Box x={225} y={230} w={220} h={100} label="def f(x=[])" mono labelSize="sm" tone="danger" fill="soft" />}
          right={<Box x={225} y={230} w={220} h={100} label="def f(x=None)" mono labelSize="sm" tone="success" fill="soft" />}
        />
        <Highlight x={265} y={380} w={260} h={130} show={s >= 1} label="look here" />
        <Callout at={[700, 560]} target={[685, 430]} text="A callout explains one thing, briefly, next to what it explains." show={s >= 1} />
      </Camera>
    ),
  },
];

function Pane({ theme, children }: { theme: 'dark' | 'light'; children: ReactNode }) {
  return (
    <div data-theme={theme} className="theme-pane">
      {children}
    </div>
  );
}

export function Gallery() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const reduced = !!useReducedMotion();
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setStep((s) => s + 1), 1800);
    return () => clearInterval(id);
  }, [auto]);
  const clockFor = useMemo(() => (s: number) => ({ step: s, progress: motionValue(1), speed: 1, reduced }), [reduced]);
  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="eyebrow">Dev · style gallery</p>
        <h1 className="h1">Primitive library</h1>
        <p className="lede">Every primitive, in both themes, animating through a few steps. Colors come only from tokens — if anything looks wrong in one theme, the bug is in the primitive or the tokens, never in a lesson.</p>
        <div className="row">
          <button className="btn btn-sm" onClick={() => setAuto((a) => !a)}>
            {auto ? 'Pause' : 'Auto-step'}
          </button>
          <button className="btn btn-sm" onClick={() => setStep((s) => s + 1)}>
            Next step
          </button>
          <button className="btn btn-sm btn-ghost" onClick={() => setStep(0)}>
            Reset
          </button>
          <span className="tiny faint">global step {step}</span>
        </div>
      </header>
      {DEMOS.map((d) => {
        const s = step % d.steps;
        return (
          <section key={d.name} className="gallery-item">
            <h3>
              <span>{d.name}</span>
              <span className="faint" style={{ fontWeight: 400 }}>
                step {s + 1}/{d.steps}
              </span>
            </h3>
            <p className="small muted" style={{ margin: 0, padding: '8px 14px' }}>
              {d.note}
            </p>
            <div className="grid-2" style={{ gap: 0 }}>
              {(['dark', 'light'] as const).map((t) => (
                <Pane key={t} theme={t}>
                  <MotionConfig transition={baseTransition} reducedMotion="user">
                    <ClockProvider value={clockFor(s)}>
                      <Stage label={`${d.name} — ${t}`}>{d.render(s)}</Stage>
                    </ClockProvider>
                  </MotionConfig>
                  <p className="tiny" style={{ margin: 0, padding: '4px 12px 8px', color: ink('faint') }}>
                    {t}
                  </p>
                </Pane>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

'use client';
import { Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type NetKind } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sources info · pipeline accent · sinks success · data in flight warning
 *   requests the pipeline sends (asking an API) ink
 */

const SOURCES: { id: string; kind: NetKind; label: string; y: number; step: number; how: string }[] = [
  { id: 'db', kind: 'db', label: 'app database', y: 220, step: 1, how: 'read by running a SQL query' },
  { id: 'api', kind: 'cloud', label: 'payment API', y: 350, step: 2, how: 'ask, one page of JSON at a time' },
  { id: 'files', kind: 'storage', label: 'partner files', y: 480, step: 3, how: 'pick up each new file as it lands' },
  { id: 'events', kind: 'client', label: 'click events', y: 610, step: 4, how: 'keep listening: events never stop' },
];

const SRC_X = 110;
const PIPE_X = 470;
const MID_Y = 415;
const SINK_X = 840;
const PIPE_IN = PIPE_X - 95;
const PIPE_OUT = PIPE_X + 95;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chain = s >= 6;
  const active = SOURCES.find((x) => x.step === s);

  // step 6+: the chain pipeline 1 → warehouse → pipeline 2 → dashboard
  const pipe1 = chain ? { x: 330, w: 150, h: 150 } : { x: PIPE_X, w: 190, h: 440 };
  const whX = chain ? 540 : SINK_X;

  return (
    <>
      <SceneTitle sub="a pipeline reads from sources and writes to sinks">Sources and sinks</SceneTitle>

      {SOURCES.map((src, i) => (
        <NetNode key={src.id} kind={src.kind} x={SRC_X} y={src.y} size={64} label={src.label} tone="info" glow={active?.id === src.id} show={s <= 7} delay={s === 0 ? i * 0.12 : 0} />
      ))}
      <Box x={pipe1.x} y={MID_Y} w={pipe1.w} h={pipe1.h} tone="accent" fill="soft" label={chain ? 'pipeline 1' : 'pipeline'} labelSize="sm" delay={s === 0 ? 0.5 : 0} />
      <NetNode kind="db" x={whX} y={MID_Y} size={chain ? 90 : 110} label="warehouse" tone="success" glow={s === 5 || s === 6} delay={s === 0 ? 0.7 : 0} />
      <Label x={SINK_X} y={MID_Y - 100} size="sm" tone="success" weight={650} show={s === 0 || s === 5} delay={0.9}>sink</Label>
      <Label x={SRC_X} y={150} size="sm" tone="info" weight={650} show={s === 0} delay={0.9}>sources</Label>

      {/* steps 1-3: one item from the active source into the pipeline, then out to the sink */}
      {SOURCES.filter((src) => src.id !== 'events').map((src) => (
        <g key={`flow-${src.id}`}>
          <Travel path={[[SRC_X + 40, src.y], [PIPE_IN, MID_Y]]} label={src.id === 'db' ? 'order 1001' : src.id === 'api' ? '{charges: [...]}' : 'sales.csv'} tone="warning" absorb show={s === src.step} delay={src.id === 'api' ? 1.6 : 0.3} duration={1.2} />
          <Travel path={[[PIPE_OUT, MID_Y], [SINK_X - 60, MID_Y]]} label="row" tone="warning" absorb show={s === src.step} delay={src.id === 'api' ? 3 : 1.7} duration={0.9} />
        </g>
      ))}
      {/* the API has to be asked first */}
      <Travel path={[[PIPE_IN, 330], [SRC_X + 40, 350]]} label="page 1?" tone="ink" absorb show={s === 2} delay={0.2} duration={1.1} />

      {/* step 4: events keep coming */}
      {[0, 1, 2, 3, 4].map((k) => (
        <Travel key={`ev-${k}`} path={[[SRC_X + 40, 610], [PIPE_IN, MID_Y + 40]]} label="click" size="xs" tone="warning" absorb show={s === 4} delay={0.3 + k * 0.55} duration={1.1} />
      ))}
      <Label x={PIPE_X} y={700} size="sm" tone="muted" show={!!active} delay={0.4}>
        {active?.how ?? ''}
      </Label>

      {/* step 5: every source lands in the sink; a lake is a sink too */}
      {SOURCES.map((src, i) => (
        <Travel key={`all-${src.id}`} path={[[SRC_X + 40, src.y], [PIPE_IN, MID_Y]]} tone="warning" w={30} h={30} absorb show={s === 5} delay={0.2 + i * 0.15} duration={1} />
      ))}
      <Travel path={[[PIPE_OUT, MID_Y], [SINK_X - 60, MID_Y]]} label="tables" tone="warning" absorb show={s === 5} delay={1.4} duration={0.9} />
      <NetNode kind="storage" x={SINK_X} y={640} size={64} label="data lake" tone="success" show={s === 5} delay={1.8} />
      <Label x={SINK_X} y={210} size="sm" tone="muted" wrap={250} show={s === 5} delay={2.2}>also: another app, a search index</Label>

      {/* step 6+: the warehouse is also a source */}
      <Box x={740} y={MID_Y} w={150} h={150} tone="accent" fill="soft" label="pipeline 2" labelSize="sm" show={chain} delay={0.6} />
      <NetNode kind="client" x={915} y={MID_Y} size={80} label="dashboard" tone="success" show={chain} delay={0.9} />
      <Travel path={[[405, MID_Y], [480, MID_Y]]} tone="warning" w={30} h={30} absorb show={s === 6} delay={1.2} duration={0.6} />
      <Travel path={[[595, MID_Y], [665, MID_Y]]} tone="warning" w={30} h={30} absorb show={s === 6} delay={2} duration={0.6} />
      <Travel path={[[815, MID_Y], [870, MID_Y]]} tone="warning" w={30} h={30} absorb show={s === 6} delay={2.8} duration={0.6} />
      <Box x={540} y={250} w={230} h={50} label="sink of pipeline 1" labelSize="xs" tone="success" fill="soft" show={chain} delay={1.4} />
      <Box x={540} y={590} w={230} h={50} label="source of pipeline 2" labelSize="xs" tone="info" fill="soft" glow={s === 6} glowTone="info" show={chain} delay={2.2} />
      <Label x={600} y={690} size="sm" tone="muted" wrap={620} show={s === 7} delay={0.3}>
        Source and sink are roles in one pipeline, not kinds of system.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where data comes from and where it goes',
  steps: [
    { caption: 'Every pipeline reads from one or more **sources** and writes to a **sink**. Here: four sources on the left, a pipeline in the middle, a warehouse as the sink.', duration: 8500 },
    { caption: 'The **application database** holds the app\'s own tables: orders, customers. The pipeline reads it by running a query, such as "all orders changed since yesterday".', duration: 9000 },
    { caption: 'An **API** (application programming interface) is a service you ask over the internet, such as a payment provider. The pipeline asks for page 1, gets JSON back, then asks for the next page.', duration: 10000 },
    { caption: '**Files**: a partner drops a CSV file into a shared folder every night. The pipeline picks up each new file when it lands.', duration: 7500 },
    { caption: 'An **event stream**: a small message every time something happens, such as a click. Events never stop arriving, so the pipeline keeps listening.', duration: 8500 },
    { caption: 'The **sink** is where the result is written. Most often a **data warehouse**, a database built for analysis. A data lake, another app or a search index can be sinks too.', duration: 9000 },
    {
      caption: 'A second pipeline reads the warehouse to feed a sales dashboard. The warehouse is the **sink** of pipeline 1 and the **source** of pipeline 2.',
      duration: 9500,
      checkpoint: {
        prompt: 'A second pipeline reads the warehouse to build a sales dashboard. For that pipeline, what is the warehouse?',
        options: ['A sink', 'A source', 'Neither: warehouses are always sinks'],
        answer: 1,
        explanation: 'Whatever a pipeline reads from is its source. The warehouse is a sink for the pipeline that loads it and a source for the one that reads it.',
      },
    },
    { caption: 'The interview answer: a source is any system a pipeline reads from, like an app database, an API, files or events. A sink is where it writes, like a warehouse. One pipeline\'s sink is often the next one\'s source.', duration: 10500 },
  ],
  Scene,
});

'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   events in flight warning · stateless filter info · stateful count accent
 *   state lost or wrong danger · correct / restored success · saved checkpoint muted
 */

const EVENTS = [
  { id: 'e1', type: 'view', page: '/home' },
  { id: 'e2', type: 'buy', page: '/shoes' },
  { id: 'e3', type: 'view', page: '/shoes' },
  { id: 'e4', type: 'buy', page: '/shoes' },
  { id: 'e5', type: 'buy', page: '/hats' },
];
const E6 = { id: 'e6', type: 'view', page: '/shoes' };

const TOP = { y: 140, h: 260, mid: 290 };
const BOT = { y: 420, h: 300, mid: 580 };
const PROC_X = 420;

const EVENT = `{"id": "e2", "type": "buy", "page": "/shoes",
 "time": "10:00:05"}`;

const gap = 0.8;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 4;
  const crashed = s === 3;
  const restored = s === 4;

  const passed = EVENTS.filter((e) => e.type === 'buy').map((e) => e.id);
  const stateRows: string[][] = crashed ? [['/shoes', '1']] : restored ? [['/home', '1'], ['/shoes', '4'], ['/hats', '1']] : s >= 2 ? [['/home', '1'], ['/shoes', '3'], ['/hats', '1']] : [];

  return (
    <>
      <SceneTitle sub="one event at a time, or with memory">Stream processing</SceneTitle>

      {/* step 0: what an event is */}
      <CodeBlock x={80} y={200} w={840} code={EVENT} lang="python" lineNumbers={false} title="one event" show={s === 0} />
      <Cells values={['e1', 'e2', 'e3', 'e4', 'e5', '…']} x={190} y={470} indices={false} label="a stream: events keep coming, there is no last one" show={s === 0} delay={0.8} stagger={0.15} />
      <Travel key="e0" path={[[60, 470], [180, 470]]} label="e6" size="xs" tone="warning" absorb show={s === 0} delay={1.8} duration={0.8} />

      {/* the two lanes */}
      <Swimlane x={40} y={TOP.y} w={920} h={TOP.h} tone="info" title="stateless: keep only buys" sub="each event judged on its own" show={lanes} dim={s === 2} />
      <Swimlane x={40} y={BOT.y} w={920} h={BOT.h} tone="accent" title="stateful: count events per page" sub="needs to remember earlier events" show={lanes && s >= 2} dim={s === 1} />

      <Box x={PROC_X} y={TOP.mid + 10} w={180} h={70} label="filter" sub="type == buy" tone="info" fill="soft" show={lanes} />
      <Box x={PROC_X} y={BOT.mid} w={180} h={70} label="count" sub="per page" tone="accent" fill="soft" show={lanes && s >= 2} glow={crashed} glowTone="danger" />

      {/* stateless flow */}
      {s === 1 &&
        EVENTS.map((e, i) => (
          <Travel key={`f-in-${e.id}`} path={[[70, TOP.mid + 10], [PROC_X - 95, TOP.mid + 10]]} label={`${e.id} ${e.type}`} size="xs" tone="warning" absorb delay={0.3 + i * gap} duration={1} />
        ))}
      {s === 1 &&
        EVENTS.filter((e) => e.type === 'buy').map((e) => (
          <Travel key={`f-out-${e.id}`} path={[[PROC_X + 95, TOP.mid + 10], [640, TOP.mid + 10]]} label={e.id} size="xs" tone="warning" absorb delay={1.4 + EVENTS.indexOf(e) * gap} duration={0.6} />
        ))}
      <Cells values={passed} x={650} y={TOP.mid + 10} cell={64} indices={false} show={lanes} delay={s === 1 ? 2 + 4 * gap : 0} />
      <Label x={PROC_X} y={TOP.mid + 80} size="xs" tone="muted" show={s === 1} delay={1}>
        views are dropped, nothing is remembered
      </Label>

      {/* stateful flow */}
      {s === 2 &&
        EVENTS.map((e, i) => (
          <Travel key={`c-in-${e.id}`} path={[[70, BOT.mid], [PROC_X - 95, BOT.mid]]} label={`${e.id} ${e.page}`} size="xs" tone="warning" absorb delay={0.3 + i * gap} duration={1} />
        ))}
      <Table
        x={620}
        y={470}
        columns={['page', 'count']}
        colW={[190, 120]}
        rowH={44}
        rows={stateRows}
        rowKeys={stateRows.map((r) => r[0]!)}
        highlightRows={crashed ? { 0: 'danger' } : restored ? { 1: 'success' } : {}}
        label="state"
        show={lanes && s >= 2}
        delay={s === 2 ? 0.3 + 5 * gap : s >= 3 ? 1.4 : 0}
      />

      {/* step 3: crash, restart with empty memory, then e6 arrives */}
      <Label x={PROC_X} y={BOT.mid + 70} size="sm" tone="danger" weight={650} show={crashed}>
        crash: memory lost
      </Label>
      {(crashed || restored) &&
        [TOP.mid + 10, BOT.mid].map((y) => (
          <Travel key={`e6-${s}-${y}`} path={[[70, y], [PROC_X - 95, y]]} label={`e6 ${y === BOT.mid ? E6.page : E6.type}`} size="xs" tone="warning" absorb delay={0.6} duration={1} />
        ))}
      <Label x={780} y={TOP.mid + 70} size="xs" tone="success" show={crashed || restored} delay={1.6}>
        e6 is a view: dropped, still correct
      </Label>
      <Label x={780} y={680} size="sm" tone="danger" weight={650} show={crashed} delay={1.8}>
        /shoes = 1, should be 4
      </Label>

      {/* step 4: checkpoint */}
      <Box x={250} y={BOT.mid + 80} w={300} h={70} label="checkpoint" sub="state + input position" tone="muted" fill="soft" dashed show={restored} />
      <Label x={780} y={680} size="sm" tone="success" weight={650} show={restored} delay={1.8}>
        restored, then e6: /shoes = 4
      </Label>

      {/* step 5: summary */}
      <Table
        x={60}
        y={180}
        columns={['', 'examples', 'after a restart']}
        colW={[190, 370, 320]}
        rowH={70}
        rows={[
          ['stateless', 'filter, reshape, parse', 'just continue'],
          ['stateful', 'count, sum, dedup, join', 'restore saved state'],
        ]}
        highlightRows={{ 0: 'info', 1: 'accent' }}
        show={s >= 5}
      />
      <Label x={500} y={460} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.6}>
        for every stateful step: where is the state, how big can it get, how is it restored?
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Filter vs count',
  steps: [
    { caption: 'An **event** is a small record of something that happened, with its time. A **stream** is a sequence of events with no last one, so a stream job never finishes: it processes each event as it arrives.', duration: 10500 },
    { caption: 'A **stateless** step judges each event on its own. This filter keeps only purchases: e2, e4 and e5 pass, the views are dropped. It remembers nothing between events.', duration: 10500 },
    { caption: 'A **stateful** step needs earlier events. Counting events per page means remembering the counts so far: that memory is the job\'s **state**. After five events, /shoes has 3.', duration: 10500 },
    {
      caption: 'The job crashes and restarts with **empty memory**. Then e6, a view of /shoes, arrives. The filter still gives the right answer. The count restarts from zero and says /shoes = 1 instead of 4.',
      duration: 12500,
      checkpoint: {
        prompt: 'The job restarts with empty memory, then e6 (a view of /shoes) arrives. Which output is now wrong?',
        options: ['The filter', 'The per-page count', 'Both'],
        answer: 1,
        explanation: 'The filter never needed history, so it is unaffected. The count lost its state and starts again from zero.',
      },
    },
    { caption: 'The fix is **checkpointing**: the engine regularly saves the state, together with its position in the input, to durable storage. After a restart it restores both and carries on: /shoes becomes 4.', duration: 11500 },
    { caption: 'The interview answer: stream processing runs continuously over unbounded events. Stateless steps such as filters handle each event alone; stateful ones such as counts, dedup and joins keep state, which must be checkpointed.', duration: 11500 },
  ],
  Scene,
});

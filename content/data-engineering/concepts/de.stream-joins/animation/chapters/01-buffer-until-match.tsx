'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   impressions info · clicks warning · the join operator accent
 *   matched output success · removed from state danger
 */

type Row = [string, string];
const IMP: Record<string, Row> = { A: ['A', '12:00'], B: ['B', '12:01'], C: ['C', '12:03'] };
const CLK: Record<string, Row> = { A: ['A', '12:04'], C: ['C', '12:05'] };

/** What each buffer holds, per step (keys). */
const IMP_STATE: Record<number, string[]> = { 0: [], 1: ['A', 'B'], 4: ['A', 'B', 'C'], 5: ['C'] };
const CLK_STATE: Record<number, string[]> = { 0: [], 2: ['A'], 3: ['A', 'C'], 5: [] };
const OUT: Record<number, string[]> = { 0: [], 2: ['A: shown 12:00, clicked 12:04'], 4: ['A: shown 12:00, clicked 12:04', 'C: shown 12:03, clicked 12:05'] };

const LT = { x: 80, y: 340 };
const RT = { x: 600, y: 340 };
const JOIN = { x: 500, y: 215 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const streams = s <= 5;
  const imps = c.pick(IMP_STATE).map((k) => IMP[k]!);
  const clks = c.pick(CLK_STATE).map((k) => CLK[k]!);
  const out = c.pick(OUT);

  return (
    <>
      <SceneTitle sub="the partner may not have arrived yet">Joining streams</SceneTitle>

      {/* the join operator */}
      <Box x={JOIN.x} y={JOIN.y} w={420} h={76} label="join on ad_id" sub="click within 10 min of impression" labelSize="sm" tone="accent" fill="soft" show={streams} />
      <Label x={LT.x} y={190} size="sm" tone="info" anchor="start" show={streams}>impressions</Label>
      <Label x={920} y={190} size="sm" tone="warning" anchor="end" show={streams}>clicks</Label>

      {/* the two buffers kept in state */}
      <Table x={LT.x} y={LT.y} label="impressions in state" columns={['ad', 'shown at']} colW={[100, 180]} rowH={44} rows={imps} rowKeys={imps.map((r) => r[0])} highlightRows={Object.fromEntries(imps.map((r, i) => [i, s === 4 && r[0] === 'C' ? 'success' : 'info']))} show={streams} delay={s === 1 || s === 4 ? 0.9 : 0} stagger={0.4} />
      <Table x={RT.x} y={RT.y} label="clicks in state" columns={['ad', 'clicked at']} colW={[100, 220]} rowH={44} rows={clks} rowKeys={clks.map((r) => r[0])} highlightRows={Object.fromEntries(clks.map((r, i) => [i, s === 3 && r[0] === 'C' ? 'accent' : 'warning']))} show={streams} delay={s === 2 || s === 3 ? 0.9 : 0} />

      {/* arrivals */}
      {s === 1 && ['A', 'B'].map((k, i) => <Travel key={`imp${k}`} path={[[LT.x + 40, 150], [LT.x + 40, 250], [LT.x + 140, 380]]} label={`imp ${k}`} size="xs" tone="info" absorb delay={i * 0.5} duration={0.9} />)}
      {s === 2 && <Travel key="clkA" path={[[880, 150], [880, 250], [RT.x + 160, 380]]} label="click A" size="xs" tone="warning" absorb duration={0.9} />}
      {s === 3 && <Travel key="clkC" path={[[880, 150], [880, 250], [RT.x + 160, 380]]} label="click C" size="xs" tone="warning" absorb duration={0.9} />}
      {s === 4 && <Travel key="impC" path={[[LT.x + 40, 150], [LT.x + 40, 250], [LT.x + 140, 380]]} label="imp C" size="xs" tone="info" absorb duration={0.9} />}

      {/* look-ups across to the other side */}
      <Arrow from={[RT.x, 400]} to={[LT.x + 280, 400]} tone="success" label="found A" labelSize="xs" show={s === 2} delay={1.2} />
      <Label x={RT.x + 330} y={444} size="xs" tone="accent" anchor="start" show={s === 3} delay={1.2}>waits</Label>
      <Label x={LT.x + 140} y={510} size="xs" tone="faint" show={s === 3} delay={1.2}>no impression C yet</Label>
      <Arrow from={[LT.x + 280, 488]} to={[RT.x, 444]} tone="success" label="found C" labelSize="xs" show={s === 4} delay={1.2} />

      {/* output */}
      <Label x={LT.x} y={605} size="sm" tone="muted" anchor="start" show={streams && out.length > 0 && s <= 4}>joined output</Label>
      {out.map((o, i) => (
        <Label key={o} x={LT.x} y={645 + i * 38} size="sm" tone="success" mono anchor="start" show={streams && s <= 4} delay={(s === 2 && i === 0) || (s === 4 && i === 1) ? 1.8 : 0}>{o}</Label>
      ))}

      {/* clean-up by watermark */}
      <Box x={500} y={625} w={880} h={140} tone="danger" fill="soft" show={s === 5} delay={0.3}>
        <Label y={-38} size="sm">watermark 12:12: impressions shown before 12:02</Label>
        <Label y={-4} size="sm">and clicks before 12:12 can no longer match: removed</Label>
        <Label y={36} size="sm" tone="muted">B was never clicked: an inner join emits nothing for it</Label>
      </Box>

      {/* stream-table join */}
      <Label x={80} y={200} size="sm" tone="info" anchor="start" show={s === 6}>orders stream</Label>
      {s === 6 && ['o1 c2', 'o2 c1'].map((o, i) => <Travel key={o} path={[[120, 300], [330, 300]]} label={o} size="xs" tone="info" absorb delay={i * 1.6} duration={0.9} />)}
      <Box x={420} y={300} w={170} h={80} label="look up" labelSize="sm" tone="accent" fill="soft" show={s === 6} />
      <Table x={570} y={230} label="customers table (current)" columns={['id', 'country']} colW={[110, 170]} rowH={44} rows={[['c1', 'DE'], ['c2', 'IN'], ['c3', 'US']]} highlightRows={{ 1: 'accent' }} show={s === 6} delay={0.2} />
      <Arrow from={[505, 300]} to={[568, 340]} tone="accent" show={s === 6} delay={0.9} />
      <Label x={80} y={460} size="sm" tone="success" mono anchor="start" show={s === 6} delay={1.2}>o1, customer c2, IN</Label>
      <Label x={80} y={500} size="sm" tone="success" mono anchor="start" show={s === 6} delay={2.8}>o2, customer c1, DE</Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 6} delay={3.2}>
        orders are not buffered: each looks up the row as it is right now
      </Label>

      <Box x={500} y={420} w={880} h={200} tone="accent" fill="soft" show={s === 7}>
        <Label y={-60} size="sm">stream-stream: buffer both sides in state by key;</Label>
        <Label y={-24} size="sm">emit a pair when the other side's match arrives</Label>
        <Label y={20} size="sm" tone="muted">a time bound + watermarks free old events</Label>
        <Label y={60} size="sm" tone="muted">stream-table: one lookup per event, nothing buffered</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Buffer until the match arrives',
  steps: [
    { caption: 'Two streams share a key, `ad_id`: **impressions** (an ad was shown) and **clicks** (it was clicked). We want each click paired with its impression, if it came within 10 minutes.', duration: 9500 },
    { caption: 'Impressions for ads A and B arrive. Neither has a click yet, so the job stores them in its **state**, keyed by ad, in case a click comes later.', duration: 9000 },
    { caption: 'A click for A arrives. The job looks in the impressions buffer for key A, finds it 4 minutes earlier, and emits the pair at once. The click is stored too.', duration: 9500 },
    {
      caption: 'A click for ad C arrives, but no impression for C has come in yet. The click is kept in state and **waits**.',
      duration: 9000,
      checkpoint: {
        prompt: 'A click for ad C arrives before C\'s impression. What should the join do with the click?',
        options: ['Drop it: there is nothing to match', 'Emit it with an empty impression', 'Keep it in state and wait for the impression'],
        answer: 2,
        explanation: 'Streams arrive out of order. The impression may simply be delayed, so the click is buffered until it shows up or the time limit passes.',
      },
    },
    { caption: 'The impression for C, shown at 12:03, arrives late. It looks in the clicks buffer, finds the waiting click, and the pair is emitted. Order of arrival did not matter.', duration: 9500 },
    { caption: 'Without a limit, nothing could ever leave the buffers and memory would run out. The 10-minute bound plus a **watermark**, the job\'s estimate of how far event time has got, lets it remove events that can no longer match.', duration: 12000 },
    { caption: 'A **stream-table join** is simpler. Each order looks up its customer in the current table and is emitted straight away. Nothing from the stream is buffered.', duration: 10000 },
    { caption: 'The interview answer: a stream-stream join buffers both sides in state and emits when a match arrives; a time bound and watermarks keep the state finite. A stream-table join is a lookup per event.', duration: 10500 },
  ],
  Scene,
});

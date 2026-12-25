'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   events (clicks) warning · event-time axis ink
 *   tumbling windows info · sliding windows accent · session windows success
 *   the event counted twice danger (look here)
 */

// click times in seconds (illustrative)
const EV = [2, 7, 9, 21, 24, 41, 44, 47, 55];
const AX0 = 200;
const AX1 = 940;
const DOMAIN = 70;
const sx = (t: number) => AX0 + (t / DOMAIN) * (AX1 - AX0);
const AXIS_Y = 210;

const ROW = { tumble: 310, slideA: 405, slideB: 460, session: 570 };
const TUMBLE = [
  { a: 0, b: 20, n: 3 },
  { a: 20, b: 40, n: 2 },
  { a: 40, b: 60, n: 4 },
];
const SLIDE = [
  { a: 0, b: 20, n: 3, row: 'slideA' as const },
  { a: 10, b: 30, n: 2, row: 'slideB' as const },
  { a: 20, b: 40, n: 2, row: 'slideA' as const },
  { a: 30, b: 50, n: 3, row: 'slideB' as const },
  { a: 40, b: 60, n: 4, row: 'slideA' as const },
];
// session = first event .. last event + 10 s gap
const SESSION = [
  { a: 2, b: 19, n: 3 },
  { a: 21, b: 34, n: 2 },
  { a: 41, b: 65, n: 4 },
];

function Win({ a, b, n, y, tone, show, delay, glow }: { a: number; b: number; n: number; y: number; tone: 'info' | 'accent' | 'success'; show: boolean; delay: number; glow?: boolean }) {
  const x1 = sx(a) + 2;
  const x2 = sx(b) - 2;
  return <Box x={(x1 + x2) / 2} y={y} w={x2 - x1} h={42} label={String(n)} mono labelSize="sm" tone={tone} fill="soft" radius={8} glow={glow} glowTone={tone} show={show} delay={delay} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const plot = s <= 3;

  return (
    <>
      <SceneTitle sub="the same clicks, grouped three ways">Windows</SceneTitle>

      {/* the event-time axis with the clicks */}
      <Arrow from={[AX0 - 10, AXIS_Y]} to={[AX1 + 10, AXIS_Y]} tone="ink" width="hair" show={plot} />
      <Label x={40} y={AXIS_Y} anchor="start" size="sm" tone="muted" show={plot}>
        event time
      </Label>
      {[0, 10, 20, 30, 40, 50, 60, 70].map((t) => (
        <Label key={`tk${t}`} x={sx(t)} y={AXIS_Y + 30} size="xs" mono tone="faint" show={plot}>
          {`${t}s`}
        </Label>
      ))}
      {EV.map((t, i) => (
        <Box key={`e${t}`} x={sx(t)} y={AXIS_Y - 26} w={18} h={18} radius={9} tone={t === 24 && s === 2 ? 'danger' : 'warning'} fill="solid" glow={t === 24 && s === 2} glowTone="danger" show={plot} delay={s === 0 ? i * 0.12 : 0} />
      ))}
      <Label x={500} y={380} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.4}>
        how many clicks per 20 seconds? the stream never ends, so cut it into windows
      </Label>

      {/* tumbling */}
      <Label x={40} y={ROW.tumble} anchor="start" size="sm" tone="info" weight={650} show={plot && s >= 1}>
        tumbling
      </Label>
      {TUMBLE.map((w, i) => (
        <Win key={`t${w.a}`} {...w} y={ROW.tumble} tone="info" show={plot && s >= 1} delay={s === 1 ? 0.3 + i * 0.5 : 0} />
      ))}

      {/* sliding */}
      <Label x={40} y={(ROW.slideA + ROW.slideB) / 2} anchor="start" size="sm" tone="accent" weight={650} show={plot && s >= 2}>
        sliding
      </Label>
      {SLIDE.map((w, i) => (
        <Win key={`s${w.a}`} a={w.a} b={w.b} n={w.n} y={ROW[w.row]} tone="accent" show={plot && s >= 2} delay={s === 2 ? 0.3 + i * 0.4 : 0} glow={s === 2 && (w.a === 10 || w.a === 20)} />
      ))}
      <Label x={sx(24)} y={ROW.slideB + 44} size="xs" tone="danger" show={s === 2} delay={2.4}>
        the click at 24s is in two windows
      </Label>

      {/* session */}
      <Label x={40} y={ROW.session} anchor="start" size="sm" tone="success" weight={650} show={plot && s >= 3}>
        session
      </Label>
      {SESSION.map((w, i) => (
        <Win key={`ss${w.a}`} {...w} y={ROW.session} tone="success" show={plot && s >= 3} delay={s === 3 ? 0.3 + i * 0.6 : 0} />
      ))}
      <Label x={(sx(9) + sx(21)) / 2} y={ROW.session + 46} size="xs" tone="muted" show={s === 3} delay={1}>
        12s quiet
      </Label>
      <Label x={(sx(24) + sx(41)) / 2} y={ROW.session + 46} size="xs" tone="muted" show={s === 3} delay={1.6}>
        17s quiet
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 3} delay={2.2}>
        gap = 10s: a session closes 10 seconds after its last click
      </Label>

      {/* step 4+: when to use which */}
      <Table
        x={60}
        y={180}
        columns={['window', 'shape', 'typical use']}
        colW={[200, 300, 380]}
        rowH={66}
        rows={[
          ['tumbling', 'fixed, no overlap', 'clicks per minute'],
          ['sliding', 'fixed, overlapping', 'last 5 min, every 1 min'],
          ['session', 'ends after a gap', 'one user visit'],
        ]}
        highlightRows={{ 0: 'info', 1: 'accent', 2: 'success' }}
        show={s >= 4}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s >= 4} delay={0.6}>
        each open window keeps a running count (state) until it closes
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to cut a stream',
  steps: [
    { caption: 'Nine clicks on the **event time** axis, at 2, 7, 9, 21, 24, 41, 44, 47 and 55 seconds (illustrative). We want clicks per 20 seconds, but a stream never ends, so we cut it into **windows**.', duration: 10500 },
    { caption: '**Tumbling** windows have a fixed size and never overlap: [0, 20), [20, 40), [40, 60). Every click lands in exactly one window. Counts: 3, 2, 4.', duration: 10000 },
    {
      caption: '**Sliding** windows are 20 seconds long but start every 10 seconds, so they overlap. The click at 24s counts in both [10, 30) and [20, 40). Some tools call these **hopping** windows.',
      duration: 12000,
      checkpoint: {
        prompt: 'Windows are 20 seconds long and a new one starts every 10 seconds. How many windows count the click at 24s?',
        options: ['One', 'Two', 'Three'],
        answer: 1,
        explanation: '24 is inside [10, 30) and inside [20, 40). With a 20-second size and a 10-second step, every click is in two windows.',
      },
    },
    { caption: '**Session** windows follow activity. A session closes after a **gap** of 10 quiet seconds. The 12-second pause after 9s ends session one; sessions have no fixed size, and are usually kept per user to measure a visit.', duration: 12500 },
    { caption: 'Which to choose: tumbling for per-period reports, sliding for smooth "last 5 minutes" figures, session for user visits. Each open window keeps a running count, its state, until it closes.', duration: 10500 },
    { caption: 'The interview answer: windows group an endless stream by event time. Tumbling is fixed and non-overlapping, sliding is fixed and overlapping so an event can count twice, and session windows close after a gap of inactivity.', duration: 11000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   event time axis info · processing time axis accent · events on time ink
 *   late / out-of-order events warning · wrong bucket danger · correct bucket success
 */

// seconds after 10:00:00 (illustrative)
const EV = [
  { k: 'A', e: 5, p: 7 },
  { k: 'B', e: 40, p: 42 },
  { k: 'C', e: 57, p: 115 },
  { k: 'D', e: 75, p: 77 },
  { k: 'E', e: 95, p: 97 },
  { k: 'F', e: 22, p: 190 },
];
const LATE = new Set(['C', 'F']);
const AX0 = 280;
const AX1 = 930;
const DOMAIN = 200;
const sx = (t: number) => AX0 + (t / DOMAIN) * (AX1 - AX0);
const TOP_Y = 250;
const BOT_Y = 480;
const MINUTES = [0, 60, 120, 180];
const fmt = (t: number) => `10:0${Math.floor(t / 60)}`;

function Axis({ y, label, tone, show }: { y: number; label: string; tone: 'info' | 'accent'; show: boolean }) {
  return (
    <>
      <Arrow from={[AX0 - 10, y]} to={[AX1 + 20, y]} tone={tone} width="hair" show={show} />
      <Label x={40} y={y - 12} anchor="start" size="sm" tone={tone} weight={650} show={show}>
        {label}
      </Label>
      {MINUTES.map((m) => (
        <Label key={`${label}${m}`} x={sx(m)} y={y + 52} size="xs" mono tone="faint" show={show}>
          {fmt(m)}
        </Label>
      ))}
      {MINUTES.map((m) => (
        <Box key={`${label}t${m}`} x={sx(m)} y={y} w={2} h={18} radius={1} tone="faint" fill="solid" show={show} />
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const plot = s <= 3;
  const arrived = (k: string) => (LATE.has(k) ? s >= 2 : s >= 1);

  return (
    <>
      <SceneTitle sub="when it happened vs when the job saw it">Event time vs processing time</SceneTitle>

      <Axis y={TOP_Y} label="event time" tone="info" show={plot} />
      <Label x={40} y={TOP_Y + 18} anchor="start" size="xs" tone="muted" show={plot}>
        stamped at the source
      </Label>
      <Axis y={BOT_Y} label="processing time" tone="accent" show={plot && s >= 1} />
      <Label x={40} y={BOT_Y + 18} anchor="start" size="xs" tone="muted" show={plot && s >= 1}>
        the job's own clock
      </Label>

      {EV.map((ev, i) => (
        <Box key={`t${ev.k}`} x={sx(ev.e)} y={TOP_Y - 40} w={42} h={40} label={ev.k} mono labelSize="sm" tone={LATE.has(ev.k) && s >= 2 ? 'warning' : 'ink'} fill={LATE.has(ev.k) && s >= 2 ? 'soft' : 'surface'} show={plot} delay={s === 0 ? i * 0.15 : 0} />
      ))}
      {EV.map((ev) => (
        <Arrow key={`a${ev.k}`} from={[sx(ev.e), TOP_Y + 4]} to={[sx(ev.p), BOT_Y - 24]} tone={LATE.has(ev.k) ? 'warning' : 'muted'} width="hair" draw show={plot && arrived(ev.k)} delay={LATE.has(ev.k) ? (ev.k === 'C' ? 0.3 : 1.4) : 0.2} />
      ))}
      {EV.map((ev) => (
        <Box key={`b${ev.k}`} x={sx(ev.p)} y={BOT_Y - 4} w={42} h={40} label={ev.k} mono labelSize="sm" tone={LATE.has(ev.k) ? 'warning' : 'ink'} fill={LATE.has(ev.k) ? 'soft' : 'surface'} show={plot && arrived(ev.k)} delay={LATE.has(ev.k) ? (ev.k === 'C' ? 1.1 : 2.2) : 0.9} />
      ))}
      <Label x={sx(115)} y={BOT_Y - 60} size="xs" tone="warning" show={plot && s >= 2} delay={1.1}>
        slow network
      </Label>
      <Label x={950} y={BOT_Y - 60} anchor="end" size="xs" tone="warning" show={plot && s >= 2} delay={2.2}>
        phone was offline
      </Label>

      <Label x={500} y={610} size="sm" tone="muted" wrap={880} show={s === 1} delay={1.4}>
        most events arrive a second or two after they happen
      </Label>
      <Label x={500} y={600} size="sm" mono tone="warning" show={s === 2} delay={2.6}>
        arrival order: A B D E C F
      </Label>
      <Label x={500} y={650} size="sm" mono tone="info" show={s === 2} delay={3}>
        event order:   A F B C D E
      </Label>

      {/* step 3: count per minute, both ways */}
      <Table
        x={150}
        y={570}
        columns={['minute', 'by processing time', 'by event time']}
        colW={[180, 290, 260]}
        rowH={40}
        rows={[
          ['10:00', '2  (A, B)', '4  (A, B, C, F)'],
          ['10:01', '3  (C, D, E)', '2  (D, E)'],
          ['10:03', '1  (F)', '0'],
        ]}
        highlightCols={{ 1: 'danger', 2: 'success' }}
        show={s === 3}
        delay={0.4}
      />

      {/* step 4+: the trade-off */}
      <Table
        x={60}
        y={180}
        columns={['', 'processing time', 'event time']}
        colW={[230, 330, 320]}
        rowH={64}
        rows={[
          ['answer', 'when it arrived', 'when it happened'],
          ['on replay', 'different counts', 'same counts'],
          ['result final', 'when the minute ends', 'after waiting'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info' }}
        show={s >= 4}
      />
      <Label x={500} y={490} size="sm" tone="muted" wrap={860} show={s >= 4} delay={0.6}>
        event time must decide how long to wait for late events: watermarks, coming up
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two clocks',
  steps: [
    { caption: 'Six clicks, placed on the **event time** axis: when each one happened, stamped on the event by the phone that produced it. Times are illustrative, starting at 10:00.', duration: 9000 },
    { caption: 'Below, the **processing time** axis: when the stream job sees each event, by its own clock. A, B, D and E arrive a second or two after they happen, so their lines drop almost straight down.', duration: 10500 },
    { caption: 'C is held up by a slow network and arrives about a minute late, in the next minute. F comes from a phone that was offline and arrives almost three minutes late. The lines cross: events arrive **late and out of order**.', duration: 12500 },
    {
      caption: 'Count clicks per minute. By processing time, 10:00 has 2. By event time it has 4, because C and F happened then. Only the event-time count says what really happened in each minute.',
      duration: 12000,
      checkpoint: {
        prompt: 'How many clicks does minute 10:00 have when counted by processing time, and by event time?',
        options: ['2 and 4', '4 and 4', '2 and 2'],
        answer: 0,
        explanation: 'A and B arrive during 10:00. C arrives at 10:01:55 and F at 10:03:10, but both happened during 10:00, so event time counts them there.',
      },
    },
    { caption: 'Processing time is simple and final as soon as the minute ends, but replaying the same events gives different counts. Event time is correct and repeatable, but the job must decide how long to wait for late events.', duration: 12000 },
    { caption: 'The interview answer: event time is when it happened, stamped at the source; processing time is when my job sees it. Events arrive late and out of order, so I group by event time and decide how long to wait.', duration: 11000 },
  ],
  Scene,
});

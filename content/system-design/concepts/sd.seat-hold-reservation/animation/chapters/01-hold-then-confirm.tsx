'use client';
import { Box, Cells, CodeBlock, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   seats ink · Ana info · Bo success · a held seat warning · a booked seat accent
 *   a failed attempt danger
 * Times are illustrative (a 10-minute hold starting at 10:00).
 */

const SEATS = ['11A', '11B', '12A', '12B', '12C'];
const HOLD_SQL = [
  "UPDATE seats SET status = 'held', held_by = 'ana',",
  "    hold_until = now() + interval '10 minutes'",
  "WHERE id = '12A' AND (status = 'available'",
  "  OR (status = 'held' AND hold_until < now()));",
].join('\n');
const BO_SQL = HOLD_SQL.replace("'ana'", "'bo'");
const CONFIRM_SQL = [
  "UPDATE seats SET status = 'booked'",
  "WHERE id = '12A' AND held_by = 'ana'",
  "  AND status = 'held' AND hold_until > now();",
].join('\n');

type St = { tone?: Tone; text: string; clock: string; hold: number };
const STATE: Record<number, St> = {
  0: { text: '12A: available', clock: '10:00', hold: 0 },
  1: { tone: 'warning', text: '12A: held by ana until 10:10', clock: '10:00', hold: 1 },
  2: { tone: 'warning', text: '12A: held by ana until 10:10', clock: '10:00', hold: 1 },
  3: { tone: 'accent', text: '12A: booked by ana', clock: '10:04', hold: 0.6 },
  4: { text: '12A: hold expired, free again', clock: '10:10', hold: 0 },
  5: { tone: 'warning', text: '12A: held by bo until 10:21', clock: '10:12', hold: 0.9 },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const st = STATE[Math.min(s, 5)]!;
  const code = c.pick<string>({ 0: '', 1: HOLD_SQL, 2: BO_SQL, 3: CONFIRM_SQL, 4: HOLD_SQL, 5: CONFIRM_SQL });
  const result = c.pick<[string, Tone]>({
    0: ['', 'ink'],
    1: ['1 row updated: Ana holds 12A', 'info'],
    2: ['0 rows: seat taken, pick another', 'danger'],
    3: ['1 row: booked', 'accent'],
    4: ['no job ran: the time check frees it', 'muted'],
    5: ['0 rows: hold expired, refund Ana', 'danger'],
  });

  return (
    <>
      <SceneTitle sub="reserve for a while, then confirm or let it lapse">Seat holds with expiry</SceneTitle>

      <Cells x={240} y={210} cell={86} gap={10} indices={false} values={SEATS} label="seats" highlight={st.tone ? { 2: st.tone } : {}} show={main} delay={s === 4 ? 3.2 : s === 3 ? 1.2 : 0} />
      <Label x={880} y={200} size="lg" mono tone="muted" show={main}>
        {st.clock}
      </Label>
      <Label x={480} y={300} size="sm" mono anchor="middle" tone={st.tone ?? 'ink'} show={main} delay={s === 4 ? 3.2 : s === 3 ? 1.2 : 0}>
        {st.text}
      </Label>
      <Meter x={720} y={290} w={220} value={st.hold} tone="warning" label="hold left" duration={s === 4 ? 3 : 0.6} show={main && s >= 1 && s !== 3} />

      <NetNode kind="user" x={80} y={430} size={80} label="Ana" tone="info" show={main} />
      <NetNode kind="user" x={80} y={620} size={80} label="Bo" tone="success" show={main} />
      <Box x={80} y={330} w={120} h={40} label="leaves" labelSize="xs" tone="danger" dashed show={s === 4} />

      <CodeBlock x={160} y={390} w={820} size="xs" lineH={40} lang="sql" lineNumbers={false} code={code} highlight={s === 3 || s === 5 ? [2, 3] : [3, 4]} show={main && s >= 1} />
      <Label x={570} y={600} size="sm" tone={result[1]} show={main && s >= 1} delay={s === 4 ? 3.4 : 1}>
        {result[0]}
      </Label>
      {(s === 1 || s === 3) && <Travel key={`a${s}`} path={[[125, 430], [300, 430], [300, 250]]} label={s === 1 ? 'hold' : 'paid'} size="xs" tone="info" absorb duration={1} />}
      {(s === 2 || s === 5) && <Travel key={`b${s}`} path={[[125, 620], [200, 620], [200, 250]]} label={s === 2 ? 'hold' : 'hold'} size="xs" tone={s === 2 ? 'danger' : 'success'} absorb duration={1} />}
      {s === 5 && <Travel key="late" path={[[125, 430], [300, 430], [300, 250]]} label="paid 10:12" size="xs" tone="danger" absorb delay={1} duration={1} />}

      <Table
        x={60}
        y={200}
        columns={['state', 'how it ends']}
        colW={[300, 580]}
        rowH={64}
        rows={[
          ['available', 'a hold update takes it'],
          ['held until T', 'confirmed by its holder before T'],
          ['held, T passed', 'counts as available again'],
          ['booked', 'final'],
        ]}
        highlightRows={{ 2: 'warning' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" mono tone="muted" show={s === 6} delay={0.6}>
        key-value store: SET seat:12A ana NX EX 600
      </Label>
      <Label x={500} y={390} size="md" wrap={840} show={s === 7} delay={0.2}>
        Take a hold with one atomic conditional update that stores an expiry; confirm only if the hold is still yours and unexpired; abandoned holds free themselves when time passes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hold, then confirm or expire',
  steps: [
    { caption: 'Ana and Bo both want seat 12A. Paying takes minutes. Leave the seat open and both may pay for it; lock it until payment and a buyer who closes the tab keeps it forever. We need a **hold**: a reservation that lasts a limited time.', duration: 12500 },
    { caption: 'Ana takes a hold with **one atomic conditional update**: set held, holder and an expiry 10 minutes ahead, but only where the seat is available or its old hold has expired. It matches one row: Ana holds 12A.', duration: 12500 },
    { caption: 'Bo clicks a moment later with the same statement. The database checks and changes the row together, so his condition no longer matches: 0 rows updated. Bo is asked to pick another seat. No double booking.', duration: 12000 },
    { caption: 'Happy path: Ana pays at 10:04. A second conditional update books the seat, but only where the hold is still Ana\'s and `hold_until` is still in the future. One row matches: booked.', duration: 11500 },
    {
      caption: 'Now replay it with Ana leaving the page instead. Nothing runs. At 10:10 the expiry passes, and the next hold attempt\'s condition, `hold_until < now()`, treats 12A as free. The **expiry itself releases the seat**.',
      duration: 13500,
      checkpoint: {
        prompt: 'Ana closes the tab without paying. What releases seat 12A?',
        options: ['A cleanup job must find and reset it', 'The expiry time: after 10:10 the hold condition treats it as free', 'Nothing, the seat stays held'],
        answer: 1,
        explanation: 'The hold update checks hold_until against the current time, so an expired hold is simply free. A sweep job can tidy rows for display, but correctness does not need it.',
      },
    },
    { caption: 'A trap: Ana\'s payment arrives at 10:12, after her hold expired and after Bo took a new hold. The confirm checks `held_by = \'ana\'` and the time, so it matches 0 rows. The app must not book it: refund Ana, or re-check the hold just before charging.', duration: 14000 },
    { caption: 'The seat\'s life: available, held until a time, then booked by its holder or free again once the time passes. A key-value store does the same with `SET ... NX EX 600`: set only if absent, delete after 600 seconds.', duration: 12500 },
    { caption: 'The interview answer: take a hold with one atomic conditional update that stores an expiry. Confirm only if the hold is still yours and unexpired. Abandoned holds free themselves when the time passes.', duration: 10500 },
  ],
  Scene,
});

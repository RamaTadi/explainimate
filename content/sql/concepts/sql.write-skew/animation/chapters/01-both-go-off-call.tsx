'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const LANE = { t1: 200, t2: 540, w: 300, h: 42, top: 300, gap: 52 };
const TBL = { x: 712, y: 300, rowH: 44 };
const NOTE_Y = 640;

interface Stmt {
  lane: 1 | 2;
  text: string;
  at: number;
  tone?: Tone;
}

const SKEW: Stmt[] = [
  { lane: 1, text: 'count on call → 2', at: 1 },
  { lane: 2, text: 'count on call → 2', at: 1 },
  { lane: 1, text: 'Asha off call', at: 2 },
  { lane: 2, text: 'Ben off call', at: 2 },
  { lane: 1, text: 'COMMIT;', at: 3, tone: 'success' },
  { lane: 2, text: 'COMMIT;', at: 3, tone: 'success' },
];
const SERIAL: Stmt[] = [
  { lane: 1, text: 'count on call → 2', at: 5 },
  { lane: 2, text: 'count on call → 2', at: 5 },
  { lane: 1, text: 'Asha off call', at: 5 },
  { lane: 2, text: 'Ben off call', at: 5 },
  { lane: 1, text: 'COMMIT;', at: 5, tone: 'success' },
  { lane: 2, text: 'COMMIT; → ✕', at: 5, tone: 'danger' },
];
const RETRY: Stmt = { lane: 2, text: 'retry: count → 1', at: 6, tone: 'success' };
const LOCKED: Stmt[] = [
  { lane: 1, text: '… FOR UPDATE → 2', at: 7 },
  { lane: 2, text: '… FOR UPDATE: waits', at: 7, tone: 'warning' },
  { lane: 1, text: 'Asha off call', at: 7 },
  { lane: 1, text: 'COMMIT;', at: 7 },
  { lane: 2, text: '→ 1 row: stays on', at: 7, tone: 'success' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const set = s >= 1 && s <= 4 ? SKEW : s >= 5 && s <= 6 ? SERIAL : s === 7 ? LOCKED : [];
  const level = s >= 1 && s <= 4 ? 'REPEATABLE READ' : s >= 5 && s <= 6 ? 'SERIALIZABLE' : s === 7 ? 'READ COMMITTED + FOR UPDATE' : '';
  const ashaOn = s < 2 || (s >= 2 && s < 3) ? true : false;
  const benOn = s < 3 || s >= 5;
  const onCall = (ashaOn ? 1 : 0) + (benOn ? 1 : 0);
  const tint: Record<number, Tone> = s === 3 || s === 4 ? { 0: 'danger', 1: 'danger' } : s >= 5 && s <= 7 ? { 1: 'success' } : {};

  return (
    <>
      <SceneTitle sub="each checks the rule, together they break it">Write skew</SceneTitle>

      <Label x={500} y={178} size="md" mono weight={650} tone="accent" show={level !== ''}>
        {level}
      </Label>
      <Label x={LANE.t1} y={240} size="sm" weight={650} show={set.length > 0}>
        T1: Asha leaves
      </Label>
      <Label x={LANE.t2} y={240} size="sm" weight={650} tone="info" show={set.length > 0}>
        T2: Ben leaves
      </Label>

      {[SKEW, SERIAL, LOCKED].map((group, gi) =>
        group.map((st, ri) => {
          const tone: Tone = st.tone ?? 'ink';
          const readRow = s === 4 && gi === 0 && ri < 2;
          return (
            <Box key={`${gi}-${ri}`} x={st.lane === 1 ? LANE.t1 : LANE.t2} y={LANE.top + ri * LANE.gap} w={LANE.w} h={LANE.h} label={st.text} labelSize="sm" mono tone={readRow ? 'warning' : tone} fill={readRow || tone !== 'ink' ? 'soft' : 'surface'} dashed={readRow} show={set === group && s >= st.at} />
          );
        }),
      )}
      <Box x={LANE.t2} y={LANE.top + 6 * LANE.gap} w={LANE.w} h={LANE.h} label={RETRY.text} labelSize="sm" mono tone="success" fill="soft" show={s === 6} glow />

      <Table x={TBL.x} y={TBL.y} columns={['id', 'name', 'on_call']} colW={[50, 90, 120]} rowH={TBL.rowH} rows={[[1, 'Asha', ashaOn ? 'true' : 'false'], [2, 'Ben', benOn ? 'true' : 'false']]} rowKeys={[1, 2]} label="doctors" highlightRows={tint} />
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 34} anchor="start" size="sm" tone="muted" wrap={270}>
        rule: ≥ 1 on call
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 80} anchor="start" size="md" mono weight={650} tone={onCall === 0 ? 'danger' : 'success'} show={s >= 3}>
        {`on call: ${onCall}`}
      </Label>

      <Label x={370} y={NOTE_Y} size="sm" tone="warning" wrap={680} show={s === 4}>
        each decision rested on a read the other made false
      </Label>
      <Label x={40} y={NOTE_Y + 46} anchor="start" size="xs" mono weight={650} tone="danger" show={s >= 5 && s <= 6}>
        ERROR:  could not serialize access due to
      </Label>
      <Label x={40} y={NOTE_Y + 74} anchor="start" size="xs" mono weight={650} tone="danger" show={s >= 5 && s <= 6}>
        read/write dependencies among transactions
      </Label>
      <Label x={370} y={NOTE_Y} size="sm" tone="success" wrap={680} show={s === 7}>
        the second check waits for the first commit, then sees the truth
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        Asha and Ben are both on call; both ask to leave at the same moment
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 8}>
        pattern to spot: check a condition, then write somewhere else
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Both doctors go off call',
  steps: [
    { caption: 'A hospital rule: **at least one doctor must be on call**. Asha and Ben are both on call, and at the same moment both ask to go off call. Each request runs as a transaction.', duration: 8500 },
    { caption: 'Both transactions use **repeatable read**. Each first checks the rule: `SELECT COUNT(*) FROM doctors WHERE on_call` returns **2**. "Someone else is covering, so I can leave."', duration: 8500 },
    { caption: 'T1 sets **Asha** off call; T2 sets **Ben** off call. They write **different rows**, so neither waits for the other.', duration: 7000 },
    {
      caption: 'Both commit, and both succeed. Now **nobody** is on call. Each transaction checked the rule and respected it, yet together they broke it. This is **write skew**.',
      checkpoint: {
        prompt: 'Both counted 2, then each set a different doctor off call and committed under REPEATABLE READ. How many doctors are on call?',
        options: ['1: the database stops the second one', '0', '2: neither change is applied'],
        answer: 1,
        explanation: 'Both commits succeed. The rows written are different, so repeatable read sees no conflict, and the rule ends up broken.',
      },
      duration: 10000,
    },
    { caption: 'Why repeatable read misses it: it stops two transactions writing the **same row**. Here the conflict is between one transaction\'s **read** (the count) and the other\'s **write**. Each decision rested on a read the other made false.', duration: 10500 },
    { caption: 'Under **serializable** the result must match some one-at-a-time order, and in any such order the second doctor would see 1. PostgreSQL tracks what each transaction read and **fails** T2 at its `COMMIT`.', duration: 10000 },
    { caption: 'The application **retries** T2. Now the count is **1**, so Ben stays on call. The rule holds. Serializable always needs a retry loop around the transaction.', duration: 8000 },
    { caption: 'The other fix: **lock what you read**. `SELECT id FROM doctors WHERE on_call FOR UPDATE` locks those rows until commit. T2\'s same query **waits** for T1 to commit, then sees one doctor on call and stays.', duration: 10500 },
    { caption: 'Interview line: write skew is two transactions reading the same data and writing different rows, breaking a rule each checked; repeatable read misses it, serializable prevents it. Spot the shape "check, then write elsewhere": last seat, spending limits.', duration: 10500 },
  ],
  Scene,
});

'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: Ana on 05-01 info · Cara on 05-02 warning · rows without a match faint · result success · duplicates danger
 */

const CODE = 'days = sessions[["user", "day"]].drop_duplicates()\nsame = orders.merge(days, on=["user", "day"])\nresult = same.groupby(["user", "day"], as_index=False).agg(\n    orders=("value", "count"), total=("value", "sum"))';
const SESSIONS: [string, string][] = [['Ana', '05-01'], ['Ana', '05-01'], ['Ben', '05-01'], ['Cara', '05-02']];
const KEYS = ['s0', 's1', 's2', 's3'];
const ORDERS: [string, string, number][] = [['Ana', '05-01', 30], ['Ana', '05-01', 20], ['Ben', '05-02', 45], ['Cara', '05-02', 60], ['Ana', '05-02', 15]];
const TY = 385;
const H = 46;
const SX = 40;
const OX = 285;
const RX = 605;
const rowY = (i: number) => TY + H * (i + 1.5);
const COLS: Tone[] = ['info', 'warning'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const deduped = s >= 2 && !trap;
  const left = deduped ? [0, 2, 3] : [0, 1, 2, 3];
  const matched = s >= 5;
  const sTint: Record<number, Tone> = {};
  const oTint: Record<number, Tone> = {};
  if (s === 1) { sTint[0] = 'info'; sTint[1] = 'danger'; }
  if (s === 3 || matched) { sTint[0] = 'info'; oTint[0] = 'info'; oTint[1] = 'info'; }
  if (s === 4) { sTint[1] = 'accent'; oTint[2] = 'accent'; }
  if (matched && !trap) { sTint[2] = 'warning'; oTint[3] = 'warning'; }
  if (trap) sTint[1] = 'danger';
  const lost = matched ? [2, 4] : [];
  const res: [string, string][] = [['Ana', '05-01'], ['Cara', '05-02']];
  const vals: [number, number][] = [[2, 50], [1, 60]];
  const note = c.pick<[string, Tone]>({
    0: ['', 'muted'],
    3: ['same user and same day: a match', 'info'],
    4: ['same user, other day: no match', 'danger'],
    5: ['two orders have no session that day', 'muted'],
    6: ['30 + 20 = 50', 'info'],
    7: ['Ana: 4 orders, total 100', 'danger'],
    8: ['', 'muted'],
  });

  return (
    <>
      <SceneTitle sub="two tables, matched on user and day">Session and order on the same day</SceneTitle>
      <CodeBlock x={40} y={125} w={920} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 3: [2], 6: [3, 4], 7: [1], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label={deduped ? 'days' : 'sessions'} columns={['user', 'day']} colW={[85, 105]} rowH={H} x={SX} y={TY} rows={left.map((i) => SESSIONS[i]!)} rowKeys={left.map((i) => KEYS[i]!)} highlightRows={sTint} />
      <Table label="orders" columns={['user', 'day', 'value']} colW={[85, 105, 80]} rowH={H} x={OX} y={TY} rows={ORDERS} highlightRows={oTint} dimRows={lost} />

      {(s === 3 || trap) && [0, 1].map((o) => <Arrow key={`${s}a${o}`} from={[OX - 2, rowY(o)]} to={[SX + 192, rowY(0)]} tone="info" delay={0.5 + o * 0.4} />)}
      {trap && [0, 1].map((o) => <Arrow key={`d${o}`} from={[OX - 2, rowY(o)]} to={[SX + 192, rowY(1)]} tone="danger" delay={1.3 + o * 0.4} />)}
      {matched && !trap && <Arrow from={[OX - 2, rowY(3)]} to={[SX + 192, rowY(2)]} tone="warning" delay={s === 5 ? 0.5 : 0} />}
      {matched && !trap && [0, 1].map((o) => <Arrow key={`m${o}`} from={[OX - 2, rowY(o)]} to={[SX + 192, rowY(0)]} tone="info" />)}

      <Table label="result" columns={['user', 'day', 'orders', 'total']} colW={[85, 105, 85, 80]} rowH={H} x={RX} y={TY} rows={res.map((r) => [r[0], r[1], '', ''])} highlightRows={s === 8 ? { 0: 'success', 1: 'success' } : { 0: COLS[0]!, 1: COLS[1]! }} show={s >= 6 && !trap} />
      {vals.map((v, i) => v.map((n, k) => (
        <Label key={`${i}${k}`} x={RX + (k ? 289 : 204)} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={s === 8 ? 'success' : COLS[i]!} show={s >= 6 && !trap} delay={s === 6 ? 1.8 : 0}>{String(n)}</Label>
      )))}
      {s === 6 && [[0, 0], [1, 0], [3, 1]].map(([o, r]) => (
        <Travel key={o} path={[[OX + 215, rowY(o!)], [RX + 300, rowY(r!)]]} label={String(ORDERS[o!]![2])} tone={COLS[r!]!} delay={0.5 + o! * 0.1} duration={1.1} absorb />
      ))}

      <Label key={`n${s}`} x={RX} y={c.during(6, 6) ? 590 : 440} anchor="start" size="sm" weight={650} tone={note[1]} wrap={350} show={note[0] !== ''} delay={trap ? 2.2 : s === 6 ? 1.9 : 0.8}>{note[0]}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Users with a session and an order on the same day',
  steps: [
    { caption: 'A **session** is one visit to the site. Which users had a session and placed an order on the **same day**, and how much did they order?' },
    { caption: 'Look at the sessions first. Ana visited twice on 05-01, so the same user and day are listed **twice**.', duration: 6500 },
    { caption: '`drop_duplicates` keeps one row per user and day. We only ask **whether** there was a session, not how many.', duration: 7000 },
    { caption: '`merge` on two columns: a row matches only if user **and** day are equal. Both of Ana’s orders from 05-01 match.', duration: 7500 },
    {
      caption: 'Ben had a session on 05-01 but ordered on 05-02. The day differs, so this is **not** a match.',
      duration: 7000,
      checkpoint: {
        prompt: 'Ben has a session on 05-01 and an order on 05-02. Does the merge keep that order?',
        options: ['Yes, the user is the same', 'No, the day is different', 'Yes, but without a value'],
        answer: 1,
        explanation: 'on=["user", "day"] asks for both columns to be equal.',
      },
    },
    { caption: 'Cara’s order matches. Ben’s order and Ana’s order from 05-02 have no session on that day, so they drop out.', duration: 7000 },
    { caption: 'Group the remaining orders by user and day. Count them and add up the values: Ana has 2 orders worth **50**, Cara 1 worth **60**.', duration: 8500 },
    { caption: 'What if we skip `drop_duplicates`? Each of Ana’s orders matches **both** sessions and is counted twice: 4 orders worth 100. Wrong.', duration: 9000 },
    { caption: 'In the interview: one row per user and day, merge on **both** columns, then group. Say why you remove the duplicates first.' },
  ],
  Scene,
});

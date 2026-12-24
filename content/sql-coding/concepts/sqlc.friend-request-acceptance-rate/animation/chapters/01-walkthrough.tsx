'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = requests, success = accepted, danger = repeated rows and the wrong rate, accent = the answer.
const QUERY = `WITH asked AS (SELECT DISTINCT sender, receiver FROM requests),
  yes AS (SELECT DISTINCT sender, receiver FROM accepted)
SELECT ROUND(1.0 * COUNT(yes.sender)
  / NULLIF(COUNT(*), 0), 2) AS accept_rate
FROM asked
LEFT JOIN yes
  ON yes.sender = asked.sender
  AND yes.receiver = asked.receiver;`;

const REQUESTS = [[1, 2], [1, 3], [1, 3], [2, 3], [3, 4], [4, 1]] as const;
const ACCEPTED = [[1, 2], [1, 3], [3, 4], [3, 4]] as const;
/** asked rows, each with the source row in requests and the matching row in accepted. */
const ASKED = [
  { pair: [1, 2], from: 0, yes: 0 },
  { pair: [1, 3], from: 1, yes: 1 },
  { pair: [2, 3], from: 3, yes: null },
  { pair: [3, 4], from: 4, yes: 2 },
  { pair: [4, 1], from: 5, yes: null },
] as const;

const TY = 390;
const RH = 44;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RX = 30;
const AX = 285;
const JX = 580;
const W = [95, 118];
const YES_X = JX + 213 + 14;
const TO_ASKED: Point[][] = ASKED.map((a, i) => [[RX + 150, rowY(a.from)], [JX + 100, rowY(i)]]);
const TO_YES: Point[][] = ASKED.map((a, i) => [[AX + 150, rowY(a.yes ?? 0)], [YES_X + 20, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const joined = c.at(4);
  const reqTint: Record<number, Tone> = s === 1 ? { 1: 'danger', 2: 'danger' } : {};
  const accTint: Record<number, Tone> = s === 1 ? { 2: 'danger', 3: 'danger' } : s === 3 ? { 0: 'success', 1: 'success', 2: 'success' } : {};
  const joinTint: Record<number, Tone> = {};
  if (joined) ASKED.forEach((a, i) => a.yes !== null && (joinTint[i] = 'success'));

  return (
    <>
      <SceneTitle>Share of accepted requests</SceneTitle>
      <CodeBlock x={25} y={86} w={965} lineH={29} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [1], 3: [2], 4: [6, 7, 8], 5: [3, 4], 6: [3, 4] })} />

      <Table label="requests" columns={['sender', 'receiver']} rows={REQUESTS} x={RX} y={TY} rowH={RH} colW={W} highlightRows={reqTint} dimRows={s === 2 ? [2] : c.at(3) ? [0, 1, 2, 3, 4, 5] : []} />
      <Table label="accepted" columns={['sender', 'receiver']} rows={ACCEPTED} x={AX} y={TY} rowH={RH} colW={W} highlightRows={accTint} dimRows={s === 3 || s === 4 ? [3] : c.at(5) ? [0, 1, 2, 3] : []} />

      <Label x={540} y={520} anchor="start" weight={650} tone="accent" wrap={420} show={s === 0}>
        Goal: accepted requests divided by all requests
      </Label>
      <Label x={540} y={rowY(1)} anchor="start" size="sm" weight={650} tone="danger" wrap={420} show={s === 1} delay={0.5}>
        Pair 1, 3 was requested twice. Pair 3, 4 was accepted twice.
      </Label>
      <Label x={540} y={rowY(3)} anchor="start" mono weight={700} tone="danger" show={s === 1} delay={1.4}>
        4 / 6 = 0.67 ?
      </Label>

      <Table
        label={joined ? 'asked LEFT JOIN yes' : 'asked'}
        columns={joined ? ['sender', 'receiver', 'yes.sender'] : ['sender', 'receiver']}
        rows={ASKED.map(() => (joined ? ['', '', ''] : ['', '']))}
        x={JX}
        y={TY}
        rowH={RH}
        colW={[...W, 145]}
        highlightRows={s === 4 ? {} : joinTint}
        show={c.at(2)}
      />
      {ASKED.map((a, i) => (
        <g key={i}>
          <Label x={JX + 14} y={rowY(i)} anchor="start" size="sm" mono show={c.at(2)} delay={s === 2 ? 1.5 : 0}>
            {String(a.pair[0])}
          </Label>
          <Label x={JX + 109} y={rowY(i)} anchor="start" size="sm" mono show={c.at(2)} delay={s === 2 ? 1.5 : 0}>
            {String(a.pair[1])}
          </Label>
          <Label x={YES_X} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={a.yes === null ? 'faint' : 'success'} show={joined} delay={s === 4 ? 1.5 : 0}>
            {a.yes === null ? 'NULL' : String(a.pair[0])}
          </Label>
        </g>
      ))}
      {s === 2 && ASKED.map((a, i) => <Travel key={i} path={TO_ASKED[i]!} label={`${a.pair[0]}, ${a.pair[1]}`} tone="info" delay={0.3} duration={1.1} absorb />)}
      {s === 4 && ASKED.map((a, i) => a.yes !== null && <Travel key={i} path={TO_YES[i]!} label={`${a.pair[0]}, ${a.pair[1]}`} tone="success" delay={0.3} duration={1.1} absorb />)}

      <Label x={AX} y={rowY(5)} anchor="start" size="sm" weight={650} tone="success" wrap={270} show={s === 3} delay={0.4}>
        3 different accepted pairs
      </Label>
      <Label x={JX} y={692} anchor="start" size="sm" weight={650} tone="info" show={s === 2} delay={1.7}>
        5 different requests
      </Label>
      <Label x={JX} y={692} anchor="start" size="sm" weight={650} tone="muted" show={s === 4} delay={1.7}>
        NULL = never accepted
      </Label>
      <Label x={JX - 20} y={680} anchor="start" size="sm" mono weight={650} tone="info" show={s === 5} delay={0.4}>
        COUNT(*) = 5
      </Label>
      <Label x={JX - 20} y={715} anchor="start" size="sm" mono weight={650} tone="success" show={s === 5} delay={1.2}>
        COUNT(yes.sender) = 3
      </Label>
      <Label x={JX} y={692} anchor="start" mono weight={750} tone="accent" show={s === 6} delay={0.4}>
        1.0 * 3 / 5 = 0.60
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Share of friend requests that were accepted',
  steps: [
    { caption: 'One table lists the friend requests, the other lists the accepted ones. We want one number: the share that was accepted.' },
    { caption: 'Look for repeats first. One request was sent twice, and one acceptance was saved twice. Dividing the raw row counts gives 0.67, which is wrong.', duration: 9500 },
    { caption: '`SELECT DISTINCT` keeps each pair **once**. Six request rows become five different requests.' },
    { caption: 'Do the same for the accepted table. Four rows become three different pairs.' },
    { caption: 'The `LEFT JOIN` keeps every request. If the same pair is in the accepted list, it gets a partner. If not, it gets NULL, which means no value.', duration: 9500 },
    {
      caption: 'Now count twice. `COUNT(*)` counts every row: 5. `COUNT(yes.sender)` **skips the NULLs**: 3.',
      duration: 8500,
      checkpoint: {
        prompt: 'The joined table has 5 rows, and 2 of them have NULL in yes.sender. What does `COUNT(yes.sender)` return?',
        options: ['5', '3', '2'],
        answer: 1,
        explanation: 'COUNT of a column skips NULLs, so only the 3 accepted requests are counted.',
      },
    },
    { caption: 'Divide: 0.60. Without `1.0`, whole-number division would give 0. Say it as: *remove repeats, left join, matched rows divided by all rows*.', duration: 9500 },
  ],
  Scene,
});

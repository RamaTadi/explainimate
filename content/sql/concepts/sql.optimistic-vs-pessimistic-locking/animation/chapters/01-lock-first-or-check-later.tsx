'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const LANE = { t1: 170, t2: 490, w: 300, h: 42, top: 290, gap: 52 };
const TBL = { x: 660, y: 290, rowH: 44 };
const CODE = { x: 40, y: 540, w: 700, lineH: 34 };

interface Stmt {
  lane: 1 | 2;
  text: string;
  at: number;
  tone?: Tone;
}

const PESS: Stmt[] = [
  { lane: 1, text: 'FOR UPDATE → 500', at: 1, tone: 'accent' },
  { lane: 2, text: 'FOR UPDATE: waits', at: 1, tone: 'warning' },
  { lane: 1, text: 'SET 400; COMMIT;', at: 1 },
  { lane: 2, text: '→ reads 400', at: 1, tone: 'success' },
];
const OPT: Stmt[] = [
  { lane: 1, text: 'read: 500, v1', at: 3 },
  { lane: 2, text: 'read: 500, v1', at: 3 },
  { lane: 1, text: 'write if v1 → 1 row', at: 4, tone: 'success' },
  { lane: 2, text: 'write if v1 → 0 rows', at: 5, tone: 'danger' },
  { lane: 2, text: 'reread, retry → 1 row', at: 6, tone: 'success' },
];

const SQL_T1 = 'UPDATE accounts\nSET balance = 400, version = version + 1\nWHERE id = 1 AND version = 1;  -- UPDATE 1';
const SQL_T2 = 'UPDATE accounts\nSET balance = 450, version = version + 1\nWHERE id = 1 AND version = 1;  -- UPDATE 0';
const SQL_RETRY = 'UPDATE accounts\nSET balance = 350, version = version + 1\nWHERE id = 1 AND version = 2;  -- UPDATE 1';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pess = s >= 1 && s <= 2;
  const opt = s >= 3 && s <= 6;
  const compare = s >= 7;
  const set = pess ? PESS : opt ? OPT : [];

  const bal = c.pick<number>({ 0: 500, 1: 400, 3: 500, 4: 400, 6: 350 });
  const ver = c.pick<number>({ 0: 1, 4: 2, 6: 3 });
  const tint: Record<number, Tone> = s === 4 || s === 6 ? { 0: 'success' } : s === 5 ? { 0: 'warning' } : {};
  const code = c.pick<string>({ 0: SQL_T1, 5: SQL_T2, 6: SQL_RETRY });

  return (
    <>
      <SceneTitle sub="two ways to stop a lost update">Optimistic vs pessimistic</SceneTitle>

      <Label x={330} y={178} size="md" weight={650} tone="accent" show={pess}>
        pessimistic: lock first
      </Label>
      <Label x={500} y={178} size="md" weight={650} tone="accent" show={opt}>
        optimistic: check the version when writing
      </Label>
      <Label x={LANE.t1} y={240} size="sm" weight={650} show={pess || opt}>
        T1
      </Label>
      <Label x={LANE.t2} y={240} size="sm" weight={650} tone="info" show={pess || opt}>
        T2
      </Label>

      {[PESS, OPT].map((group, gi) =>
        group.map((st, ri) => {
          const tone: Tone = st.tone ?? 'ink';
          return <Box key={`${gi}-${ri}`} x={st.lane === 1 ? LANE.t1 : LANE.t2} y={LANE.top + ri * LANE.gap} w={LANE.w} h={LANE.h} label={st.text} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} show={set === group && s >= st.at} glow={gi === 1 && st.at === s && s === 5} />;
        }),
      )}

      <Table x={TBL.x} y={TBL.y} columns={['id', 'owner', 'balance', 'version']} colW={[40, 80, 100, 100]} rowH={TBL.rowH} rows={[[1, 'Asha', bal, s >= 3 ? ver : '']]} rowKeys={[1]} label="accounts" highlightRows={tint} highlightCols={s >= 3 && s <= 6 ? { 3: 'accent' } : {}} show={!compare} />

      <Label x={330} y={560} size="sm" tone="warning" wrap={600} show={s === 2}>
        the lock is held until COMMIT: everyone else queues behind it
      </Label>
      <Label x={330} y={650} size="sm" tone="muted" wrap={600} show={s === 2}>
        a user editing a form for five minutes cannot hold a lock that long
      </Label>

      <CodeBlock x={CODE.x} y={CODE.y} w={CODE.w} lineH={CODE.lineH} lang="sql" code={code} highlight={s === 5 ? [3] : s >= 4 ? [3] : []} highlightTone={s === 5 ? 'danger' : 'success'} show={s >= 4 && s <= 6} />
      <Label x={870} y={600} size="sm" tone="danger" wrap={220} show={s === 5}>
        version is 2 now: no row matches
      </Label>

      {/* comparison */}
      <Box x={260} y={370} w={440} h={280} fill="surface" tone="ink" show={compare} />
      <Box x={740} y={370} w={440} h={280} fill="surface" tone="ink" show={compare} />
      <Label x={260} y={270} size="md" weight={650} show={compare}>
        pessimistic
      </Label>
      <Label x={740} y={270} size="md" weight={650} show={compare}>
        optimistic
      </Label>
      <Label x={260} y={390} size="sm" tone="muted" show={compare}>
        {'locks the row, others wait\nconflicts are frequent\ntransaction is short\n(hot counters, stock, money)'}
      </Label>
      <Label x={740} y={390} size="sm" tone="muted" show={compare}>
        {'no lock; version check\nconflicts are rare\nread and write far apart\n(web forms, edit screens)'}
      </Label>
      <Label x={500} y={580} size="sm" tone="accent" wrap={880} show={s === 8}>
        always check the affected row count: UPDATE 0 means retry
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        two sessions both read 500 and want to change it
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Lock first, or check at write time',
  steps: [
    { caption: 'Two sessions read Asha\'s balance (500), compute a new value and write it. Unprotected, one write silently overwrites the other: a **lost update**. Two strategies stop it, named after their attitude.', duration: 8500 },
    { caption: '**Pessimistic**: assume a conflict and **lock first**. T1 reads with `SELECT ... FOR UPDATE`; T2\'s same read waits. T1 writes 400 and commits; only then does T2 continue, reading the current 400.', duration: 10000 },
    { caption: 'Safe and simple, but the lock is held until `COMMIT`, so everyone queues behind it. And it cannot span human time: a user staring at an edit form for five minutes cannot hold a database lock.', duration: 9500 },
    { caption: '**Optimistic**: assume **no** conflict and take no lock. The table gets a `version` column. Both sessions read the row freely: balance 500, version 1.', duration: 8000 },
    { caption: 'T1 writes **only if the version is still 1**: `WHERE id = 1 AND version = 1`, and bumps the version to 2. One row matches, so the database reports `UPDATE 1`. Balance 400.', duration: 9000 },
    {
      caption: 'T2 tries the same conditional write with the version it read, 1. But the version is now 2, so **no row matches**: `UPDATE 0`. Zero rows changed means "someone else got there first".',
      checkpoint: {
        prompt: 'T2 runs UPDATE ... WHERE id = 1 AND version = 1, but T1 already moved the version to 2. What happens?',
        options: ['It waits for T1\'s lock', 'It overwrites T1\'s change', 'It changes 0 rows'],
        answer: 2,
        explanation: 'No lock is involved. The WHERE simply no longer matches, so the UPDATE affects 0 rows and T1\'s change is safe.',
      },
      duration: 10000,
    },
    { caption: 'T2 handles it: re-read (400, version 2), recompute 350, and retry with `version = 2`. `UPDATE 1`. Both withdrawals counted, and no lock was ever held.', duration: 9000 },
    { caption: 'Choosing. **Pessimistic** when conflicts are frequent and transactions short: hot counters, stock in a sale, money. **Optimistic** when conflicts are rare or the read and the write are far apart in time: web forms and edit screens.', duration: 10500 },
    { caption: 'Interview line: pessimistic locks before changing so others wait; optimistic checks a version at write time and retries on zero rows. Judgment: the classic optimistic bug is ignoring the result; **check the affected row count**, and test it with two sessions.', duration: 10500 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   readers and the name they query ("sales") accent · old data info · new data success
 *   the writer and rows in flight warning · half-written or broken state danger
 */

const READER: [number, number] = [150, 330];
const NAME: [number, number] = [440, 330];
const V1: [number, number] = [760, 230];
const V2: [number, number] = [760, 450];
const slotX = (cx: number, i: number) => cx - 125 + i * 50;

type Slot = 'old' | 'new' | 'empty';
/** Contents of the live table, by step (steps 1-2 overwrite in place). */
const LIVE: Record<number, Slot[]> = {
  0: ['old', 'old', 'old', 'old', 'old', 'old'],
  1: ['new', 'new', 'new', 'empty', 'empty', 'empty'],
  2: ['new', 'new', 'new', 'empty', 'empty', 'empty'],
  3: ['old', 'old', 'old', 'old', 'old', 'old'],
};
const SEES: Record<number, string> = {
  0: 'sees 6 old rows',
  1: 'sees 3 of 6 rows',
  2: 'sees a broken table',
  3: 'sees 6 old rows',
  5: 'sees 6 new rows',
};
const SEES_TONE: Record<number, Tone> = { 1: 'danger', 2: 'danger', 5: 'success' };
const FILES = ['part-1', 'part-2', 'part-3', 'part-4'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const live = c.pick(LIVE);
  const staged = s >= 3 && s <= 6;
  const swapped = s >= 5 && s <= 6;
  const sees = c.pick(SEES);
  const slotTone = (k: Slot): Tone => (k === 'old' ? 'info' : k === 'new' ? 'success' : 'danger');

  return (
    <>
      <SceneTitle sub="readers see old or new, never half">Atomic writes: stage, check, swap</SceneTitle>

      {/* readers and the name they query */}
      <Box x={READER[0]} y={READER[1]} w={250} h={80} label="dashboard" sub="SELECT * FROM sales" labelSize="sm" tone="accent" fill="surface" show={main} />
      <Label key={`sees${s}`} x={READER[0]} y={READER[1] + 72} size="sm" tone={SEES_TONE[s] ?? 'accent'} show={main} delay={s === 5 ? 1.4 : 0.6}>
        {sees}
      </Label>
      <Box x={NAME[0]} y={NAME[1]} w={150} h={64} label="sales" mono labelSize="sm" tone="accent" fill="soft" glow={s === 5} show={main} delay={s === 5 ? 1 : 0} />
      <Label x={NAME[0]} y={NAME[1] + 56} size="xs" tone="faint" show={main}>
        the name readers query
      </Label>
      <Arrow from={READER} to={NAME} trim={[126, 76]} tone="accent" show={main} />
      <Arrow key={`ptr${swapped}`} from={NAME} to={swapped ? V2 : V1} trim={[76, 152]} tone="accent" width="bold" show={main} delay={s === 5 ? 1 : 0} />

      {/* the live table (v1) */}
      <Box
        x={V1[0]}
        y={V1[1]}
        w={300}
        h={110}
        tag={swapped ? 'v1: kept for rollback' : 'v1: the live table'}
        tone={s === 1 || s === 2 ? 'danger' : 'info'}
        fill="none"
        dashed={s === 6}
        glow={s === 2}
        glowTone="danger"
        show={main}
        delay={s === 2 ? 0.8 : 0}
      />
      {live.map((k, i) => (
        <Box key={`v1-${i}-${k}`} x={slotX(V1[0], i)} y={V1[1]} w={40} h={40} radius={6} tone={slotTone(k)} fill={k === 'empty' ? 'none' : 'soft'} dashed={k === 'empty'} show={main} delay={s === 1 ? 0.4 + i * 0.3 : 0} />
      ))}
      <Label x={V1[0]} y={V1[1] + 100} size="sm" tone="danger" wrap={380} show={s === 1 || s === 2} delay={s === 2 ? 0.8 : 1.6}>
        {s === 2 ? 'writer crashed: old rows gone, new ones incomplete' : 'old rows deleted, new ones still arriving'}
      </Label>
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`w${i}`} path={[[V1[0], 640], [slotX(V1[0], i), V1[1] + 20]]} tone="warning" w={30} h={22} absorb delay={0.6 + i * 0.4} />)}
      <Box x={V1[0]} y={650} w={200} h={60} label="writer job" labelSize="sm" tone={s === 2 ? 'danger' : 'warning'} fill="surface" show={s >= 1 && s <= 4} />

      {/* staging (v2) */}
      <Box x={V2[0]} y={V2[1]} w={300} h={110} tag={swapped ? 'v2: now live' : 'v2: staging, nobody reads it'} tone="success" fill="none" dashed={!swapped} glow={s === 5} glowTone="success" show={staged} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box key={`v2-${i}`} x={slotX(V2[0], i)} y={V2[1]} w={40} h={40} radius={6} tone="success" fill="soft" show={staged} delay={s === 3 ? 0.9 + i * 0.3 : 0} />
      ))}
      {s === 3 && [0, 1, 2, 3, 4, 5].map((i) => <Travel key={`st${i}`} path={[[V1[0], 620], [slotX(V2[0], i), V2[1] + 20]]} tone="warning" w={30} h={22} absorb delay={0.3 + i * 0.3} duration={0.8} />)}
      <Label x={V2[0]} y={V2[1] + 82} size="sm" tone="success" show={s === 4} delay={0.3}>
        checks: 6 rows · no nulls · totals match
      </Label>
      <Label x={V2[0]} y={V2[1] + 82} size="sm" tone="muted" show={s === 6} delay={0.6}>
        swap back if needed; drop v1 later
      </Label>

      {/* the object storage trap */}
      <Box x={260} y={420} w={340} h={300} tone="success" fill="none" dashed tag="_tmp/sales_v2/" show={s === 7} />
      <Box x={740} y={420} w={340} h={300} tone="danger" fill="none" tag="sales/" show={s === 7} />
      {FILES.map((f, i) => (
        <Box key={`src-${f}`} x={260} y={315 + i * 70} w={200} h={52} label={f} mono labelSize="sm" tone="success" fill="soft" show={s === 7} dashed={i < 2} />
      ))}
      {FILES.slice(0, 2).map((f, i) => (
        <Box key={`dst-${f}`} x={740} y={315 + i * 70} w={200} h={52} label={f} mono labelSize="sm" tone="success" fill="soft" show={s === 7} delay={1.2 + i * 1} />
      ))}
      {s === 7 && FILES.slice(0, 2).map((f, i) => <Travel key={`cp-${f}`} path={[[360, 315 + i * 70], [640, 315 + i * 70]]} label="copy" tone="warning" absorb delay={0.3 + i * 1} duration={0.9} />)}
      <Label x={740} y={520} size="sm" tone="danger" wrap={320} show={s === 7} delay={2.4}>
        a reader now sees 2 of 4 files
      </Label>
      <Label x={500} y={630} size="sm" tone="success" wrap={900} show={s === 7} delay={3}>
        swap a pointer instead: a catalog entry, a view or a table format commit
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={170}
        columns={['step', 'what it guarantees']}
        colW={[250, 630]}
        rowH={64}
        rows={[
          ['write to staging', 'readers keep the old data'],
          ['validate', 'bad data is never seen'],
          ['swap in one step', 'old or new, never a mix'],
          ['keep the old one', 'quick rollback'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 8}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 8} delay={0.3}>
        On object storage, swap a pointer, never a folder.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Stage, check, swap',
  steps: [
    { caption: 'A dashboard queries the table `sales`. Today `sales` is version v1, with 6 old rows. Tonight a job must rebuild it.', duration: 7500 },
    { caption: 'The naive way: **overwrite in place**. The writer deletes the old rows, then writes new ones over several minutes. A dashboard that queries now sees only 3 of 6 rows.', duration: 10000 },
    { caption: 'Worse, the writer crashes halfway. The old rows are gone and the new ones are incomplete. The table stays broken until someone notices and repairs it.', duration: 9000 },
    { caption: 'Rewind and do it safely. Step 1: the writer builds the full new version, v2, in a **staging** table that no reader queries. The dashboard still reads v1 and sees all 6 old rows.', duration: 10500 },
    { caption: 'Step 2: **validate** the staging copy: row count, nulls, totals. If a check fails, stop here. Nobody ever saw the bad data, and v1 is untouched.', duration: 9000 },
    {
      caption: 'Step 3: **swap** in one atomic step. The name `sales` now points at v2: for example two renames inside one transaction, or recreating a view. The next query sees 6 new rows.',
      duration: 11000,
      checkpoint: {
        prompt: 'The name `sales` is switched from v1 to v2 in one atomic step. What can a dashboard query see?',
        options: ['Sometimes a mix of v1 and v2 rows', 'Either all of v1 or all of v2, never a mix', 'Nothing for a few minutes while it switches'],
        answer: 1,
        explanation: 'An atomic switch has no in-between state: a query that runs before it reads v1, one that runs after it reads v2.',
      },
      notes: 'In Postgres, existing views that reference the renamed table follow the table object, not its name, so they would keep pointing at the old table after the rename. Recreate such views, or make the view itself the thing you swap.',
    },
    { caption: 'Step 4: keep v1 for a while. If a problem shows up, swap the name back in one step. Drop v1 once you are confident.', duration: 8000 },
    { caption: 'The trap on **object storage**: there are no real folders, only file names sharing a prefix. "Renaming a folder" copies and deletes each file one by one, so a reader can see a mix. Swap a **pointer** instead.', duration: 11500 },
    { caption: 'The interview answer: write the full output where readers don\'t look, validate it, then switch readers over with one atomic step and keep the old version for rollback. On object storage, swap a pointer, never a folder.', duration: 10500 },
  ],
  Scene,
});

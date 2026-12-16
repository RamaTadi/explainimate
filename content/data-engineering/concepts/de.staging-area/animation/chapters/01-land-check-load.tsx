'use client';
import { Arrow, Box, Dim, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   partner (source) ink · staging area info · checks accent · target table success
 *   files in flight warning · bad file and broken data danger · archive muted
 */

const PARTNER: Point = [90, 300];
const TARGET: Point = [880, 300];
const STAGED: Point = [350, 290];
const CHECK: Point = [640, 300];
const ARCHIVED: Point = [760, 625];
const QUAR: Point = [350, 625];

const CHECKS = ['not empty', 'columns match', 'amounts numeric'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const staged = s >= 1 && s <= 5;
  /** tone of each check line, by step */
  const checkTone = (i: number): Tone => (s === 2 || s === 3 ? 'success' : s === 4 ? (i === 0 ? 'success' : 'danger') : 'muted');

  return (
    <>
      <SceneTitle sub="land first, check, then load or quarantine">Staging area</SceneTitle>

      <NetNode kind="server" x={PARTNER[0]} y={PARTNER[1]} size={70} label="partner" show={s <= 5} />
      <NetNode kind="db" x={TARGET[0]} y={TARGET[1]} size={80} label="orders table" tone={s === 0 ? 'danger' : 'success'} glow={s === 0 || s === 3 || s === 5} show={s <= 5} />

      {/* step 0: straight into production */}
      <Arrow from={PARTNER} to={TARGET} trim={[45, 50]} tone="faint" show={s === 0} />
      {s === 0 && <Travel key="direct" path={[[PARTNER[0] + 40, PARTNER[1]], [TARGET[0] - 45, TARGET[1]]]} label="orders_12-16.csv" tone="warning" absorb duration={1.8} />}
      <Table x={620} y={430} label="orders (now)" columns={['id', 'amount', 'country']} colW={[70, 120, 130]} rowH={46} rows={[['1', null, 'IN'], ['3', null, 'IN']]} highlightRows={{ 0: 'danger', 1: 'danger' }} show={s === 0} delay={1.8} />
      <Label x={300} y={520} size="sm" tone="danger" wrap={440} show={s === 0} delay={2.2}>
        file had no amount column: half-loaded, every revenue report is wrong
      </Label>

      {/* staging, quarantine, archive */}
      <Dim when={s === 5}>
        <Swimlane x={190} y={150} w={320} h={300} title="staging area" sub="files land here first" tone="info" active={s === 1} show={staged} />
        <Swimlane x={190} y={510} w={320} h={200} title="quarantine" sub="failed checks" tone="danger" active={s === 4} focusDelay={2.6} show={staged} />
      </Dim>
      <Swimlane x={560} y={510} w={400} h={200} title="archive" sub="loaded files, kept" tone="muted" active={s === 5} show={staged} />
      <Arrow from={PARTNER} to={[190, PARTNER[1]]} trim={[40, 4]} tone="faint" show={staged} />
      <Arrow from={[510, CHECK[1]]} to={CHECK} trim={[4, 117]} tone="faint" show={staged} />
      <Arrow from={CHECK} to={TARGET} trim={[117, 50]} tone="faint" show={staged} />

      {/* the checks */}
      <Box x={CHECK[0]} y={CHECK[1]} w={230} h={200} tone={s >= 2 && s <= 4 ? 'accent' : 'muted'} fill="surface" show={staged}>
        <Label y={-70} size="sm" weight={650} tone="accent">checks</Label>
        {CHECKS.map((t, i) => (
          <Label key={t} y={-20 + i * 46} size="sm" tone={checkTone(i)} wrap={220} delay={s === 2 || s === 4 ? 0.4 + i * 0.45 : 0}>
            {t}
          </Label>
        ))}
      </Box>

      {/* day 1: a good file */}
      {s === 1 && <Travel key="land1" path={[[PARTNER[0] + 40, PARTNER[1]], [STAGED[0], STAGED[1]]]} label="file" tone="warning" absorb />}
      <Box
        key="f1"
        x={s >= 3 ? ARCHIVED[0] : STAGED[0]}
        y={s >= 3 ? ARCHIVED[1] : STAGED[1]}
        w={260}
        h={50}
        label="orders_12-15.csv"
        labelSize="sm"
        mono
        tone={s >= 3 ? 'muted' : 'warning'}
        fill="soft"
        show={staged}
        delay={s === 1 ? 1.1 : s === 3 ? 1.4 : 0}
      />
      {s === 3 && <Travel key="load1" path={[[CHECK[0] + 115, CHECK[1]], [TARGET[0] - 45, TARGET[1]]]} label="rows" tone="success" absorb />}

      {/* day 2: a broken file */}
      {s === 4 && <Travel key="land2" path={[[PARTNER[0] + 40, PARTNER[1]], [STAGED[0], STAGED[1] + 70]]} label="file" tone="warning" absorb />}
      {s === 4 && <Travel key="q2" path={[[STAGED[0], STAGED[1] + 70], [QUAR[0], QUAR[1]]]} label="file" tone="danger" absorb delay={2.2} duration={0.8} />}
      <Dim when={s === 5}>
        <Box key="f2" x={QUAR[0]} y={QUAR[1]} w={260} h={50} label="orders_12-16.csv" labelSize="sm" mono tone="danger" fill="soft" show={s >= 4 && s <= 5} delay={s === 4 ? 3 : 0} />
      </Dim>
      <Label x={TARGET[0]} y={TARGET[1] + 100} size="sm" tone="success" wrap={200} show={s === 4} delay={3.2}>
        untouched
      </Label>

      {/* re-run without the partner */}
      {s === 5 && <Travel key="rerun" path={[[ARCHIVED[0], ARCHIVED[1] - 30], [ARCHIVED[0], 420], [TARGET[0], 420], [TARGET[0], TARGET[1] + 45]]} label="re-load" tone="success" glow absorb delay={0.4} />}
      <Label x={PARTNER[0] + 10} y={PARTNER[1] + 110} size="sm" tone="muted" wrap={160} show={s === 5} delay={0.8}>
        not asked again
      </Label>

      {/* summary */}
      <Table
        x={80}
        y={190}
        columns={['move', 'what happens']}
        colW={[180, 660]}
        rowH={64}
        rows={[
          ['land', 'copy the file unchanged into staging'],
          ['check', 'columns, row count, value types'],
          ['load', 'passes: load, then archive the file'],
          ['quarantine', 'fails: set aside, alert, target untouched'],
        ]}
        highlightRows={{ 3: 'danger' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Land, check, then load',
  steps: [
    { caption: 'A partner sends a daily orders file and the pipeline loads it **straight** into the production table. Tonight the file has no `amount` column. Rows load with empty amounts, and every revenue report is now wrong.', duration: 11000 },
    { caption: 'With a **staging area** (or landing zone), the file first lands in a holding folder, unchanged. Nothing in the orders table has changed yet.', duration: 8500 },
    { caption: 'Simple **checks** run on the staged file: is it non-empty, are the expected columns there, are the amounts numbers? All three pass.', duration: 9000 },
    {
      caption: 'Only now is the data **loaded** into the orders table. The staged file is moved to an **archive**, so we keep a copy of exactly what arrived.',
      duration: 8500,
    },
    {
      caption: 'Next day\'s file lands without its `amount` column. The column and number checks **fail**, the file moves to **quarantine**, someone is alerted, and the orders table stays exactly as it was.',
      duration: 12000,
      checkpoint: {
        prompt: 'The next file lands in staging without its amount column. What happens to the orders table?',
        options: ['It is half-loaded with empty amounts', 'Nothing: the file fails its checks and goes to quarantine', 'It is emptied until the file is fixed'],
        answer: 1,
        explanation: 'Checks run in staging, before the target is touched. A failing file is set aside and the target keeps its last good state.',
      },
    },
    { caption: 'A second benefit: extraction and loading are **separate**. If a load fails or had a bug, re-run it from the kept file. The partner is not asked again.', duration: 9500 },
    { caption: 'The interview answer: a staging area is where extracted data lands before the target. Check it there; load only what passes and quarantine the rest. The target is never half-updated, and loads can be re-run.', duration: 10000 },
  ],
  Scene,
});

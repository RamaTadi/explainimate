'use client';
import { CodeBlock, Highlight, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source table ink · delete event in flight warning · hard-delete lane danger
 *   soft-delete lane info · readable history success · missing history danger · rule accent
 */

const SRC_X = 395;
const SRC_Y = 160;
const RH = 44;
const LANE_Y = 380;
const LANE_H = 345;
const HX = 60;
const SX = 540;
const TY = 470;
const rowMid = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 0 && s <= 5;
  const srcRows = s === 0 ? [[1, 'Asha'], [2, 'Ben'], [3, 'Chen']] : [[1, 'Asha'], [3, 'Chen']];
  const hardRows = s <= 1 ? [[1, 'Asha'], [2, 'Ben'], [3, 'Chen']] : [[1, 'Asha'], [3, 'Chen']];
  const softRows = [
    [1, 'Asha', 'false'],
    [2, 'Ben', s >= 3 ? 'true' : 'false'],
    [3, 'Chen', 'false'],
  ];

  return (
    <>
      <SceneTitle sub="the source deleted a row: remove the copy, or keep it and mark it">Soft vs hard delete</SceneTitle>

      {/* source */}
      <Table x={SRC_X} y={SRC_Y} columns={['id', 'name']} colW={[70, 140]} rowH={RH} rows={srcRows} rowKeys={srcRows.map((r) => r[0] as number)} label="source: customers" show={s <= 4} />
      <Label x={720} y={SRC_Y + 90} size="sm" tone="danger" show={s >= 1 && s <= 4} delay={0.2}>
        Ben closes his account
      </Label>

      {/* the two targets */}
      <Swimlane x={30} y={LANE_Y} w={460} h={LANE_H} title="hard delete" sub="remove the row" tone="danger" active={s === 2 || s === 4} dim={s === 3 || s === 5} show={lanes} />
      <Swimlane x={510} y={LANE_Y} w={460} h={LANE_H} title="soft delete" sub="keep it, set a flag" tone="info" active={s >= 3 && s <= 5} dim={s === 2} show={lanes} />
      <Table x={HX} y={TY} columns={['id', 'name']} colW={[70, 140]} rowH={RH} rows={hardRows} rowKeys={hardRows.map((r) => r[0] as number)} show={lanes} delay={s === 2 ? 0.3 : 0} />
      <Table x={SX} y={TY} columns={['id', 'name', 'is_deleted']} colW={[70, 110, 180]} rowH={RH} rows={softRows} rowKeys={[1, 2, 3]} highlightRows={s >= 3 && s <= 5 ? { 1: 'info' } : {}} highlightCols={s === 5 ? { 2: 'accent' } : {}} show={lanes} />

      {s === 1 && (
        <>
          <Travel path={[[SRC_X + 105, SRC_Y + 120], [SRC_X + 105, 345], [HX + 105, 345], [HX + 105, TY]]} label="delete id 2" tone="warning" duration={1.4} delay={0.4} absorb />
          <Travel path={[[SRC_X + 105, SRC_Y + 120], [SRC_X + 105, 345], [SX + 180, 345], [SX + 180, TY]]} label="delete id 2" tone="warning" duration={1.4} delay={0.4} absorb />
        </>
      )}
      <Label x={260} y={rowMid(2) + 70} size="sm" mono tone="danger" show={s === 2} delay={0.6}>
        DELETE ... WHERE id = 2
      </Label>
      <Highlight x={SX + 180} y={rowMid(1)} w={372} h={RH} tone="info" show={s === 3} delay={0.4} />
      <Label x={740} y={rowMid(2) + 70} size="sm" mono tone="info" show={s === 3} delay={0.6}>
        SET is_deleted = TRUE
      </Label>

      {/* old orders */}
      <Label x={250} y={rowMid(2) + 70} size="sm" tone="danger" show={s === 4} delay={0.4}>
        order 17 → id 2 → who?
      </Label>
      <Label x={740} y={rowMid(2) + 70} size="sm" tone="success" show={s === 4} delay={0.4}>
        order 17 → id 2 → Ben
      </Label>

      {/* the cost of soft deletes */}
      <CodeBlock x={40} y={150} w={920} size="xs" lineH={34} lang="sql" title="hide the filter in a view" code={'CREATE VIEW active_customers AS\nSELECT * FROM customers\nWHERE NOT is_deleted;'} highlight={[3]} show={s === 5} />
      <Label x={250} y={rowMid(2) + 70} size="sm" tone="muted" show={s === 5} delay={0.4}>
        queries stay simple
      </Label>
      <Label x={740} y={rowMid(2) + 70} size="sm" tone="info" show={s === 5} delay={0.4}>
        forget the filter: Ben is counted
      </Label>

      {/* the rule */}
      <Table
        x={50}
        y={180}
        columns={['', 'hard delete', 'soft delete']}
        colW={[300, 260, 340]}
        rowH={62}
        rows={[
          ['target row', 'removed', 'kept, flagged'],
          ['history, old facts', 'lost', 'readable'],
          ['every query', 'simple', 'must filter'],
          ['privacy erasure', 'done', 'still needs a delete'],
        ]}
        highlightCols={{ 1: 'danger', 2: 'info' }}
        highlightRows={s === 6 ? { 1: 'accent', 3: 'accent' } : {}}
        show={s >= 6}
      />
      <Label x={500} y={640} size="md" tone="ink" wrap={880} show={s === 7} delay={0.4}>
        hard = mirror the source, erase for real · soft = keep history, always filter
      </Label>
      <Label x={500} y={540} size="sm" tone="accent" wrap={860} show={s >= 6} delay={0.6}>
        Either way the pipeline must see the delete: a CDC delete event, or source keys compared with target keys.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Remove or flag',
  steps: [
    { caption: 'A source table and two warehouse copies of it. Each copy will handle a deleted row differently: a **hard delete** removes it, a **soft delete** keeps it and sets a flag.', duration: 9000 },
    { caption: 'Ben closes his account and his row is deleted in the source. A **delete event** from change data capture (CDC) travels to both targets. Without such an event, a deleted row simply stops appearing and the copies never learn about it.', duration: 11000 },
    { caption: '**Hard delete**: the target removes the row with `DELETE`. The copy now matches the source exactly.', duration: 8000 },
    { caption: '**Soft delete**: the row stays, and `is_deleted` flips to true (often with a `deleted_at` date). Nothing is lost.', duration: 8500 },
    {
      caption: 'Ben\'s old orders still hold customer id 2. In the soft-delete copy, a report can still show his name next to them. In the hard-delete copy, the id points at nothing: that history is gone.',
      duration: 11000,
      checkpoint: {
        prompt: 'Ben\'s past orders still point at customer id 2. In which copy can a report still show his name next to those orders?',
        options: ['The hard-delete copy', 'The soft-delete copy', 'Both copies'],
        answer: 1,
        explanation: 'Only the soft-delete copy kept Ben\'s row; the hard-delete copy removed it, so id 2 points at nothing.',
      },
    },
    { caption: 'The price of soft deletes: **every query must filter** the flag, or deleted customers are counted. Teams hide the filter in a **view**, a saved query such as `active_customers`, and the table keeps growing.', duration: 10500 },
    { caption: 'Choose by need. Tables that report on history usually soft delete. Copies that must mirror the source, and data a person has asked to have erased under privacy rules, need a real hard delete.', duration: 10000 },
    { caption: 'Interview answer: a hard delete removes the target row; a soft delete keeps it with an `is_deleted` flag. Soft keeps history readable but every query must filter it; hard is simpler and required for privacy erasure. Capture deletes with CDC or by comparing keys.', duration: 11500 },
  ],
  Scene,
});

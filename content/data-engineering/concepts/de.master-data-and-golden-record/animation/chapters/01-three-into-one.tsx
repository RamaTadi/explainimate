'use client';
import { Arrow, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source records ink · an email match info · a phone match warning
 *   the golden record success · a wrong merge danger
 */

const COLS = ['source', 'name', 'email', 'phone', 'city', 'updated'];
const COLW = [140, 140, 210, 140, 120, 120];
const X = 65;
const SRC_Y = 190;
const RAW = [
  ['shop S17', 'Asha Rao', 'asha@Mail.com', null, 'Pune', '01-10'],
  ['crm C902', 'A. Rao', 'asha@mail.com', '555-0101', 'Mumbai', '06-02'],
  ['bill B55', 'Asha Rao', null, '555-0101', 'Mumbai', '04-20'],
];
const NORMAL = RAW.map((r) => r.map((v, i) => (i === 2 && v ? v.toLowerCase() : v)));

const GOLD_Y = 470;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sources = s <= 4;
  const rows = s >= 2 ? NORMAL : RAW;

  const hiRows: Record<number, Tone> = s === 2 ? { 0: 'info' as const, 1: 'info' as const } : s === 3 ? { 1: 'warning' as const, 2: 'warning' as const } : {};
  const hiCols: Record<number, Tone> = s === 1 ? { 0: 'danger' as const, 1: 'danger' as const } : s === 2 ? { 2: 'info' as const } : s === 3 ? { 3: 'warning' as const } : s === 4 ? { 1: 'success' as const, 4: 'success' as const } : {};

  return (
    <>
      <SceneTitle sub="find the records that are the same customer, then merge them">One customer, three systems</SceneTitle>

      <Table x={X} y={SRC_Y} columns={COLS} colW={COLW} rowH={50} rows={rows} highlightRows={hiRows} highlightCols={hiCols} show={sources} />

      <Label x={500} y={440} size="sm" tone="danger" wrap={860} show={s === 1} delay={0.5}>
        three different ids, and the names do not even match exactly
      </Label>
      <Label x={500} y={440} size="sm" tone="info" wrap={860} show={s === 2} delay={0.6}>
        after lower-casing, shop and crm share an email: match
      </Label>
      <Label x={500} y={440} size="sm" tone="warning" wrap={860} show={s === 3} delay={0.6}>
        crm and billing share a phone: match, so all three are one person
      </Label>

      {/* golden record */}
      <Arrow from={[120, 400]} to={[195, GOLD_Y + 75]} bend={0.3} tone="success" show={s === 4} />
      <Table
        x={X + 140}
        y={s >= 5 ? 190 : GOLD_Y}
        label="golden record"
        columns={['master', 'name', 'email', 'phone', 'city']}
        colW={[120, 140, 210, 140, 120]}
        rowH={50}
        rows={[['M1', 'Asha Rao', 'asha@mail.com', '555-0101', 'Mumbai']]}
        highlightRows={{ 0: 'success' }}
        show={s >= 4 && s <= 5}
        delay={s === 4 ? 0.6 : 0}
      />
      <Label x={500} y={620} size="sm" tone="success" wrap={880} show={s === 4} delay={1.2}>
        rules per field: most complete name · most recent city · any non-empty email and phone
      </Label>

      {/* cross-reference */}
      <Table
        x={300}
        y={370}
        label="cross-reference"
        columns={['source id', 'master']}
        colW={[220, 180]}
        rowH={50}
        rows={[
          ['shop S17', 'M1'],
          ['crm C902', 'M1'],
          ['bill B55', 'M1'],
        ]}
        show={s === 5}
        delay={0.4}
      />
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.9}>
        shop orders and billing invoices now join to one customer
      </Label>

      {/* the danger */}
      <Table
        x={150}
        y={210}
        columns={['source', 'name', 'email', 'city']}
        colW={[150, 150, 250, 150]}
        rowH={50}
        rows={[
          ['shop S17', 'Asha Rao', 'asha@mail.com', 'Mumbai'],
          ['shop S81', 'Asha Rao', 'rao.a@work.com', 'Delhi'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'danger' }}
        highlightCols={{ 1: 'danger' }}
        show={s === 6}
      />
      <Label x={500} y={420} size="sm" tone="danger" wrap={860} show={s === 6} delay={0.6}>
        same name, different people: matching on name alone would merge them
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.2}>
        use strong identifiers; send unsure matches to a person for review
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three records, one customer',
  steps: [
    { caption: 'Customers are **master data**: core things every system needs. Here the shop, the CRM (customer relationship management) system and billing each keep their own record of the same woman, Asha.', duration: 11000 },
    { caption: 'There is no shared key: three different ids. Even the names differ ("A. Rao"). Joining on an id or deduplicating by key cannot find that these are one person.', duration: 10000 },
    { caption: '**Entity resolution** finds records that describe the same real entity. First **normalise**: lower-case the emails. Now the shop and CRM records share an email: a match.', duration: 10500 },
    { caption: 'The CRM and billing records share a phone number: another match. Matches chain, so all three records are the same customer.', duration: 9500 },
    {
      caption: 'The matches merge into one **golden record**. **Survivorship rules** pick each field: the most complete name, the most recently updated city, and any non-empty email and phone.',
      duration: 12000,
      checkpoint: {
        prompt: 'The rule for city is "most recently updated wins". Which city does the golden record keep?',
        options: ['Pune, from the shop', 'Mumbai, from the CRM record updated 06-02', 'Both, in one field'],
        answer: 1,
        explanation: 'The CRM record was updated most recently (06-02), so its city, Mumbai, survives.',
      },
    },
    { caption: 'A **cross-reference** table maps every source id to the master id. Shop orders and billing invoices can now be joined to the same customer, M1.', duration: 9500 },
    { caption: 'The big risk is a **false merge**: two different people called Asha Rao merged into one, so one sees the other\'s orders. Match on strong identifiers, never on name alone, and send unsure matches to a person.', duration: 12000 },
  ],
  Scene,
});

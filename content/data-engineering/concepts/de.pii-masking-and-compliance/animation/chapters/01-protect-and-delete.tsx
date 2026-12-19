'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ordinary columns ink · PII danger · masked values warning · hashed values info
 *   the deletion request accent · copies cleaned success · forgotten copy danger
 */

const COLS = ['id', 'name', 'email', 'city', 'amount'];
const COL_W = [60, 130, 260, 130, 110];
const TX = 155;
const TY = 190;

const RAW = [
  ['1', 'Ravi', 'ravi@mail.com', 'Pune', '120'],
  ['2', 'Ana', 'ana@web.org', 'Lisbon', '75'],
  ['3', 'Li', 'li@mail.com', 'Pune', '40'],
];
const MASKED = [
  ['1', 'R***', 'r***@mail.com', 'Pune', '120'],
  ['2', 'A***', 'a***@web.org', 'Lisbon', '75'],
  ['3', 'L***', 'l***@mail.com', 'Pune', '40'],
];
/** HMAC-SHA256 with the illustrative key "secret-key", first 10 hex digits (computed with python3). */
const HASHED = [
  ['1', 'R***', 'c0f5f0ef62…', 'Pune', '120'],
  ['2', 'A***', '86a76f5021…', 'Lisbon', '75'],
  ['3', 'L***', 'ee890515db…', 'Pune', '40'],
];
const ROWS: Record<number, string[][]> = { 0: RAW, 2: MASKED, 3: HASHED };
const COL_TONE: Record<number, Record<number, Tone>> = { 0: {}, 1: { 1: 'danger', 2: 'danger' }, 2: { 1: 'warning', 2: 'warning' }, 3: { 1: 'warning', 2: 'info' } };

const CODE = `hmac.new(KEY, b"ravi@mail.com", sha256).hexdigest()
# 'c0f5f0ef62...'  same email, same code, every time`;

const REQ: Point = [500, 215];
const COPIES = [
  { key: 'app', kind: 'db' as const, x: 140, label: 'app DB' },
  { key: 'lake', kind: 'storage' as const, x: 380, label: 'lake raw files' },
  { key: 'wh', kind: 'db' as const, x: 620, label: 'warehouse' },
  { key: 'mart', kind: 'server' as const, x: 860, label: 'dashboard mart' },
];
const CY = 420;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 3;
  const del = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="find it, protect it, delete it everywhere">PII in a pipeline</SceneTitle>

      {/* the customers table, protected step by step */}
      <Table
        x={TX}
        y={TY}
        label={s === 0 ? 'warehouse.customers, a raw copy' : 'warehouse.customers'}
        columns={COLS}
        colW={COL_W}
        rowH={50}
        rowKeys={['1', '2', '3']}
        rows={c.pick(ROWS)}
        highlightCols={c.pick(COL_TONE)}
        show={table}
      />
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        every analyst with warehouse access can read these names and emails
      </Label>
      <Box x={500} y={470} w={760} h={96} tone="danger" fill="soft" show={s === 1} delay={0.4}>
        <Label y={-16} size="sm">name and email point to a real person: PII</Label>
        <Label y={18} size="sm" tone="muted">city and amount alone do not</Label>
      </Box>
      <Box x={500} y={470} w={760} h={96} tone="warning" fill="soft" show={s === 2} delay={0.6}>
        <Label y={-16} size="sm">masking: hide part of the value</Label>
        <Label y={18} size="sm" tone="muted">fine for name, but now nobody can match emails</Label>
      </Box>
      <CodeBlock x={60} y={430} w={880} lineH={40} code={CODE} highlight={[2]} highlightTone="info" show={s === 3} delay={0.6} />
      <Label x={500} y={600} size="sm" tone="info" wrap={820} show={s === 3} delay={1.2}>
        keyed hash: unique counts and joins on email still work, the email itself is unreadable
      </Label>
      <Label x={500} y={675} size="sm" tone="muted" wrap={820} show={s === 3} delay={1.6}>
        the secret key stops anyone hashing a list of known emails to compare
      </Label>

      {/* the deletion request */}
      <Box x={REQ[0]} y={REQ[1]} w={420} h={70} label="erase customer 2 (Ana)" sub="right to be erased" tone="accent" fill="soft" glow={s === 4} show={del} />
      {COPIES.map((cp, i) => (
        <NetNode key={cp.key} kind={cp.kind} x={cp.x} y={CY} size={86} label={cp.label} sub={s === 4 || s === 5 ? 'Ana removed' : undefined} tone={del ? 'success' : 'ink'} show={del} delay={s === 4 ? 1.2 + i * 0.3 : 0} />
      ))}
      {s === 4 && COPIES.map((cp, i) => <Travel key={`d${cp.key}`} path={[[REQ[0], REQ[1] + 35], [REQ[0], 300], [cp.x, 300], [cp.x, CY - 50]]} label="delete id 2" tone="accent" absorb delay={i * 0.3} duration={1.4} />)}
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 4} delay={2.6}>
        every copy gets the delete, and each one is logged as done
      </Label>

      <NetNode kind="storage" x={500} y={565} size={80} label="export.csv on a shared drive" sub="Ana still here" tone="danger" glow show={s === 5} delay={0.4} />
      <Label x={500} y={705} size="sm" tone="danger" wrap={900} show={s === 5} delay={1.2}>
        nobody knew this copy existed: lineage and a catalog are how you find every copy
      </Label>

      {/* summary */}
      <Table
        x={90}
        y={200}
        columns={['step', 'how']}
        colW={[230, 590]}
        rowH={72}
        rows={[
          ['find', 'label PII columns'],
          ['protect early', 'mask, keyed hash, or do not copy'],
          ['restrict', 'few roles read raw values'],
          ['delete', 'every copy, via lineage, logged'],
        ]}
        highlightRows={{ 1: 'info', 3: 'accent' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Protect it, then delete it everywhere',
  steps: [
    { caption: 'A pipeline copies the shop\'s `customers` table into the warehouse. Now every analyst can read every customer\'s name and email.', duration: 8000 },
    { caption: '**PII**, personally identifiable information, is any value that points to a real person. Step one is to find and label it: here `name` and `email`.', duration: 9000 },
    { caption: '**Masking** hides part of the value: `Ravi` becomes `R***`. It is done in the pipeline, before the data lands. But masked emails can no longer be matched or counted.', duration: 10000 },
    {
      caption: '**Hashing** with a secret key turns each email into a code. The same email always gives the same code, so counts and joins still work, but nobody can read the email back.',
      duration: 12000,
      checkpoint: {
        prompt: 'Analysts must count unique customers and join orders to customers by email, but must never see an email. What should the pipeline do to the email column?',
        options: ['Mask it as r***@mail.com', 'Replace it with a keyed hash', 'Drop the column'],
        answer: 1,
        explanation: 'A keyed hash gives each email one fixed code, so matching still works; masking and dropping lose the ability to match.',
      },
    },
    { caption: 'Privacy laws such as the **GDPR** (the EU\'s General Data Protection Regulation) give people the right to be erased. Ana asks. The delete must reach **every copy**: app database, lake files, warehouse and derived tables.', duration: 12000 },
    { caption: 'One copy was missed: a CSV export on a shared drive. Ana is still there, and a reload from it could bring her back. You can only delete everywhere if you know where every copy is: lineage and a data catalog.', duration: 12000 },
    { caption: 'The interview answer: label PII, mask or keyed-hash it early, copy only what is needed, restrict raw access, and handle deletion requests across every copy using lineage, logging each one.', duration: 10000 },
  ],
  Scene,
});

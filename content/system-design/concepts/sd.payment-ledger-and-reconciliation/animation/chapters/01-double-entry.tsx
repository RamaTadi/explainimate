'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ledger entries ink · the transaction being written accent · a debit danger, a credit success (signs)
 *   the retried request warning · reconciliation mismatches warning/danger · matches success
 * Amounts, keys and references are illustrative.
 */

const ROWS_T1 = [['t1', 'k-91', 'ana', '-20'], ['t1', 'k-91', 'shop', '+20']];
const ROWS_T2 = [['t2', 'k-97', 'shop', '-20'], ['t2', 'k-97', 'ana', '+20']];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ledger = s >= 1 && s <= 4;
  const rows = s >= 4 ? [...ROWS_T1, ...ROWS_T2] : ROWS_T1;
  const bal = s >= 4 ? { ana: '80 + 20 = 100', shop: '20 - 20 = 0' } : { ana: '100 - 20 = 80', shop: '0 + 20 = 20' };

  return (
    <>
      <SceneTitle sub="append-only entries that always sum to zero">Payments: ledgers and reconciliation</SceneTitle>

      {/* step 0: naive balance updates */}
      <CodeBlock x={50} y={190} w={600} size="xs" lang="sql" lineNumbers={false} code={"UPDATE accounts SET balance = balance - 20\n  WHERE id = 'ana';\n-- crash here?\nUPDATE accounts SET balance = balance + 20\n  WHERE id = 'shop';"} highlight={[3]} highlightTone="danger" show={s === 0} />
      <Label x={830} y={240} size="sm" tone="danger" wrap={260} show={s === 0} delay={0.6}>
        crash between: 20 vanishes
      </Label>
      <Label x={830} y={340} size="sm" tone="danger" wrap={260} show={s === 0} delay={1.1}>
        client retries: charged twice
      </Label>
      <Label x={830} y={440} size="sm" tone="danger" wrap={260} show={s === 0} delay={1.6}>
        no history of why
      </Label>

      {/* steps 1-4: the ledger */}
      <Table
        x={60}
        y={190}
        columns={['txn', 'idem. key', 'account', 'amount']}
        colW={[110, 170, 160, 140]}
        rowH={54}
        rowKeys={rows.map((r) => `${r[0]}-${r[2]}`)}
        rows={rows}
        highlightRows={s === 4 ? { 2: 'accent', 3: 'accent' } : s === 1 ? { 0: 'accent', 1: 'accent' } : {}}
        show={ledger}
      />
      <Box x={350} y={s >= 4 ? 510 : 400} w={580} h={56} label={s >= 4 ? 'each txn sums to 0, so all entries sum to 0' : 'sum of t1: -20 + 20 = 0'} labelSize="sm" tone="success" fill="soft" show={ledger && s !== 3} delay={s === 1 ? 1 : 0.3} />
      <Label x={680} y={230} size="xs" anchor="start" tone="muted" show={ledger}>
        balance = sum of entries
      </Label>
      <Label x={680} y={390} size="xs" anchor="start" tone="faint" show={ledger && s < 4}>
        (100 from earlier entries)
      </Label>
      <Label x={680} y={290} size="sm" mono anchor="start" show={ledger} delay={s === 4 ? 1 : 0}>
        {`ana:  ${bal.ana}`}
      </Label>
      <Label x={680} y={340} size="sm" mono anchor="start" show={ledger} delay={s === 4 ? 1 : 0}>
        {`shop: ${bal.shop}`}
      </Label>
      <Label x={350} y={480} size="sm" tone="muted" wrap={580} show={s === 1} delay={1.6}>
        both rows in one transaction: both or neither
      </Label>
      <Label x={350} y={600} size="xs" mono tone="muted" wrap={900} show={s === 2} delay={0.4}>
        SELECT SUM(amount) FROM entries;  -- must be 0
      </Label>
      <Label x={350} y={660} size="sm" tone="muted" wrap={600} show={s === 2} delay={0.9}>
        any other answer means a bug: caught the same night
      </Label>

      {/* step 3: idempotent retry */}
      <NetNode kind="client" x={130} y={560} size={90} label="checkout" show={s === 3} />
      {s === 3 && <Travel key="retry" path={[[180, 560], [470, 560]]} label="pay k-91 (retry)" size="xs" tone="warning" absorb duration={1.2} />}
      <Box x={600} y={560} w={330} h={86} label="key k-91 already stored" sub="unique constraint: insert rejected" tone="warning" labelSize="sm" fill="soft" show={s === 3} delay={1.2} />
      <Label x={600} y={660} size="sm" tone="success" show={s === 3} delay={1.8}>
        returns t1's result: charged once
      </Label>
      <Label x={350} y={460} size="xs" tone="muted" show={s === 3} delay={0.3}>
        the first attempt succeeded, but its reply was lost in a timeout
      </Label>

      {/* step 5: reconciliation */}
      <Table
        x={60}
        y={200}
        columns={['ref', 'our ledger', 'bank statement', 'result']}
        colW={[110, 210, 250, 310]}
        rowH={58}
        rows={[
          ['r1', '20', '20', 'match'],
          ['r2', '35', '35', 'match'],
          ['r3', '50', '—', 'missing at bank'],
          ['r4', '—', '12', 'missing in ours'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'warning', 3: 'danger' }}
        show={s === 5}
        stagger={0.35}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 5} delay={1.8}>
        Mismatches are investigated and fixed with new correcting entries, never by editing old ones.
      </Label>

      <Label x={500} y={390} size="md" wrap={840} show={s === 6} delay={0.2}>
        Append-only double-entry ledger, each transaction summing to zero and written atomically; idempotency keys for retries; reversing entries for mistakes; nightly reconciliation with the bank.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every cent from somewhere',
  steps: [
    { caption: 'Ana pays a shop 20 dollars. The naive way edits two balances. A crash between the updates makes the money vanish, a retried request charges Ana twice, and nobody can later explain how a balance got its value.', duration: 12000 },
    { caption: 'A **double-entry ledger** is an append-only table of entries. Every transfer writes a **debit** (money out of Ana) and a **credit** (money into the shop) that **sum to zero**, in one database transaction. A balance is just the sum of an account\'s entries.', duration: 13500 },
    { caption: 'Since every transaction sums to zero, the sum of **all** entries must always be zero. That gives a one-line check to run every night: any other answer means a bug, found before customers notice.', duration: 11000 },
    {
      caption: 'The checkout\'s first request succeeded, but the reply was lost in a timeout, so it retries with the same **idempotency key**, `k-91`. The key is stored with the entries under a unique constraint, so the retry is rejected and gets t1\'s result.',
      duration: 13500,
      checkpoint: {
        prompt: 'The client retries the payment with the same key k-91 after a timeout. How many transactions end up in the ledger?',
        options: ['One: the retry finds k-91 and returns the first result', 'Two: one per request'],
        answer: 0,
        explanation: 'The key was saved in the same transaction as the entries, so the second insert hits the unique constraint and the original result is returned.',
      },
    },
    { caption: 'A refund never edits t1. It is a new transaction, t2, with the opposite entries. Ana is back to 100, the shop to 0, and the ledger shows exactly what happened and when: a complete audit trail.', duration: 11500 },
    { caption: 'Money also moves at an outside bank, and the two sides can disagree after timeouts or a missed **webhook** (the bank\'s callback). Every night a **reconciliation** job matches our ledger against the bank\'s statement by reference: r3 and r4 need investigation.', duration: 14000 },
    { caption: 'The interview answer: an append-only double-entry ledger whose transactions sum to zero and are written atomically, idempotency keys so retries charge once, reversing entries for mistakes, and nightly reconciliation against the bank.', duration: 11500 },
  ],
  Scene,
});

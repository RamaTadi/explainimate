'use client';
import { Box, Label, Place, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   group A info · group B warning · a metric that holds success · a metric that fails danger
 *   base rates (who is actually qualified) accent
 * Colour says WHO; brightness (highlight) says WHERE TO LOOK.
 */

type CM = { tp: number; fn: number; fp: number; tn: number };
// Illustrative counts, 100 applicants per group. "Qualified" = would repay.
const A: CM = { tp: 40, fn: 10, fp: 10, tn: 40 };
const B0: CM = { tp: 24, fn: 6, fp: 14, tn: 56 };
// Forcing parity: B approves 12 more (its 6 remaining qualified + 6 unqualified).
const B1: CM = { tp: 30, fn: 0, fp: 20, tn: 50 };

const pct = (v: number) => `${Math.round(v * 100)}%`;
const n = (m: CM) => m.tp + m.fn + m.fp + m.tn;
const approval = (m: CM) => (m.tp + m.fp) / n(m);
const tpr = (m: CM) => m.tp / (m.tp + m.fn);
const fpr = (m: CM) => m.fp / (m.fp + m.tn);
const base = (m: CM) => (m.tp + m.fn) / n(m);
const same = (a: number, b: number) => Math.abs(a - b) < 0.005;

const cmRows = (m: CM) => [
  ['qualified', m.tp, m.fn],
  ['not qualified', m.fp, m.tn],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const B = s >= 5 ? B1 : B0;
  const tables = s <= 5;
  const metrics = [
    { key: 'par', name: 'approval rate (parity)', a: approval(A), b: approval(B), from: 1 },
    { key: 'tpr', name: 'qualified approved (TPR)', a: tpr(A), b: tpr(B), from: 2 },
    { key: 'fpr', name: 'unqualified approved (FPR)', a: fpr(A), b: fpr(B), from: 3 },
    { key: 'base', name: 'actually qualified', a: base(A), b: base(B), from: 4 },
  ].filter((m) => s >= m.from);
  const rowTone = (m: (typeof metrics)[number]): Tone => (m.key === 'base' ? 'accent' : same(m.a, m.b) ? 'success' : 'danger');
  const focusRow = s === 1 ? 'par' : s === 2 ? 'tpr' : s === 3 ? 'fpr' : s === 4 ? 'base' : null;
  return (
    <>
      <SceneTitle sub="one confusion matrix per group, then compare a rate">Fairness metrics</SceneTitle>

      <Place show={tables}>
        <Swimlane x={30} y={130} w={460} h={240} title="group A · 100 applicants" tone="info" active={s === 0} />
        <Swimlane x={510} y={130} w={460} h={240} title="group B · 100 applicants" tone="warning" active={s === 0 || s === 5} />
        <Table x={45} y={195} columns={['', 'approved', 'rejected']} colW={[200, 115, 120]} rowH={56} rows={cmRows(A)} highlightRows={s === 2 ? { 0: 'info' } : s === 3 ? { 1: 'info' } : {}} />
        <Table x={525} y={195} columns={['', 'approved', 'rejected']} colW={[200, 115, 120]} rowH={56} rows={cmRows(B)} rowKeys={['q', 'nq']} highlightRows={s === 2 ? { 0: 'warning' } : s === 3 || s === 5 ? { 1: 'warning' } : {}} />

        <Table
          x={115}
          y={398}
          columns={['metric', 'group A', 'group B', 'equal?']}
          colW={[410, 130, 130, 100]}
          rowH={54}
          rows={metrics.map((m) => [m.name, pct(m.a), pct(m.b), m.key === 'base' ? '—' : same(m.a, m.b) ? 'yes' : 'no'])}
          rowKeys={metrics.map((m) => m.key)}
          highlightRows={Object.fromEntries(metrics.flatMap((m, i) => (s >= 4 || m.key === focusRow ? [[i, rowTone(m)]] : [])))}
          dimRows={s >= 1 && s <= 3 ? metrics.flatMap((m, i) => (m.key === focusRow ? [] : [i])) : []}
        />
      </Place>

      <Label x={500} y={720} size="sm" tone="muted" wrap={920} show={s === 0}>
        illustrative counts · qualified = would repay the loan
      </Label>
      <Label x={500} y={712} size="sm" tone="danger" wrap={920} show={s === 5} delay={0.6}>
        B approves 12 more: approval rates match, error rates don’t
      </Label>

      {/* step 6: which metric when */}
      <Place show={s === 6}>
        {[
          { x: 190, t: 'equal opportunity', sub: 'harm = missing qualified people', tone: 'success' as Tone },
          { x: 500, t: 'equalized odds', sub: 'harm = both kinds of mistake', tone: 'info' as Tone },
          { x: 810, t: 'demographic parity', sub: 'you distrust the labels themselves', tone: 'warning' as Tone },
        ].map((k, i) => (
          <Place key={k.t} delay={0.2 + i * 0.3}>
            <Box x={k.x} y={360} w={280} h={220} tone={k.tone} fill="soft" />
            <Label x={k.x} y={300} size="sm" weight={650} tone={k.tone}>
              {k.t}
            </Label>
            <Label x={k.x} y={390} size="sm" wrap={240}>
              {k.sub}
            </Label>
          </Place>
        ))}
        <Label x={500} y={560} size="sm" tone="muted" wrap={880} delay={1.2}>
          report every rate per group; the choice is a policy decision
        </Label>
      </Place>

      <Place show={s === 7} delay={0.2}>
        <Box x={500} y={410} w={860} h={320} tone="ink" fill="surface" />
        <Label x={110} y={300} anchor="start" size="sm" weight={650}>
          Three ways to be fair
        </Label>
        <Label x={110} y={360} anchor="start" size="sm" wrap={780}>
          parity: equal approval rates
        </Label>
        <Label x={110} y={415} anchor="start" size="sm" wrap={780}>
          equal opportunity: equal TPR
        </Label>
        <Label x={110} y={470} anchor="start" size="sm" wrap={780}>
          equalized odds: equal TPR and equal FPR
        </Label>
        <Label x={110} y={525} anchor="start" size="sm" tone="danger" wrap={780}>
          different base rates: parity and odds conflict
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to be fair',
  steps: [
    { caption: 'A loan model, two groups of 100 applicants. For each group, a **confusion matrix**: rows say who is actually qualified (would repay), columns say what the model decided.', duration: 9500 },
    { caption: '**Demographic parity**: each group is approved at the same rate. A: 50 of 100 = 50%. B: 38 of 100 = 38%. By this metric the model is **unfair**.', duration: 9500 },
    { caption: '**Equal opportunity**: qualified people are approved at the same rate. That is the **true positive rate** (TPR): A 40 of 50 = 80%, B 24 of 30 = 80%. **Equal.**', duration: 10000 },
    { caption: '**Equalized odds** also asks for an equal **false positive rate** (FPR): the share of unqualified people wrongly approved. A 10 of 50 = 20%, B 14 of 70 = 20%. **Equal** again.', duration: 10500 },
    {
      caption: 'Why do the metrics disagree? The **base rates** differ: 50% of A is qualified but only 30% of B. Even a model with no mistakes at all would approve 50% vs 30% and fail parity.',
      checkpoint: {
        prompt: 'A perfect model approves exactly the qualified people. Does it satisfy demographic parity here?',
        options: ['Yes, it makes no mistakes', 'No, it approves 50% of A but 30% of B', 'Only if the groups are the same size'],
        answer: 1,
        explanation: 'Parity compares approval rates, and a perfect model’s approval rate equals each group’s base rate: 50% vs 30%.',
      },
      duration: 11500,
    },
    { caption: 'Force parity: B must approve 12 more people, and only 6 qualified ones are left. Approval rates now match at 50%, but B’s TPR jumps to 100% and its FPR to 29%. **Equalized odds breaks.** With different base rates you cannot have both.', duration: 13000 },
    { caption: 'So choose the metric that matches the harm. Missing qualified people: **equal opportunity**. Both kinds of mistake matter: **equalized odds**. Labels you believe are biased: **parity**. Always report every rate per group.', duration: 11500 },
    { caption: 'Interview answer: compute a confusion matrix per group and compare rates: approval rate for parity, TPR for equal opportunity, TPR and FPR for equalized odds. When base rates differ these conflict, so pick the one that matches the harm and report them all.', duration: 11000 },
  ],
  Scene,
});

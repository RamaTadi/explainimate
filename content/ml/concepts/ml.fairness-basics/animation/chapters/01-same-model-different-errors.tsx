'use client';
import { Fragment } from 'react';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Illustrative: 10 qualified loan applicants per group (all would repay).
// The same model rejects 1 of group A and 3 of group B.
const GROUPS = [
  { id: 'A', name: 'group A', tone: 'info' as Tone, y: 300, rejected: new Set([6]) },
  { id: 'B', name: 'group B', tone: 'warning' as Tone, y: 520, rejected: new Set([1, 4, 8]) },
];
const inX = (i: number) => 90 + (i % 5) * 44;
const inY = (gy: number, i: number) => gy - 22 + Math.floor(i / 5) * 44;
const okX = (k: number) => 640 + (k % 5) * 40;
const okY = (gy: number, k: number) => gy - 22 + Math.floor(k / 5) * 44;
const noX = 905;
const noY = (gy: number, k: number) => gy - 44 + k * 44;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const flowed = s >= 1;
  const main = s <= 2;

  return (
    <>
      <SceneTitle sub="the same model can make more mistakes for one group">Fairness in ML</SceneTitle>

      {main && (
        <>
          <Label x={60} y={165} anchor="start" size="sm" tone="muted">
            qualified applicants
          </Label>
          <Box x={480} y={410} w={175} h={420} radius={18} label="same model" labelSize="sm" fill="surface" tone="ink" />
          <Label x={720} y={200} size="sm" tone="success" show={flowed}>
            approved
          </Label>
          <Label x={905} y={200} size="sm" tone="danger" show={flowed}>
            rejected
          </Label>
          {GROUPS.map((g) => {
            let ok = 0;
            let no = 0;
            return (
              <Fragment key={g.id}>
                <Label x={60} y={g.y - 75} anchor="start" size="sm" weight={650} tone={g.tone}>
                  {g.name}
                </Label>
                {Array.from({ length: 10 }, (_, i) => {
                  const rej = g.rejected.has(i);
                  const x = !flowed ? inX(i) : rej ? noX : okX(ok);
                  const y = !flowed ? inY(g.y, i) : rej ? noY(g.y, no) : okY(g.y, ok);
                  if (rej) no++;
                  else ok++;
                  return (
                    <Box key={`${g.id}-${i}`} x={x} y={y} w={30} h={30} radius={15} fill="solid" tone={flowed && rej ? 'danger' : g.tone} delay={flowed ? i * 0.06 : 0} />
                  );
                })}
                <Label x={905} y={g.y + 100} size="sm" mono weight={650} tone="danger" show={s >= 2}>
                  {`${g.rejected.size} of 10`}
                </Label>
              </Fragment>
            );
          })}
          <Label x={500} y={690} size="sm" tone="danger" wrap={900} show={c.during(2, 2)}>
            False rejections: group A 10%, group B 30%. Group B pays for the model’s mistakes three times as often.
          </Label>
        </>
      )}

      <Table
        x={110}
        y={230}
        label="per 100 applicants in each group (50 would repay)"
        columns={['', 'accuracy', 'false rejections', 'false approvals']}
        colW={[170, 180, 230, 230]}
        rowH={62}
        rows={[
          ['group A', '85%', '5 of 50 (10%)', '10 of 50 (20%)'],
          ['group B', '85%', '15 of 50 (30%)', '0 of 50 (0%)'],
        ]}
        highlightCols={{ 2: 'danger' }}
        show={c.during(3, 3)}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={c.during(3, 3)} delay={0.3}>
        Same accuracy, very different kinds of mistakes. One overall number hides who is harmed.
      </Label>

      {[
        { t: 'skewed data', d: 'too few examples from one group', x: 200 },
        { t: 'biased labels', d: 'past human decisions the model copies', x: 500 },
        { t: 'proxy features', d: 'postcode or school stand in for the group', x: 800 },
      ].map((b, i) => (
        <Fragment key={b.t}>
          <Box x={b.x} y={380} w={270} h={220} fill="soft" tone="warning" show={c.during(4, 5)} delay={i * 0.15} />
          <Label x={b.x} y={320} size="sm" weight={650} tone="warning" show={c.during(4, 5)} delay={i * 0.15}>
            {b.t}
          </Label>
          <Label x={b.x} y={400} size="sm" wrap={230} show={c.during(4, 5)} delay={i * 0.15}>
            {b.d}
          </Label>
        </Fragment>
      ))}
      <Label x={500} y={570} size="sm" tone="danger" wrap={860} show={c.during(5, 5)}>
        Deleting the group column does not remove bias: proxy features still carry the same information.
      </Label>

      <Box x={500} y={410} w={840} h={340} fill="soft" tone="success" show={c.during(6, 6)} />
      <Label x={500} y={275} size="sm" weight={650} tone="success" show={c.during(6, 6)}>
        what an experienced engineer does
      </Label>
      <Label x={500} y={420} size="sm" wrap={780} lineHeight={1.5} show={c.during(6, 6)}>
        {'Measure each kind of error separately for every group.\nFix the data: collect more, review labels and proxy features.\nAgree with the business which error gap is acceptable, then adjust and re-check.'}
      </Label>

      <Box x={500} y={330} w={820} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={760} show={final}>
        Fair overall does not mean fair for each group
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Slice the errors by group; bias comes from data, labels and proxies.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same model, different errors',
  steps: [
    { caption: 'A bank model decides loan applications. Here are 10 **qualified** applicants from each of two groups: every one of them would repay. The same model scores them all.', duration: 9000 },
    { caption: 'Most are approved. But some qualified people are rejected: a **false rejection**, a “no” for someone who deserved a “yes”.', duration: 8000 },
    { caption: 'Tally per group. Group A: 1 false rejection in 10. Group B: 3 in 10. The model is **biased** against group B: its mistakes fall on them three times as often.', duration: 9500 },
    {
      caption: 'Across all applicants both groups get **85% accuracy**. The overall score looks equal, but group B gets the false rejections and group A gets the false approvals.',
      checkpoint: {
        prompt: 'The model is 85% accurate for both groups. Does that mean it treats them equally?',
        options: ['Yes, equal accuracy means fair', 'No, check which errors each group gets'],
        answer: 1,
        explanation: 'Two groups can have the same accuracy with very different kinds of mistakes. Fairness checks look at each error type per group.',
      },
      duration: 10500,
    },
    { caption: 'Where bias comes from: **skewed data** with too few examples of a group, **biased labels** that record unfair past decisions the model learns to copy, and **proxy features** that stand in for the group.', duration: 10500 },
    { caption: 'So deleting the group column is not enough. A postcode or school name can carry the same information, and the model finds it.', duration: 8000 },
    { caption: 'What to do: measure each kind of error for every group, fix the data, labels and proxies, agree with the business which gap is acceptable, and re-check after every change.', duration: 9500 },
    { caption: 'Interview answer: a model is biased when its errors fall unevenly on groups. It comes from skewed data, biased labels and proxy features. I detect it by comparing error rates per group, not overall accuracy.', duration: 10000 },
  ],
  Scene,
});

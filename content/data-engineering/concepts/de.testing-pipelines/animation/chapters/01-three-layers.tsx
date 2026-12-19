'use client';
import { Box, CodeBlock, Label, Pipeline, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unit tests accent · data tests info · staging warning
 *   passing success · failing danger · layers not in focus muted
 */

const BUGGY = `def net_amount(gross, refund):
    return gross - refund

def test_null_refund():
    assert net_amount(100, None) == 100`;
const FIXED = `def net_amount(gross, refund):
    return gross - (refund or 0)

def test_null_refund():
    assert net_amount(100, None) == 100`;

const LAYERS = [
  { id: 'staging', label: 'staging run', tone: 'warning' as Tone, w: 170, y: 330, from: 5 },
  { id: 'data', label: 'data tests', tone: 'info' as Tone, w: 250, y: 420, from: 3 },
  { id: 'unit', label: 'unit tests', tone: 'accent' as Tone, w: 330, y: 510, from: 1 },
];
const focusOf: Record<number, string> = { 1: 'unit', 2: 'unit', 3: 'data', 4: 'data', 5: 'staging' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dup = s === 4;
  const checks = [
    ['order_id is unique', dup ? 'FAIL: repeats' : 'pass'],
    ['net_amount not null', 'pass'],
    ['rows near yesterday', dup ? 'FAIL: doubled' : 'pass'],
  ];

  return (
    <>
      <SceneTitle sub="the code can be wrong, or the data can change">Testing a pipeline</SceneTitle>

      {/* the pyramid */}
      {LAYERS.map((l) => {
        const built = true;
        const focus = focusOf[s] === l.id || s >= 6;
        return (
          <g key={l.id} opacity={s === 0 ? 0.35 : focus ? 1 : 0.45} style={{ transition: 'opacity 0.5s' }}>
            <Box x={200} y={l.y} w={l.w} h={76} tone={l.tone} fill={s >= l.from ? 'soft' : 'surface'} dashed={s < l.from} label={l.label} labelSize="sm" glow={focusOf[s] === l.id} glowTone={l.tone} show={built} />
          </g>
        );
      })}
      <Label x={200} y={600} size="xs" tone="muted" show={s >= 1}>
        many and fast at the bottom
      </Label>
      <Label x={200} y={270} size="xs" tone="muted" show={s >= 5}>
        few and slow at the top
      </Label>
      <Label x={660} y={330} size="sm" tone="muted" wrap={540} show={s === 0} delay={0.6}>
        three layers, each catching a different kind of break
      </Label>

      {/* unit test */}
      <CodeBlock x={350} y={170} w={610} lineNumbers={false} code={s === 1 ? BUGGY : FIXED} highlight={[2]} highlightTone={s === 1 ? 'danger' : 'success'} title="test_transform.py" show={s === 1 || s === 2} />
      <Box x={655} y={480} w={610} h={64} tone={s === 1 ? 'danger' : 'success'} fill="soft" mono labelSize="sm" label={s === 1 ? 'FAILED: TypeError on None' : '1 passed'} show={s === 1 || s === 2} delay={0.8} />
      <Label x={655} y={560} size="xs" tone="muted" wrap={600} show={s === 1 || s === 2} delay={1.2}>
        tiny hand-made input · runs in seconds on every code change
      </Label>

      {/* data tests */}
      <Table
        x={350}
        y={190}
        label="after every run, on the real output"
        columns={['check', 'result']}
        colW={[360, 250]}
        rowH={60}
        rows={checks}
        highlightRows={dup ? { 0: 'danger', 2: 'danger' } : { 0: 'success', 1: 'success', 2: 'success' }}
        show={s === 3 || s === 4}
      />
      <Box x={655} y={480} w={610} h={64} tone="accent" fill="soft" labelSize="sm" label="unit tests: still all pass" show={dup} delay={0.4} />
      <Label x={655} y={560} size="sm" tone="danger" weight={650} wrap={600} show={dup} delay={1}>
        run stops before publishing; owner alerted
      </Label>
      <Label x={655} y={480} size="sm" tone="muted" wrap={600} show={s === 3} delay={0.6}>
        a failed check stops the run before data is published
      </Label>

      {/* staging */}
      <Swimlane x={350} y={170} w={610} h={200} tone="warning" title="staging" sub="its own tables · real-like sample data" show={s === 5} active />
      <Pipeline
        x={370}
        y={290}
        colGap={195}
        w={175}
        h={64}
        stages={[
          { id: 'e', label: 'extract', col: 0, status: 'done' },
          { id: 't', label: 'transform', col: 1, status: 'done' },
          { id: 'l', label: 'load', col: 2, status: 'failed', sub: 'column missing' },
        ]}
        edges={[['e', 't'], ['t', 'l']]}
        show={s === 5}
        delay={0.4}
      />
      <Swimlane x={350} y={400} w={610} h={110} tone="muted" title="production" sub="untouched until staging passes" show={s === 5} dim />
      <Label x={655} y={560} size="xs" tone="muted" wrap={600} show={s === 5} delay={1}>
        catches what lives between steps: names, permissions, mismatched columns, slow queries
      </Label>

      {/* summary */}
      <Box x={660} y={330} w={560} h={70} tone="warning" fill="soft" label="staging: whole pipeline, before release" labelSize="sm" show={s >= 6} delay={0.4} />
      <Box x={660} y={420} w={560} h={70} tone="info" fill="soft" label="data tests: real output, every run" labelSize="sm" show={s >= 6} delay={0.2} />
      <Box x={660} y={510} w={560} h={70} tone="accent" fill="soft" label="unit tests: each transform, every change" labelSize="sm" show={s >= 6} />
    </>
  );
}

export default defineChapter({
  title: 'Three layers of tests',
  steps: [
    {
      caption: 'A pipeline breaks in two ways: **the code is wrong**, or **the data changes** under it. Testing covers both in three layers, shaped like a pyramid.',
      duration: 8000,
    },
    {
      caption: 'Bottom layer: a **unit test** runs one transform on tiny hand-made input. `net_amount(100, None)` should be 100, but `gross - refund` crashes on a missing refund. The test fails.',
      duration: 10000,
    },
    {
      caption: 'Fix the line to `gross - (refund or 0)` and the test passes. Unit tests are cheap and fast, so you write many and run them on every code change.',
      duration: 8500,
    },
    {
      caption: 'Middle layer: **data tests** check the real output after every run: `order_id` unique, `net_amount` never null, row count close to yesterday. A failure stops the run before the data is published.',
      duration: 10000,
    },
    {
      caption: 'Upstream starts sending every order twice. The code did not change, so every unit test still passes: their inputs are hand-made. Only the **data tests** fail, and the bad data never reaches users.',
      duration: 11000,
      checkpoint: {
        prompt: 'Upstream starts sending every order twice. Your code is unchanged. Which tests catch it?',
        options: ['The unit tests', 'The data tests', 'Neither: nothing in the pipeline changed'],
        answer: 1,
        explanation: 'Unit tests run on fixed hand-made inputs, so they still pass. Data tests look at the real output, where the duplicates are.',
      },
    },
    {
      caption: 'Top layer: a **staging environment** is a separate copy of production. The whole pipeline runs there before release, and it catches what lives *between* steps: here, load expects a column that transform renamed.',
      duration: 11000,
    },
    {
      caption: 'The interview answer: unit tests for each transform, data tests on every run because data changes even when code does not, and a staging run of the whole pipeline before release.',
      duration: 9000,
    },
  ],
  Scene,
});

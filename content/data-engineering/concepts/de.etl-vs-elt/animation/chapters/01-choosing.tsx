'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   questions ink · ETL outcome warning · ELT outcome accent
 *   the dataset being routed info · sensitive data danger
 */

const QX = 290;
const QS = [
  { y: 220, text: 'Sensitive fields that must be masked before loading?' },
  { y: 350, text: 'Target too small or too costly to transform in?' },
  { y: 480, text: 'Work that is not SQL: images, documents, complex code?' },
];
const ELT: Point = [QX, 620];
const ETL_BOX = { x: 810, y: 350, w: 300, h: 340 };
const ETL_IN = ETL_BOX.x - ETL_BOX.w / 2;

type Scenario = { name: string; exit: number; tone: Tone };
/** exit = index of the question answered "yes"; 3 = none, so ELT. */
const SCEN: Record<number, Scenario> = {
  1: { name: 'click events → cloud warehouse', exit: 3, tone: 'info' },
  2: { name: 'customer records with card numbers', exit: 0, tone: 'danger' },
  3: { name: 'nightly feed into a small CRM', exit: 1, tone: 'info' },
};

function route(exit: number): Point[] {
  const start: Point = [QX, 150];
  if (exit === 3) return [start, [QX, ELT[1] - 20]];
  const y = QS[exit]!.y;
  return [start, [QX, y], [ETL_IN + 30, y]];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 3;
  const sc = SCEN[s];
  const lit = (exit: number) => sc !== undefined && sc.exit === exit;

  return (
    <>
      <SceneTitle sub="the only difference is where the transform runs">ETL or ELT?</SceneTitle>

      {/* the three questions */}
      {QS.map((q, i) => {
        const passed = sc !== undefined && sc.exit >= i;
        return (
          <Box key={i} x={QX} y={q.y} w={480} h={96} tone={lit(i) ? 'warning' : passed ? 'ink' : 'muted'} fill="surface" glow={lit(i)} glowTone="warning" show={flow} delay={s === 0 ? i * 0.2 : 0}>
            <Label size="sm" wrap={440} tone={passed || s === 0 ? 'ink' : 'muted'}>
              {q.text}
            </Label>
          </Box>
        );
      })}
      {QS.map((q, i) => (
        <Arrow key={`yes${i}`} from={[QX + 240, q.y]} to={[ETL_IN, q.y]} trim={[4, 6]} tone={lit(i) ? 'warning' : 'faint'} label="yes" labelSize="xs" labelOffset={-18} show={flow} delay={s === 0 ? 0.6 : 0} />
      ))}
      {[...QS.map((q) => q.y), ELT[1]].slice(0, -1).map((y, i, ys) => (
        <Arrow key={`no${i}`} from={[QX, y + 48]} to={[QX, i === ys.length - 1 ? ELT[1] - 40 : QS[i + 1]!.y - 48]} trim={2} tone={sc?.exit === 3 ? 'accent' : 'faint'} label="no" labelSize="xs" labelOffset={-26} show={flow} delay={s === 0 ? 0.6 : 0} />
      ))}

      {/* outcomes */}
      <Box x={ETL_BOX.x} y={ETL_BOX.y} w={ETL_BOX.w} h={ETL_BOX.h} tone="warning" fill="soft" glow={sc !== undefined && sc.exit < 3} glowTone="warning" show={flow} delay={s === 0 ? 0.4 : 0}>
        <Label y={-120} size="md" weight={650} tone="warning">ETL</Label>
        <Label y={-75} size="sm" tone="muted" wrap={260}>transform before load</Label>
      </Box>
      <Box x={ELT[0]} y={ELT[1]} w={480} h={80} label="ELT: load raw, transform in warehouse" labelSize="sm" tone="accent" fill="soft" glow={sc?.exit === 3} show={flow} delay={s === 0 ? 0.8 : 0} />

      {/* the dataset being routed */}
      {sc && <Travel key={`go${s}`} path={route(sc.exit)} label="data" tone={sc.tone} absorb delay={0.5} duration={sc.exit === 3 ? 2.2 : 1.6} />}
      <Label x={ETL_BOX.x} y={ETL_BOX.y + 230} size="sm" tone={sc?.tone ?? 'ink'} wrap={300} show={!!sc} delay={0.1}>
        {sc?.name ?? ''}
      </Label>
      <Label x={ETL_BOX.x} y={ETL_BOX.y + 10} size="sm" tone="danger" wrap={250} show={s === 2} delay={2}>
        mask card numbers before they land
      </Label>
      <Label x={ETL_BOX.x} y={ETL_BOX.y + 10} size="sm" tone="warning" wrap={250} show={s === 3} delay={2}>
        the CRM has no spare compute
      </Label>

      {/* hybrid: what most teams do */}
      {[
        { x: 120, label: 'extract', tone: 'ink' as Tone },
        { x: 370, label: 'mask, fix types', tone: 'warning' as Tone },
        { x: 620, label: 'load raw', tone: 'ink' as Tone },
        { x: 870, label: 'SQL models', tone: 'accent' as Tone },
      ].map((b, i) => (
        <Box key={b.label} x={b.x} y={320} w={210} h={80} label={b.label} labelSize="sm" tone={b.tone} fill={b.tone === 'ink' ? 'surface' : 'soft'} show={s === 4} delay={i * 0.25} />
      ))}
      {[120, 370, 620].map((x, i) => (
        <Arrow key={`h${x}`} from={[x, 320]} to={[x + 250, 320]} trim={[106, 108]} tone="faint" show={s === 4} delay={0.2 + i * 0.25} />
      ))}
      {s === 4 && <Travel key="hy" path={[[120, 380], [870, 380]]} label="rows" tone="info" absorb delay={1.2} duration={2.4} />}
      <Label x={370} y={420} size="sm" tone="warning" show={s === 4} delay={1}>
        small T before load
      </Label>
      <Label x={870} y={420} size="sm" tone="accent" show={s === 4} delay={1.2}>
        big T after load
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 4} delay={1.6}>
        Still called ELT, because the business logic lives in the warehouse.
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['situation', 'choose']}
        colW={[600, 280]}
        rowH={64}
        rows={[
          ['big warehouse, SQL transforms', 'ELT'],
          ['sensitive fields must not land', 'ETL (mask first)'],
          ['target cannot transform', 'ETL'],
          ['work is not SQL', 'ETL'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'warning', 2: 'warning', 3: 'warning' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Choosing where the T runs',
  steps: [
    { caption: 'ETL and ELT do the same jobs; only the place of the **transform** differs. Three questions decide it. Any "yes" means part of the transform must happen **before** loading.', duration: 9500 },
    { caption: 'Click events going into a cloud warehouse: nothing sensitive, the warehouse has plenty of compute, and the cleaning is plain SQL. Three "no"s: **ELT**. Load raw, transform inside.', duration: 10500 },
    {
      caption: 'Customer records with card numbers: the first question is "yes". Card numbers must be **masked** (hidden or replaced) before they reach a table many people can query, so that part is **ETL**.',
      duration: 11000,
      checkpoint: {
        prompt: 'Customer records include full card numbers, and many analysts can query the warehouse. Where must the masking happen?',
        options: ['After loading, with SQL in the warehouse', 'Before loading, in the pipeline (ETL)', 'Nowhere: analysts can be trusted'],
        answer: 1,
        explanation: 'Once raw card numbers land, anyone with access could read them. Sensitive fields are masked before they are loaded.',
      },
    },
    { caption: 'A nightly feed into a small CRM (customer relationship management) database: nothing sensitive, but the target has no spare compute for transforms. So transform first, then load: **ETL**.', duration: 10000 },
    { caption: 'Most teams do **both**: a small transform on the way in (mask sensitive fields, fix types), then load raw, then the big business transforms as SQL in the warehouse.', duration: 10000 },
    { caption: 'The interview answer: default to ELT with a strong warehouse and SQL transforms. Use ETL where sensitive data must not land, the target cannot transform, or the work is not SQL. Most pipelines mix both.', duration: 10000 },
  ],
  Scene,
});

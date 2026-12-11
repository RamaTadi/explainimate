'use client';
import { BarChart, Box, Label, LineChart, Place, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Bar } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   classic models (logistic, boosted trees) info · deep nets success · data muted
 * Colour says WHO; brightness says WHERE TO LOOK.
 * All scores are ILLUSTRATIVE typical patterns, not benchmark results.
 * Data-size curves: classic 0.6 + 0.25(1 − e^(−x/2)); deep net 0.3 + 0.65(1 − e^(−x/5)); they cross near x ≈ 9.
 */

const pct = (v: number) => `${Math.round(v * 100)}%`;
const TAB: Bar[] = [
  { label: 'logistic', value: 0.8, tone: 'info' },
  { label: 'boosting', value: 0.88, tone: 'info' },
  { label: 'deep net', value: 0.85, tone: 'success' },
];
const IMG: Bar[] = [
  { label: 'logistic', value: 0.4, tone: 'info' },
  { label: 'boosting', value: 0.55, tone: 'info' },
  { label: 'deep net', value: 0.95, tone: 'success' },
];
const curve = (f: (x: number) => number) => Array.from({ length: 29 }, (_, i) => [i / 2, f(i / 2)] as [number, number]);
const CLASSIC = curve((x) => 0.6 + 0.25 * (1 - Math.exp(-x / 2)));
const DEEP = curve((x) => 0.3 + 0.65 * (1 - Math.exp(-x / 5)));
const PIX = ['0011100', '0100010', '1011101', '1000001', '0111110'];

const FACTORS = ['interpretability: can you explain it?', 'latency and cost: CPU in microseconds or a GPU?', 'effort: how much tuning?'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bars = s >= 1 && s <= 2;
  return (
    <>
      <SceneTitle sub="the data decides, not fashion">Classic ML vs deep learning</SceneTitle>

      <Place show={s <= 2}>
        <Swimlane x={30} y={130} w={460} h={570} title="tabular data" sub="rows and named columns" tone="info" active={s === 1} dim={s === 2} />
        <Swimlane x={510} y={130} w={460} h={570} title="images, audio, text" sub="raw pixels, samples, characters" tone="success" active={s === 2} dim={s === 1} />
        <Table columns={['age', 'income', 'buys']} rows={[[34, '52k', 'yes'], [51, '38k', 'no'], [27, '61k', 'yes']]} x={80} y={240} colW={[110, 130, 110]} rowH={42} />
        {PIX.flatMap((row, r) =>
          row.split('').map((ch, col) => (
            <Box key={`${r}-${col}`} x={650 + col * 28} y={270 + r * 28} w={24} h={24} radius={3} tone={ch === '1' ? 'ink' : 'faint'} fill={ch === '1' ? 'solid' : 'none'} strokeWidth="hair" />
          )),
        )}
        <Label x={740} y={448} size="xs" tone="faint" show={s === 0}>
          one pixel alone means almost nothing
        </Label>
        <Label x={260} y={448} size="xs" tone="faint" show={s === 0}>
          each column already means something
        </Label>
        <BarChart bars={TAB} x={90} y={500} w={340} h={140} max={1} format={pct} show={bars} />
        <BarChart bars={IMG} x={570} y={500} w={340} h={140} max={1} format={pct} show={s === 2} />
        <Label x={740} y={448} size="xs" tone="success" show={s === 2} delay={0.6}>
          deep nets learn edges → shapes → objects
        </Label>
        <Label x={260} y={448} size="xs" tone="info" show={s >= 1} delay={0.6}>
          boosted trees: top score, less data and tuning
        </Label>
      </Place>

      <Place show={s === 3}>
        <Swimlane x={30} y={130} w={940} h={570} title="score vs amount of unstructured data (illustrative)" tone="muted" />
        <LineChart series={[{ id: 'classic', points: CLASSIC, tone: 'info', label: 'classic' }, { id: 'deep', points: DEEP, tone: 'success', label: 'deep net' }]} x={130} y={230} w={640} h={380} xDomain={[0, 14]} yDomain={[0.2, 1]} xLabel="more data →" yLabel="score" />
        <Label x={250} y={650} size="sm" tone="info">
          small data: classic wins
        </Label>
        <Label x={650} y={650} size="sm" tone="success">
          lots of data: deep nets keep climbing
        </Label>
      </Place>

      <Place show={s === 4}>
        {FACTORS.map((f, i) => (
          <Box key={f} x={500} y={250 + i * 110} w={760} h={80} label={f} labelSize="sm" tone="ink" fill="surface" delay={i * 0.3} />
        ))}
        <Label x={500} y={620} size="sm" tone="accent" delay={1}>
          start with a baseline; pick the simplest model that meets the goal
        </Label>
      </Place>

      <Place show={s >= 5}>
        <Swimlane x={30} y={150} w={460} h={450} title="tables" tone="info" active />
        <Swimlane x={510} y={150} w={460} h={450} title="images, audio, text" tone="success" active />
        {['baseline: logistic regression', 'then: gradient boosting', 'deep net: only with lots of data'].map((t, i) => (
          <Label key={t} x={260} y={290 + i * 90} size="sm" tone="ink" wrap={400} delay={i * 0.2}>
            {t}
          </Label>
        ))}
        {['start: a pretrained deep net', 'fine-tune on your data', 'classic: only with hand-made features'].map((t, i) => (
          <Label key={t} x={740} y={290 + i * 90} size="sm" tone="ink" wrap={400} delay={i * 0.2 + 0.3}>
            {t}
          </Label>
        ))}
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Tables vs pixels',
  steps: [
    { caption: 'Two kinds of data. **Tabular**: rows and named columns, where each column already means something. **Unstructured**: images, audio, text, where one pixel or one letter alone means almost nothing.', duration: 10500 },
    { caption: 'On a typical table, **gradient-boosted trees** usually come out on top (illustrative scores). Trees handle mixed scales, categories and missing values with little preparation, and need modest data. A deep net needs more data, tuning and compute just to catch up.', duration: 13000 },
    {
      caption: 'On **raw images** the picture flips. The useful features are patterns of many pixels: edges, shapes, objects. Classic models need humans to design those features. **Deep nets learn them**, layer by layer.',
      checkpoint: {
        prompt: 'You must classify raw photos, with lots of labelled examples. Which kind of model usually wins?',
        options: ['Gradient-boosted trees on the raw pixels', 'A deep neural network', 'Logistic regression on the raw pixels'],
        answer: 1,
        explanation: 'Single pixels carry little meaning; deep nets learn the useful features (edges, shapes, objects) from the raw pixels, and keep improving with more data.',
      },
      duration: 11000,
    },
    { caption: 'Data size matters too. With little data, simple models are hard to beat and deep nets overfit. With lots of unstructured data, deep nets **keep climbing** while classic models level off. For small image or text datasets, fine-tuning a pretrained net helps.', duration: 12500 },
    { caption: 'Then practical factors: can you explain the model to the business or a regulator? Must it answer in microseconds on a CPU? How much tuning can you afford? Simpler models often win these.', duration: 10000 },
    { caption: 'Interview answer: on tabular data, gradient-boosted trees usually match or beat deep nets with less data, tuning and compute. On images, audio and text, deep nets win because they learn the features. Start with a baseline, and weigh interpretability, latency and cost.', duration: 12500 },
  ],
  Scene,
});

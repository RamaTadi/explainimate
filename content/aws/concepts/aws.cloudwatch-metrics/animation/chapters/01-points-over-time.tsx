'use client';
import { Arrow, Box, Cells, CodeBlock, Label, LineChart, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   EC2 instance ink · CloudWatch accent · data points in flight warning · CPU metric accent
 *   what AWS can see from outside success · what only the OS sees (memory) danger · custom metric info
 * All values are illustrative; Average 40 / Maximum 95 computed from 20 25 95 30 30.
 */

const CPU: [number, number][] = [
  [1, 30],
  [2, 42],
  [3, 38],
  [4, 55],
  [5, 47],
  [6, 52],
];
const ORDERS: [number, number][] = [
  [1, 10],
  [2, 14],
  [3, 22],
  [4, 18],
  [5, 26],
  [6, 31],
];
const SAMPLES = [20, 25, 95, 30, 30];
const CODE = 'cw.put_metric_data(\n  Namespace="Shop",\n  MetricData=[{\n    "MetricName": "OrdersPlaced",\n    "Value": 1}])';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 2 || s === 5;
  const inside = s === 3 || s === 4;

  return (
    <>
      <SceneTitle sub="a named series of (time, value) points">CloudWatch metrics</SceneTitle>

      {/* instance → CloudWatch → graph */}
      <NetNode kind="server" x={100} y={300} size={80} label="EC2 web-1" show={flow} />
      <NetNode kind="cloud" x={300} y={300} size={90} tone="accent" label="CloudWatch" show={flow} />
      <Arrow from={[145, 300]} to={[250, 300]} tone="muted" show={flow} />
      {s === 0 &&
        [0, 1, 2].map((k) => <Travel key={`p${k}`} path={[[145, 300], [250, 300]]} label="point" size="xs" tone="warning" absorb delay={0.3 + k * 1.1} duration={0.9} />)}
      <LineChart
        x={430}
        y={190}
        w={440}
        h={220}
        xDomain={[1, 6]}
        yDomain={[0, 100]}
        yLabel="CPUUtilization %"
        xLabel="one point every 5 minutes"
        series={[
          { id: 'cpu', points: CPU, tone: 'accent', label: s === 5 ? 'CPU' : undefined },
          ...(s === 5 ? [{ id: 'orders', points: ORDERS, tone: 'info' as const, label: 'orders' }] : []),
        ]}
        show={flow}
      />

      {/* identity */}
      <CodeBlock x={60} y={470} w={560} lang="text" lineNumbers={false} size="sm" title="what names this metric" code={'namespace:  AWS/EC2\nname:       CPUUtilization\ndimension:  InstanceId = i-0abc'} highlight={s === 1 ? [1, 2, 3] : []} show={s === 1} />
      <Label x={800} y={560} size="xs" tone="accent" show={s === 1} delay={1} wrap={300}>
        another instance ID = another metric, another line
      </Label>

      {/* statistics */}
      <Cells x={110} y={560} values={SAMPLES} highlight={{ 2: 'danger' }} indices={false} label="values in one period (illustrative)" show={s === 2} />
      <Label x={690} y={530} size="md" mono show={s === 2} delay={0.8}>
        Average = 40
      </Label>
      <Label x={690} y={600} size="md" mono tone="danger" show={s === 2} delay={1.6}>
        Maximum = 95
      </Label>
      <Label x={900} y={565} size="xs" tone="muted" show={s === 2} delay={2.2} wrap={160}>
        the average hides the spike
      </Label>

      {/* inside vs outside the instance */}
      <Box x={500} y={430} w={420} h={340} fill="soft" tone="ink" tag="EC2 instance" show={inside} />
      <Box x={500} y={480} w={300} h={110} fill="surface" dashed tone="danger" label="operating system" sub="memory used: ?" show={inside} />
      {['CPU', 'network', 'disk'].map((t, i) => (
        <Label key={t} x={180} y={330 + i * 70} size="sm" tone="success" show={inside} delay={0.4 + i * 0.2}>
          {t}
        </Label>
      ))}
      {['CPU', 'network', 'disk'].map((t, i) => (
        <Arrow key={`o${t}`} from={[290, 330 + i * 70]} to={[230, 330 + i * 70]} tone="success" show={inside} delay={0.4 + i * 0.2} />
      ))}
      <Label x={180} y={260} size="xs" tone="success" show={inside}>
        seen from outside
      </Label>
      <Box x={500} y={620} w={300} h={56} label="CloudWatch agent" labelSize="sm" tone="info" fill="soft" glow glowTone="info" show={s === 4} delay={0.6} />
      {s === 4 && <Travel key="mem" path={[[650, 620], [840, 620], [840, 300]]} label="memory %" size="xs" tone="info" delay={1.4} duration={1.8} />}
      <Label x={840} y={260} size="xs" tone="info" show={s === 4} delay={3}>
        custom metric
      </Label>

      {/* custom metric code */}
      <CodeBlock x={60} y={470} w={560} size="xs" lineH={36} code={CODE} highlight={[2, 4]} show={s === 5} />
      <Label x={800} y={560} size="xs" tone="info" show={s === 5} delay={1.2} wrap={300}>
        your own namespace and name: graph and alarm on it like any metric
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 6} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 6} delay={0.2}>
        A metric = time-ordered (time, value) points named by namespace, name and dimensions. Summarise periods with a statistic. Memory and business numbers come in as custom metrics.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Points over time',
  steps: [
    { caption: 'An EC2 instance reports its CPU use to **CloudWatch**, AWS\'s monitoring service, every 5 minutes (every minute with detailed monitoring). Each report is a **data point**: a time and a value.', duration: 11500 },
    { caption: 'The series of points is a **metric**. Three parts name it: a **namespace** (a group, `AWS/EC2`), a metric name (`CPUUtilization`) and **dimensions** that say which thing is measured (`InstanceId`).', duration: 12500 },
    { caption: 'Graphs and alarms reduce each period to one number with a **statistic**. For these values the Average is 40 but the Maximum is 95: the average hides the spike, so pick the statistic on purpose.', duration: 12500 },
    {
      caption: 'Which numbers can AWS report about an instance without your help? Look at where AWS stands: **outside** the instance.',
      duration: 9000,
      checkpoint: {
        prompt: 'Is memory usage one of the metrics EC2 publishes by default?',
        options: ['Yes, like CPU', 'No: memory use is only visible inside the operating system', 'Only for large instances'],
        answer: 1,
        explanation: 'AWS sees CPU time, network and disk traffic from outside. How memory is used is known only to the operating system inside the instance.',
      },
    },
    { caption: 'So memory is **not** a default metric. The **CloudWatch agent**, a small program installed on the instance, reads memory from the operating system and sends it in as a **custom metric**.', duration: 12000 },
    { caption: 'Your app can publish its own **custom metrics** too, such as orders placed, with one API call. They appear next to the built-in ones and work in graphs and alarms.', duration: 11000 },
    { caption: 'The interview answer: a CloudWatch metric is a time series of points named by namespace, name and dimensions. AWS services publish their own; statistics summarise each period. Memory is missing for EC2 because AWS sees from outside, so use the agent or custom metrics.', duration: 14000 },
  ],
  Scene,
});

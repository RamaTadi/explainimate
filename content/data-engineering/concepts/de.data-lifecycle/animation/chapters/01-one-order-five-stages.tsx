'use client';
import { Arrow, Box, Brace, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type NetKind, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   generation (source apps, not ours) info · stages the data engineer owns accent
 *   storage underneath ink · the order in flight warning · users success · a breaking change danger
 */

const STAGES = [
  { id: 'gen', title: 'generate', x: 110, chip: 'order 1001' },
  { id: 'ing', title: 'ingest', x: 305, chip: 'copied' },
  { id: 'sto', title: 'store', x: 500, chip: 'raw table' },
  { id: 'tra', title: 'transform', x: 695, chip: 'Pune 50.50' },
  { id: 'ser', title: 'serve', x: 890, chip: 'dashboard' },
];
const Y = 330;
const W = 165;

const DETAIL: Record<number, string> = {
  1: 'the shop app writes: order 1001, Pune, 25.00',
  2: 'a pipeline copies new orders into the platform',
  3: 'kept raw first, then as clean tables (lake or warehouse)',
  4: 'cleaned, joined with customers, summed per city per day',
};

const USERS: { kind: NetKind; label: string; x: number }[] = [
  { kind: 'user', label: 'analyst', x: 640 },
  { kind: 'cpu', label: 'ML model', x: 770 },
  { kind: 'client', label: 'app', x: 900 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const broken = s === 6;
  const lit = (i: number) => (s >= 1 && s <= 5 ? i + 1 === s : false);
  const tone = (i: number): Tone => (i === 0 ? 'info' : 'accent');

  return (
    <>
      <SceneTitle sub="the path every piece of data takes">The data lifecycle</SceneTitle>

      {STAGES.map((st, i) => (
        <Box
          key={st.id}
          x={st.x}
          y={Y}
          w={W}
          h={100}
          label={st.title}
          labelSize="sm"
          tone={broken && i >= 3 ? 'danger' : tone(i)}
          fill={lit(i) || (broken && i === 4) ? 'soft' : 'surface'}
          glow={lit(i) || (broken && i === 4)}
          glowTone={broken ? 'danger' : tone(i)}
          delay={s === 0 ? i * 0.15 : 0}
        />
      ))}
      {STAGES.slice(1).map((st, i) => (
        <Arrow key={`a-${st.id}`} from={[STAGES[i]!.x, Y]} to={[st.x, Y]} trim={W / 2 + 4} tone="faint" show={s <= 7} delay={s === 0 ? 0.8 : 0} />
      ))}

      {/* the order travels one stage per step */}
      {STAGES.slice(1).map((st, i) => (
        <Travel key={`t-${st.id}`} path={[[STAGES[i]!.x + 40, Y - 72], [st.x, Y - 72]]} label={st.chip} size="xs" tone="warning" show={s === i + 2} delay={0.2} duration={1.1} />
      ))}
      <Box x={110} y={Y - 72} w={150} h={34} mono labelSize="xs" label="order 1001" tone="warning" fill="soft" show={s === 1} delay={0.4} />

      {/* who owns what */}
      <Label x={110} y={Y + 80} size="xs" tone="info" wrap={170} show={s === 1} delay={0.8}>owned by app teams</Label>
      <Brace x1={STAGES[1]!.x - W / 2} x2={STAGES[4]!.x + W / 2} y={Y + 60} label="the data engineer builds these" tone="accent" show={s === 2 || s === 7} delay={1.2} />

      {/* storage underneath everything */}
      <Box x={500} y={530} w={945} h={60} tone="ink" fill="soft" label="storage: data is kept before and after every step" labelSize="sm" show={s === 3 || s === 7} delay={0.5} />
      {STAGES.map((st) => (
        <Arrow key={`st-${st.id}`} from={[st.x, Y + 52]} to={[st.x, 498]} tone="faint" head="both" show={s === 3} delay={0.9} />
      ))}

      <Label x={500} y={650} size="sm" tone="muted" wrap={880} show={!!DETAIL[s]} delay={0.6}>{DETAIL[s] ?? ''}</Label>

      {/* step 5: serving to users */}
      {USERS.map((u, i) => (
        <NetNode key={u.label} kind={u.kind} x={u.x} y={560} size={70} label={u.label} tone="success" glow={s === 5} show={s === 5} delay={1 + i * 0.15} />
      ))}
      {USERS.map((u, i) => (
        <Travel key={`u-${u.label}`} path={[[890, Y + 52], [u.x, 515]]} tone="warning" w={26} h={26} absorb show={s === 5} delay={1.4 + i * 0.2} duration={0.8} />
      ))}
      <Label x={290} y={560} size="sm" tone="muted" wrap={420} show={s === 5} delay={0.6}>analysts read dashboards or query with SQL; models and apps read it too</Label>

      {/* step 6: a change at generation surfaces at serving */}
      <Box x={110} y={Y - 80} w={180} h={40} mono labelSize="xs" label="city -> town" tone="danger" fill="soft" show={broken} delay={0.2} />
      <Travel path={[[110, Y + 70], [500, Y + 70], [890, Y + 70]]} label="no city" size="xs" tone="danger" show={broken} delay={0.6} duration={2} />
      <Box x={870} y={Y + 150} w={200} h={50} label="empty cities" labelSize="sm" tone="danger" fill="soft" show={broken} delay={2.7} />
      <Label x={350} y={560} size="sm" tone="muted" wrap={560} show={broken} delay={1.2}>nothing breaks where the change was made; users notice at serving</Label>
    </>
  );
}

export default defineChapter({
  title: 'One order, five stages',
  steps: [
    { caption: 'Every piece of data takes the same path: **generate, ingest, store, transform, serve**. Follow one customer order through all five.', duration: 7500 },
    { caption: '**Generate**: the customer checks out and the shop app writes a row to its own database. Application teams own these source systems, not the data engineer.', duration: 9000 },
    { caption: '**Ingest**: a pipeline copies the new orders out of the source and into the data platform, on a schedule or continuously. From here on, the data engineer builds every stage.', duration: 9500 },
    { caption: '**Store**: the order is kept in a lake or warehouse, raw first and later as clean tables. Storage sits **underneath** every stage, because data is stored before and after each step.', duration: 10000 },
    { caption: '**Transform**: raw orders are cleaned, joined with the customers table and summed into something useful: revenue per city per day. Pune on 5 January: 50.50.', duration: 9500 },
    { caption: '**Serve**: the result is delivered to its users. Analysts read it in a dashboard or query it with SQL; models and apps read it too.', duration: 8500 },
    {
      caption: 'Problems flow **downstream**. The rename breaks nothing in the shop app. The transform finds no `city` column, and people first notice at **serving**, when the dashboard shows empty cities.',
      duration: 10500,
      checkpoint: {
        prompt: 'The app team renames the `city` column to `town` at generation. Where will people first notice a problem?',
        options: ['At generation, in the shop app', 'At serving, in the dashboard'],
        answer: 1,
        explanation: 'The app keeps working. The break travels downstream and becomes visible where data is used: the dashboard shows blanks.',
      },
    },
    { caption: 'The interview answer: generate, ingest, store, transform, serve. Source apps generate the data; the data engineer ingests, stores, transforms and serves it, with storage underneath every stage.', duration: 10000 },
  ],
  Scene,
});

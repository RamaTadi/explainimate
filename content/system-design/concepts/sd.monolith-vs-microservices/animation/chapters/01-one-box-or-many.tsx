'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   monolith accent · microservices info · databases success
 *   calls in flight warning · a changed or scaled part glows in its own tone · failures danger
 * Call speeds are illustrative: only "in-process is much faster than the network" matters.
 */

const MODS = [
  { id: 'users', x: 170, y: 340 },
  { id: 'catalog', x: 330, y: 340 },
  { id: 'orders', x: 170, y: 450 },
  { id: 'payments', x: 330, y: 450 },
];
const SVCS = [
  { id: 'users', x: 620, y: 300 },
  { id: 'catalog', x: 850, y: 300 },
  { id: 'orders', x: 620, y: 480 },
  { id: 'payments', x: 850, y: 480 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const micro = s >= 1 && lanes;
  const fail = s === 5;
  const svcTone = (id: string): Tone => {
    if (fail) return id === 'orders' || id === 'payments' ? 'info' : 'muted';
    if (s === 3) return id === 'payments' ? 'info' : 'muted';
    if (s === 4) return id === 'catalog' ? 'info' : 'muted';
    if (s === 2) return id === 'orders' || id === 'payments' ? 'info' : 'muted';
    return 'info';
  };

  return (
    <>
      <SceneTitle sub="one deployable, or many services on a network">Monolith vs microservices</SceneTitle>

      <Swimlane x={40} y={150} w={420} h={530} title="monolith" sub="one deployable" tone="accent" active={s === 0 || s === 3 || s === 4} show={lanes} />
      <Swimlane x={500} y={150} w={460} h={530} title="microservices" sub="many deployables" tone="info" active={micro} dim={s === 0} show={lanes} delay={0.2} />

      {/* the monolith */}
      <Box x={250} y={400} w={360} h={260} tone="accent" fill="soft" tag={s >= 3 ? 'shop-app v2' : 'shop-app'} glow={s === 3 || s === 4} glowTone="accent" delay={s === 3 ? 1.4 : 0} show={lanes} />
      {MODS.map((m) => (
        <Box key={m.id} x={m.x} y={m.y} w={150} h={70} label={m.id} mono labelSize="sm" tone={s === 3 && m.id === 'payments' ? 'warning' : 'ink'} fill="surface" show={lanes} />
      ))}
      <Arrow from={[250, 532]} to={[250, 568]} tone="faint" head="both" show={lanes} />
      <NetNode kind="db" x={250} y={605} size={64} tone="success" show={lanes} />
      <Label x={380} y={605} size="xs" tone="success" show={s === 0 || s === 1}>
        one database
      </Label>

      {/* the microservices */}
      {s === 4 && <Box key="cat-3" x={826} y={276} w={170} h={70} tone="info" fill="surface" show delay={0.6} />}
      {s === 4 && <Box key="cat-2" x={838} y={288} w={170} h={70} tone="info" fill="surface" show delay={0.4} />}
      {SVCS.map((m) => (
        <Box key={m.id} x={m.x} y={m.y} w={170} h={70} label={m.id} sub={s === 3 && m.id === 'payments' ? 'v2' : s === 4 && m.id === 'catalog' ? '× 3 copies' : 'own database'} mono labelSize="sm" tone={svcTone(m.id)} fill="soft" glow={(s === 3 && m.id === 'payments') || (s === 4 && m.id === 'catalog')} glowTone="info" show={micro} delay={0.3 + SVCS.indexOf(m) * 0.2} />
      ))}
      <Arrow from={[707, 480]} to={[763, 480]} tone={fail ? 'danger' : 'faint'} dashed={fail} show={micro} delay={1.2} />
      <Arrow from={[620, 443]} to={[620, 337]} tone="faint" show={micro} delay={1.3} />
      <Arrow from={[680, 443]} to={[790, 337]} tone="faint" show={micro} delay={1.4} />
      <Label x={730} y={600} size="xs" tone="muted" show={s === 1} delay={1.6}>
        calls travel over the network
      </Label>

      {/* step 2: a function call vs a network call */}
      {s === 2 && <Travel key="fn" path={[[245, 450], [255, 450]]} label="call" size="xs" duration={0.4} delay={0.6} absorb />}
      {s === 2 && <Travel key="net" path={[[705, 480], [765, 480]]} label="HTTP" size="xs" duration={2.2} delay={0.6} absorb />}
      <Label x={370} y={600} size="xs" tone="accent" show={s === 2} delay={0.4}>
        function call
      </Label>
      <Label x={730} y={600} size="xs" tone="info" show={s === 2} delay={0.4}>
        network call: slower, can fail
      </Label>

      {/* step 3-4 notes */}
      <Label x={730} y={600} size="xs" tone="info" show={s === 3} delay={0.8}>
        only payments is redeployed
      </Label>
      <Label x={730} y={600} size="xs" tone="info" show={s === 4} delay={0.8}>
        only the busy service is copied
      </Label>
      <Label x={370} y={600} size="xs" tone="accent" show={s === 4} delay={0.8}>
        copy all of it
      </Label>

      {/* step 5: the costs */}
      <Label x={735} y={530} size="xs" tone="danger" show={fail} delay={0.4}>
        timeout?
      </Label>
      <Label x={730} y={590} size="xs" tone="danger" show={fail} delay={1}>
        no join or transaction across databases
      </Label>
      <Label x={730} y={630} size="xs" tone="danger" show={fail} delay={1.6}>
        4 deploys, 4 dashboards, 4 logs
      </Label>

      <Table
        x={60}
        y={180}
        columns={['microservices gain', 'microservices cost']}
        colW={[440, 440]}
        rowH={62}
        rows={[
          ['independent deploys', 'network calls can fail'],
          ['independent scaling', 'data split: no joins'],
          ['fault isolation', 'no single transaction'],
          ['team ownership', 'much more to operate'],
        ]}
        highlightCols={{ 0: 'info', 1: 'danger' }}
        show={s === 6}
      />

      <Table
        x={60}
        y={180}
        columns={['start with a monolith when', 'split out a service when']}
        colW={[440, 440]}
        rowH={62}
        rows={[
          ['the team is small', 'teams block each other'],
          ['the product is new', 'one part needs its own scale'],
          ['boundaries still move', 'boundaries are stable'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 7}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Microservices trade simplicity for independent deploys, scaling and fault isolation. Start with a monolith; split when a real need appears.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One box or many',
  steps: [
    { caption: 'On the left, a **monolith**: the shop\'s modules built and deployed as one unit, with one database.', duration: 8000 },
    { caption: 'On the right, the same shop as **microservices**: each module becomes its own service, deployed on its own, with its own database. Services talk to each other over the network.', duration: 11000 },
    { caption: 'In the monolith, orders calls payments with a **function call** inside one process. In microservices, the same call is an HTTP request over the network: much slower, and it can fail.', duration: 11000 },
    { caption: 'Payments ships a fix. In the monolith the whole app is rebuilt and restarted; with microservices only the payments service is **deployed independently**.', duration: 10500 },
    { caption: 'The catalog gets busy. The monolith can only copy the whole app; microservices **scale independently**, running three copies of just the catalog.', duration: 10000 },
    { caption: 'The costs: a network call can **time out**; each service owns its data, so there are no joins or single transactions across services; and there are many more deploys, dashboards and logs to run.', duration: 12000 },
    { caption: 'Gains: independent deploys, independent scaling, fault isolation, team ownership. Costs: failing network calls, split data, no shared transaction, much more to operate.', duration: 11000 },
    {
      caption: 'So **start with a monolith** when the team is small, the product new and its boundaries still moving. Split out a service when a real pain appears, such as teams blocking each other.',
      duration: 11500,
      checkpoint: {
        prompt: 'Three developers are building a brand-new product. Monolith or microservices?',
        options: ['Microservices, to be ready for scale', 'A monolith with clear modules'],
        answer: 1,
        explanation: 'A small team with moving boundaries would pay every cost of microservices without needing their benefits. A modular monolith keeps the option to split later.',
      },
    },
    { caption: 'The interview answer: microservices give independent deploys, scaling and fault isolation at the cost of network failures, split data and operational overhead. Start with a monolith and split when a concrete need appears.', duration: 11000 },
  ],
  Scene,
});

'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   warehouse accent · sales mart info · finance mart success
 *   copies in flight warning · source system ink · disagreement danger
 */

const TABLES = ['orders', 'customers', 'products', 'targets', 'payments', 'invoices', 'costs', 'refunds', 'web_events', 'sessions', 'inventory', 'suppliers'];
const SALES = ['orders', 'customers', 'products', 'targets'];
const FIN = ['payments', 'invoices', 'costs', 'refunds'];
const tx = (i: number) => 130 + (i % 3) * 170;
const ty = (i: number) => 255 + Math.floor(i / 3) * 72;
const WH = { x: 40, y: 150, w: 520, h: 400 };
const SL = { x: 600, y: 150, w: 370, h: 250 };
const FL = { x: 600, y: 430, w: 370, h: 250 };
const mx = (j: number) => 700 + (j % 2) * 170;
const sy = (j: number) => 255 + Math.floor(j / 2) * 62;
const fy = (j: number) => 535 + Math.floor(j / 2) * 62;
const SRC: [number, number] = [300, 660];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const marts = s >= 1;
  const direct = s === 3 || s === 4;
  const tableTone = (t: string) => (s >= 1 && SALES.includes(t) ? 'info' : s >= 1 && FIN.includes(t) ? 'success' : 'accent');

  return (
    <>
      <SceneTitle sub="one team, one small shelf">Data mart</SceneTitle>

      {/* the big warehouse */}
      <Swimlane {...WH} title="data warehouse" sub="hundreds of tables, all subjects" tone="accent" dim={direct} />
      {TABLES.map((t, i) => (
        <Box key={t} x={tx(i)} y={ty(i)} w={150} h={50} label={t} mono labelSize="xs" tone={tableTone(t)} fill="surface" delay={s === 0 ? i * 0.05 : 0} opacity={s >= 1 && !SALES.includes(t) && !FIN.includes(t) ? 0.35 : direct && FIN.includes(t) ? 0.3 : 1} />
      ))}

      {/* step 0: a lost analyst */}
      <NetNode kind="user" x={785} y={330} size={84} label="sales analyst" tone="info" show={s === 0} delay={0.6} />
      <Label x={785} y={470} size="sm" tone="muted" wrap={330} show={s === 0} delay={1}>
        which of these do I need?
      </Label>

      {/* the marts */}
      <Swimlane {...SL} title="sales mart" sub="used by the sales team" tone="info" show={marts} active={s === 1 || s === 4} />
      <Swimlane {...FL} title="finance mart" sub="used by finance" tone="success" show={marts} active={s === 2 || s === 4} />
      {SALES.map((t, j) => (
        <Box key={`s-${t}`} x={mx(j)} y={sy(j)} w={150} h={46} label={t} mono labelSize="xs" tone="info" fill="surface" show={marts && s !== 4} delay={s === 1 ? 1.2 + j * 0.15 : 0} />
      ))}
      {FIN.map((t, j) => (
        <Box key={`f-${t}`} x={mx(j)} y={fy(j)} w={150} h={46} label={t} mono labelSize="xs" tone="success" fill="surface" show={marts && s !== 4} delay={s === 1 ? 1.6 + j * 0.15 : s === 3 ? 1.4 : 0} />
      ))}
      {s === 1 && SALES.map((t, j) => <Travel key={`ts-${t}`} path={[[tx(TABLES.indexOf(t)) + 60, ty(TABLES.indexOf(t))], [mx(j) - 60, sy(j)]]} label="copy" delay={0.2 + j * 0.15} duration={1} absorb />)}
      {s === 1 && FIN.map((t, j) => <Travel key={`tf-${t}`} path={[[tx(TABLES.indexOf(t)) + 60, ty(TABLES.indexOf(t))], [mx(j) - 60, fy(j)]]} label="copy" delay={0.6 + j * 0.15} duration={1} absorb />)}

      {/* step 2: what a mart can be */}
      <Label x={300} y={620} size="sm" tone="muted" wrap={500} show={s === 2} delay={0.3}>
        a mart can be its own small database, or just a schema (a named group of tables) in the warehouse
      </Label>

      {/* steps 3-4: a mart fed straight from the source */}
      <NetNode kind="server" x={SRC[0]} y={SRC[1]} size={74} label="payments system" tone="ink" show={direct} />
      <Arrow from={SRC} to={[FL.x, FL.y + 125]} trim={[50, 10]} tone="ink" bend={-0.15} draw show={direct} delay={0.3} />
      <Label x={470} y={610} size="xs" tone="ink" show={direct} delay={0.6}>
        own cleaning
      </Label>
      {s === 3 && <Travel key="direct" path={[[SRC[0] + 45, SRC[1]], [FL.x - 5, FL.y + 125]]} label="payments" delay={0.6} duration={1} absorb />}
      <Box x={785} y={290} w={300} h={70} label="revenue: 1.20M" mono labelSize="sm" tone="info" fill="soft" show={s === 4} delay={0.3} />
      <Box x={785} y={570} w={300} h={70} label="revenue: 1.17M" mono labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={0.6} glow glowTone="danger" />
      <Label x={785} y={712} size="sm" tone="danger" show={s === 4} delay={1}>
        same month, which is right?
      </Label>

      {/* step 5: rule */}
      <Box x={300} y={630} w={520} h={70} label="one revenue definition, in the warehouse" labelSize="sm" tone="accent" fill="soft" show={s === 5} delay={0.4} glow />
    </>
  );
}

export default defineChapter({
  title: 'A shelf per team',
  steps: [
    { caption: 'A company **data warehouse** can hold hundreds of tables across every subject. A sales analyst needs only a few of them, and finding the right ones is slow and error-prone.', duration: 9000 },
    { caption: 'A **data mart** gives one team its own small shelf: the sales mart gets copies of orders, customers, products and targets; the finance mart gets payments, invoices, costs and refunds.', duration: 10000 },
    { caption: 'Each team now sees a short, simple list built for its questions. A mart may also add team-shaped tables, such as revenue per month already totalled.', duration: 9000 },
    {
      caption: 'Now finance skips the warehouse and loads payments **straight from the payments system**, cleaning them its own way. The finance mart no longer shares the warehouse\'s cleaned data.',
      duration: 9500,
    },
    {
      caption: 'Both teams report revenue for the same month and get **different numbers**: each cleaned and defined revenue its own way. Marts built straight from sources drift apart. (Numbers are illustrative.)',
      duration: 10000,
      checkpoint: {
        prompt: 'Sales reads revenue through the warehouse; finance built its mart straight from the payments system. Both report last month\'s revenue. What is likely?',
        options: ['The same number, it is the same data', 'Two different numbers'],
        answer: 1,
        explanation: 'Each path cleans and defines revenue differently (refunds, currency, cut-off times), so the numbers drift apart.',
      },
    },
    { caption: 'The rule: build marts **from the warehouse**, so every team shares one cleaned copy and one definition of each number. Interview answer: a data mart is a small, subject-focused slice of the warehouse for one team.', duration: 11000 },
  ],
  Scene,
});

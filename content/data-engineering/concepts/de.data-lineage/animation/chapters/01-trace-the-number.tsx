'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   untouched nodes muted · upstream trace (where it came from) info
 *   downstream impact (what a change breaks) danger · not affected success
 */

const COLX = [117, 362, 607, 873];
const W = 214;
const H = 62;

type N = { id: string; label: string; col: number; y: number };
const NODES: N[] = [
  { id: 'src_orders', label: 'app_db.orders', col: 0, y: 230 },
  { id: 'src_pay', label: 'payments service', col: 0, y: 350 },
  { id: 'src_users', label: 'app_db.users', col: 0, y: 470 },
  { id: 'raw_orders', label: 'raw_orders', col: 1, y: 230 },
  { id: 'raw_pay', label: 'raw_payments', col: 1, y: 350 },
  { id: 'raw_users', label: 'raw_users', col: 1, y: 470 },
  { id: 'fct', label: 'fct_revenue', col: 2, y: 290 },
  { id: 'dim_users', label: 'dim_users', col: 2, y: 470 },
  { id: 'dash', label: 'revenue dashboard', col: 3, y: 230 },
  { id: 'export', label: 'finance export', col: 3, y: 350 },
  { id: 'udash', label: 'users dashboard', col: 3, y: 470 },
];
const EDGES: [string, string][] = [
  ['src_orders', 'raw_orders'],
  ['src_pay', 'raw_pay'],
  ['src_users', 'raw_users'],
  ['raw_orders', 'fct'],
  ['raw_pay', 'fct'],
  ['raw_users', 'dim_users'],
  ['fct', 'dash'],
  ['fct', 'export'],
  ['dim_users', 'udash'],
];
const byId = new Map(NODES.map((n) => [n.id, n]));

const UP = ['dash', 'fct', 'raw_orders', 'raw_pay', 'src_orders', 'src_pay'];
const DOWN = ['src_orders', 'raw_orders', 'fct', 'dash', 'export'];
const READS = ['raw_orders', 'raw_pay', 'fct'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const graph = s <= 4;

  const toneOf = (id: string): Tone => {
    if (s === 1 || s === 2) return UP.includes(id) ? 'info' : 'faint';
    if (s === 3) return DOWN.includes(id) ? 'danger' : 'success';
    if (s === 4) return READS.includes(id) ? 'info' : 'faint';
    return id === 'dash' ? 'warning' : 'muted';
  };
  const lit = (t: Tone) => t === 'info' || t === 'danger';

  return (
    <>
      <SceneTitle sub="where data comes from, and where it goes">Data lineage</SceneTitle>

      {EDGES.map(([a, b]) => {
        const p = byId.get(a)!;
        const q = byId.get(b)!;
        const ta = toneOf(a);
        const tb = toneOf(b);
        const on = lit(ta) && lit(tb) && ta === tb;
        return <Arrow key={`${a}-${b}`} from={[COLX[p.col]! + W / 2, p.y]} to={[COLX[q.col]! - W / 2, q.y]} trim={[2, 4]} tone={on ? ta : 'faint'} width={on ? 'bold' : 'base'} draw={false} show={graph} />;
      })}
      {NODES.map((n) => {
        const t = toneOf(n.id);
        return <Box key={n.id} x={COLX[n.col]!} y={n.y} w={W} h={H} label={n.label} mono={!n.label.includes(' ')} labelSize={n.label.includes(' ') ? 'xs' : 'sm'} tone={t} fill={lit(t) || t === 'warning' ? 'soft' : 'surface'} glow={(s === 0 && n.id === 'dash') || (s === 3 && n.id === 'src_orders')} glowTone={s === 0 ? 'warning' : 'danger'} show={graph} />;
      })}
      {['sources', 'raw', 'modelled', 'reports'].map((t, i) => (
        <Label key={t} x={COLX[i]!} y={180} size="xs" tone="faint" show={graph}>
          {t}
        </Label>
      ))}

      <Label x={500} y={580} size="md" tone="warning" show={s === 0} delay={0.8}>
        revenue looks wrong today. Where does this number come from?
      </Label>

      {/* step 2: column-level chain */}
      {['app_db.orders\n.amount_cents', 'raw_orders\n.amount_cents', 'fct_revenue\n.revenue', 'dashboard\nrevenue'].map((t, i) => (
        <Box key={t} x={COLX[i]!} y={610} w={W} h={74} label={t.split('\n')[0]} sub={t.split('\n')[1]} mono labelSize="xs" tone="info" fill="soft" show={s === 2} delay={0.3 + (3 - i) * 0.35} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[COLX[i]! + W / 2, 610]} to={[COLX[i + 1]! - W / 2, 610]} trim={[2, 4]} tone="info" show={s === 2} delay={1.6} />
      ))}
      <Label x={500} y={545} size="sm" tone="info" show={s === 2} delay={0.2}>
        column level: which column feeds which
      </Label>

      {/* step 3: impact */}
      <Label x={500} y={580} size="md" tone="danger" show={s === 3} delay={0.4}>
        rename amount_cents in app_db.orders?
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={s === 3} delay={1.2}>
        affected: raw_orders, fct_revenue, revenue dashboard, finance export · the users chain is safe
      </Label>

      {/* step 4: how it is built */}
      <CodeBlock
        x={60}
        y={555}
        w={880}
        lineH={36}
        lang="sql"
        code={'INSERT INTO fct_revenue          -- writes\nSELECT ... FROM raw_orders o     -- reads\nJOIN raw_payments p ON ...       -- reads'}
        show={s === 4}
        delay={0.3}
      />

      {/* summary */}
      <Table
        x={80}
        y={200}
        columns={['direction', 'question it answers']}
        colW={[280, 560]}
        rowH={70}
        rows={[
          ['upstream', 'where did this number come from?'],
          ['downstream', 'what breaks if I change this?'],
          ['column level', 'which exact columns are involved?'],
          ['how it is built', 'parsed from SQL, reported by job runs'],
        ]}
        highlightRows={{ 0: 'info', 1: 'danger' }}
        show={s >= 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Trace the number',
  steps: [
    { caption: 'Sources feed raw tables, raw tables feed modelled tables, and those feed reports. **Data lineage** is this map. Today the revenue dashboard shows a strange number.', duration: 9500 },
    { caption: 'Trace **upstream**: from the dashboard back along the arrows. Revenue comes from `fct_revenue`, which reads `raw_orders` and `raw_payments`, which come from the app database and the payments service.', duration: 11000 },
    { caption: '**Column-level lineage** is sharper: the dashboard\'s `revenue` comes from `fct_revenue.revenue`, which comes from `amount_cents` in the orders source. Now you know which column to inspect.', duration: 11000 },
    {
      caption: 'Trace **downstream** for **impact analysis**: renaming `amount_cents` breaks `raw_orders`, `fct_revenue`, the revenue dashboard and the finance export. Everything built only from users is safe.',
      duration: 11500,
      checkpoint: {
        prompt: 'The app team wants to rename amount_cents in app_db.orders. Which outputs could break?',
        options: ['Only raw_orders', 'raw_orders, fct_revenue, the revenue dashboard and the finance export', 'Every table and dashboard'],
        answer: 1,
        explanation: 'Follow the arrows forward from app_db.orders. The users chain never reads it, so it is safe.',
      },
    },
    { caption: 'Nobody draws this by hand. A tool reads each job\'s SQL: this one **writes** `fct_revenue` and **reads** `raw_orders` and `raw_payments`. Jobs can also report their inputs and outputs as they run.', duration: 11000 },
    { caption: 'Upstream finds the root cause, downstream shows the blast radius of a change, and column level makes both precise.', duration: 8500 },
    { caption: 'The interview answer: lineage maps where data comes from and where it flows. Use it upstream for root cause, downstream for impact analysis, and build it automatically from SQL and job runs.', duration: 10000 },
  ],
  Scene,
});

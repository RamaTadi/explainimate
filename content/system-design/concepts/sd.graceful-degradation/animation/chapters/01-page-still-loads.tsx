'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   page and core sections ink · optional sections info · the failing dependency danger
 *   a fallback answer success · data in flight warning
 */

type Sec = { k: string; label: string; y: number; core: boolean; svc: string };
const SECS: Sec[] = [
  { k: 'prod', label: 'product details', y: 260, core: true, svc: 'catalog' },
  { k: 'price', label: 'price + buy button', y: 365, core: true, svc: 'pricing' },
  { k: 'rev', label: 'reviews', y: 470, core: false, svc: 'reviews' },
  { k: 'recs', label: 'recommended for you', y: 590, core: false, svc: 'recommender' },
];
const SVC_X = 840;

const CODE = `def product_page(pid):
    product = get_product(pid)       # core: no fallback
    try:
        recs = get_recommendations(pid, timeout=0.3)
    except (Timeout, ServiceError, CircuitOpen):
        recs = cached_bestsellers()  # optional: degrade
        metrics.count("recs_fallback")
    return render(product, recs)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const page = s <= 3;
  const down = s >= 1 && s <= 3;
  const broken = s === 1;
  const secTone = (x: Sec): Tone => {
    if (broken) return 'danger';
    if (x.k === 'recs' && s >= 2) return 'success';
    if (s === 3) return x.core ? 'ink' : 'info';
    return 'ink';
  };
  const secLabel = (x: Sec) => (x.k === 'recs' && s >= 2 ? 'best-sellers (cached)' : x.label);

  return (
    <>
      <SceneTitle sub="lose a feature, not the whole page">Graceful degradation</SceneTitle>

      <Swimlane x={60} y={170} w={470} h={510} title="product page" tone={broken ? 'danger' : 'ink'} show={page} />
      {SECS.map((x) => (
        <Box key={x.k} x={295} y={x.y} w={400} h={x.k === 'recs' ? 110 : 76} label={secLabel(x)} sub={s === 3 ? (x.core ? 'core' : 'optional') : undefined} labelSize="sm" tone={secTone(x)} fill="soft" dashed={x.k === 'recs' && s >= 2} glow={x.k === 'recs' && s === 2} glowTone="success" show={page} />
      ))}
      <Box x={295} y={425} w={420} h={120} label="500: something went wrong" labelSize="sm" tone="danger" fill="solid" show={broken} delay={1.6} />

      {SECS.map((x) => (
        <NetNode key={`n-${x.k}`} kind="server" x={SVC_X} y={x.y - 10} size={56} label={x.svc} tone={down && x.k === 'recs' ? 'danger' : 'muted'} glow={s === 1 && x.k === 'recs'} show={page} />
      ))}
      {SECS.map((x) => (
        <Arrow key={`a-${x.k}`} from={[SVC_X - 34, x.y - 10]} to={[500, x.y]} tone={down && x.k === 'recs' ? 'danger' : 'faint'} dashed={down && x.k === 'recs'} show={page} />
      ))}
      {s === 0 &&
        SECS.map((x, i) => <Travel key={`d-${x.k}`} path={[[SVC_X - 40, x.y - 10], [500, x.y]]} label="data" size="xs" tone="warning" absorb delay={0.3 + i * 0.3} duration={0.9} />)}
      <Label x={SVC_X} y={668} size="xs" tone="danger" show={down} delay={0.3}>
        down
      </Label>
      <Label x={295} y={720} size="sm" tone="danger" show={broken} delay={2}>
        one optional part failed, so the whole page failed
      </Label>
      <Label x={295} y={720} size="sm" tone="success" show={s === 2} delay={0.8}>
        the page loads; one section quietly falls back
      </Label>

      <Table
        x={40}
        y={170}
        columns={['fallback', 'example']}
        colW={[340, 580]}
        rowH={64}
        rows={[
          ['hide the section', 'no "recommended" row'],
          ['stale cached data', 'yesterday\'s best-sellers'],
          ['a simple default', 'popular items for everyone'],
          ['reduced mode', 'browse works, checkout paused'],
        ]}
        show={s === 4}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={s === 4} delay={0.3}>
        Pick the fallback per feature, before the outage, with the product owner.
      </Label>

      <CodeBlock x={30} y={180} w={940} code={CODE} highlight={c.pick({ 5: [4, 5, 6], 6: [7] })} show={s >= 5} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s >= 5} delay={0.4}>
        {c.pick({ 5: 'a short timeout or an open circuit breaker triggers the fallback', 6: 'count every fallback, so a degraded page never fails silently' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The page still loads',
  steps: [
    { caption: 'A product page is assembled from four services: catalog, pricing, reviews and a **recommender**. Normally each sends its data and the page renders all four sections.', duration: 10000 },
    { caption: 'The recommender goes down. The page code waits for every part and treats any error as fatal, so the customer gets **"500: something went wrong"**. A nice-to-have section has taken down the page that sells the product.', duration: 12000 },
    {
      caption: '**Graceful degradation**: when an optional part fails, drop or replace just that part. The page loads with product, price and reviews, and the recommendations row shows cached best-sellers instead.',
      duration: 12000,
      checkpoint: {
        prompt: 'The recommender is down. What should the product page do?',
        options: ['Return a 500 error page', 'Load, with recommendations hidden or replaced', 'Wait until the recommender is back'],
        answer: 1,
        explanation: 'Recommendations are optional. Customers can still view and buy the product, so the page should render without them.',
      },
    },
    { caption: 'The key decision is made in advance: which parts are **core** (no product or price means no useful page) and which are **optional** (reviews, recommendations). Core failures show an error; optional failures degrade.', duration: 12000 },
    { caption: 'Fallbacks come in a few shapes: hide the section, show **stale cached data**, show a simple default, or switch to a **reduced mode** where browsing works while checkout is paused.', duration: 11000 },
    { caption: 'In code: give the optional call a short timeout, catch its failure, including an open circuit breaker, and use the fallback. The core call has no fallback: without the product there is no page.', duration: 11500 },
    { caption: 'Count every fallback, so degraded mode shows up on dashboards. The interview answer: classify features as core or optional, give optional ones a fallback triggered by timeouts and breakers, and keep serving the core.', duration: 12000 },
  ],
  Scene,
});

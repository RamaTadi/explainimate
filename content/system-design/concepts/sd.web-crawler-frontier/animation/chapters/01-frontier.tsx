'use client';
import { Arrow, Box, Cells, Graph, Label, NetNode, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pages and URLs ink · hosts: a.com info, b.org success, c.net warning
 *   the fetcher accent · a dropped duplicate or an overloaded site danger
 * The 1-second delay and the 0.3-second spacing between free workers are illustrative;
 * the fetch order is simulated from them.
 */

const HOST_TONE: Record<string, Tone> = { a: 'info', b: 'success', c: 'warning' };
const hostOf = (u: string) => u[0]!;
const FETCHER: [number, number] = [300, 470];
const SEEN_X = 790;

const SEEN: Record<number, string[]> = { 1: ['a/1', 'a/2', 'b/1'], 2: ['a/1', 'a/2', 'b/1', 'a/3'] };
const ORDER = [['a/1', '0'], ['b/1', '0.3'], ['c/4', '0.6'], ['a/2', '1.0'], ['c/5', '1.6'], ['a/3', '2.0']];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = s >= 1 && s <= 3;
  const perHost = s === 4 || s === 5;
  const q = c.pick<string[]>({ 1: ['a/2', 'b/1'], 2: ['b/1', 'a/3'], 3: ['a/1', 'a/2', 'a/3', 'a/4', 'b/1'] });
  const taken = c.pick<string>({ 1: 'a/1', 2: 'a/2', 3: '' });
  const hostQ = c.pick<Record<string, string[]>>({ 4: { a: ['a/2', 'a/3'], b: [], c: ['c/5'] }, 5: { a: [], b: [], c: [] } });
  const nextAt = c.pick<Record<string, string>>({ 4: { a: 't=1.0', b: 'empty', c: 't=1.6' }, 5: { a: 't=3.0', b: 'empty', c: 't=2.6' } });
  const shown = s === 4 ? 3 : 6;

  return (
    <>
      <SceneTitle sub="what to fetch next, never twice, never too fast">The URL frontier</SceneTitle>

      {/* step 0: the web is a graph with loops */}
      <Graph
        show={s === 0}
        directed
        r={42}
        nodes={[
          { id: 'a1', x: 380, y: 300, label: 'a/1', tone: 'info' },
          { id: 'a2', x: 680, y: 300, label: 'a/2', tone: 'info' },
          { id: 'b1', x: 380, y: 540, label: 'b/1', tone: 'success' },
          { id: 'c4', x: 680, y: 540, label: 'c/4', tone: 'warning' },
        ]}
        edges={[
          { from: 'a1', to: 'a2', bend: 0.25 },
          { from: 'a2', to: 'a1', bend: 0.25, tone: 'danger' },
          { from: 'a1', to: 'b1' },
          { from: 'b1', to: 'c4' },
        ]}
      />
      <Label x={530} y={200} size="sm" tone="danger" show={s === 0} delay={0.8}>
        a/1 → a/2 → a/1 → ... forever?
      </Label>

      {/* steps 1-3: one frontier queue, a fetcher, the seen-set */}
      <Queue x={60} y={260} slot={92} capacity={5} items={q.map((u, i) => ({ id: `${s === 3 ? 'p' : ''}${u}-${i}`, label: u, tone: s === 3 && hostOf(u) === 'a' ? 'danger' : HOST_TONE[hostOf(u)] }))} label="URL frontier (queue)" show={single} />
      <Box x={FETCHER[0]} y={FETCHER[1]} w={180} h={70} label="fetcher" sub={taken ? `fetching ${taken}` : undefined} tone="accent" show={s === 1 || s === 2} />
      <Arrow from={[100, 316]} to={[FETCHER[0] - 60, FETCHER[1] - 38]} tone="accent" show={s === 1 || s === 2} />
      <Label x={FETCHER[0]} y={575} size="sm" mono tone="muted" show={s === 1 || s === 2} delay={0.6}>
        {s === 1 ? 'links: a/2, b/1' : 'links: a/1, a/3'}
      </Label>
      <Box x={SEEN_X} y={470} w={300} h={210} tone="muted" fill="none" tag="seen-set" show={s === 1 || s === 2} />
      {(SEEN[s] ?? []).map((u, i) => (
        <Label key={u} x={SEEN_X} y={400 + i * 46} size="sm" mono tone={s === 2 && u === 'a/1' ? 'danger' : 'ink'} show={s === 1 || s === 2} delay={s === 2 && u === 'a/3' ? 1.6 : 0}>
          {s === 2 && u === 'a/1' ? 'a/1  already seen' : u}
        </Label>
      ))}
      {s === 2 && <Travel key="dup" path={[[FETCHER[0] + 90, 560], [SEEN_X - 110, 400]]} label="a/1" size="xs" tone="danger" absorb delay={0.8} duration={0.9} />}
      {s === 2 && <Travel key="new" path={[[FETCHER[0] + 90, 580], [SEEN_X - 110, 538]]} label="a/3" size="xs" tone="info" absorb delay={1.1} duration={0.9} />}

      {/* step 3: a single queue hammers one site */}
      <NetNode kind="server" x={760} y={500} size={100} label="a.com" tone="danger" glow show={s === 3} delay={0.3} />
      {[0, 1, 2, 3].map((k) => <Arrow key={`ha${k}`} from={[114 + k * 92, 310]} to={[700, 480]} tone="danger" width="hair" show={s === 3} delay={1.4} />)}
      {s === 3 && [0, 1, 2, 3].map((k) => <Travel key={`h${k}`} path={[[114 + k * 92, 310], [700, 480]]} label="GET" size="xs" tone="danger" absorb delay={0.6 + k * 0.15} duration={0.8} />)}
      <Label x={330} y={600} size="sm" tone="danger" wrap={460} show={s === 3} delay={1.4}>
        Four workers hit a.com at once: slow for real users, and the crawler gets blocked.
      </Label>

      {/* steps 4-5: one queue per host, each with a next-allowed time */}
      {(['a', 'b', 'c'] as const).map((h, i) => (
        <Cells key={`hq${h}`} x={60} y={230 + i * 120} cell={78} indices={false} values={hostQ[h]!} keys={hostQ[h]!} highlight={Object.fromEntries(hostQ[h]!.map((_, k) => [k, HOST_TONE[h]!]))} label={`${{ a: 'a.com', b: 'b.org', c: 'c.net' }[h]} queue`} show={perHost} />
      ))}
      {(['a', 'b', 'c'] as const).map((h, i) => (
        <Label key={`nx${h}`} x={330} y={230 + i * 120} size="sm" mono anchor="start" tone={HOST_TONE[h]} show={perHost}>
          {`next: ${nextAt[h]}`}
        </Label>
      ))}
      <Box x={790} y={350} w={300} h={80} label="fetchers" sub="take only from ready hosts" tone="accent" show={perHost} />
      <Cells x={60} y={600} cell={96} gap={8} indices={false} label="fetch order" values={ORDER.slice(0, shown).map((o) => o[0]!)} keys={ORDER.slice(0, shown).map((o) => o[0]!)} highlight={Object.fromEntries(ORDER.slice(0, shown).map((o, k) => [k, HOST_TONE[hostOf(o[0]!)]!]))} show={perHost} delay={0.6} stagger={0.25} />
      {ORDER.slice(0, shown).map(([u, t], k) => (
        <Label key={`t${u}`} x={60 + k * 104 + 48} y={672} size="xs" mono tone="muted" show={perHost} delay={0.8 + k * 0.25}>
          {`t=${t}`}
        </Label>
      ))}
      <Label x={790} y={470} size="xs" tone="muted" wrap={300} show={s === 5} delay={2}>
        t=0.9: nothing ready, wait for a.com at t=1.0
      </Label>

      <Label x={500} y={390} size="md" wrap={840} show={s === 6} delay={0.2}>
        Take a URL from a ready host → fetch (obey robots.txt) → extract and normalize links → drop the seen ones → queue the rest by host.
      </Label>
      <Label x={500} y={390} size="md" wrap={840} show={s === 7} delay={0.2}>
        A frontier queue, a seen-set so no page is fetched twice, and one queue per host with a next-allowed time so no site is hit too fast.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The URL frontier',
  steps: [
    { caption: 'A **web crawler** fetches a page, finds its links and fetches those too. But the web is full of loops: `a/1` links to `a/2`, which links back to `a/1`. And a careless crawler can flood one site with requests.', duration: 12000 },
    { caption: 'The **URL frontier** is the to-do queue. A fetcher takes `a/1`, downloads it and extracts its links, `a/2` and `b/1`. Each new link is recorded in a **seen-set** and added to the back of the frontier.', duration: 12000 },
    { caption: 'Fetching `a/2` finds `a/1` again. The seen-set already has it, so the link is dropped; `a/3` is new and is queued. At billions of URLs the seen-set is a **Bloom filter**: compact, and a rare false "seen" only skips one page.', duration: 13500 },
    { caption: 'Now the queue holds `a/1` to `a/4` in a row. Four free workers take them and hit `a.com` at the same moment. That is impolite: the site slows down for real users and may block the crawler.', duration: 12000 },
    { caption: 'The fix: **one queue per host**, each with a **next-allowed time**. A worker takes a URL only from a host whose time has come, then pushes that host\'s time 1 second ahead (illustrative). Workers free up every 0.3 s and serve other hosts meanwhile.', duration: 14000 },
    {
      caption: 'At t=0.9 a worker is free, but a.com waits until t=1.0, b.org is empty and c.net waits until t=1.6. So it waits briefly and fetches `a/2` at t=1.0. Each site now sees one request per second, while the crawler keeps working across sites.',
      duration: 14500,
      checkpoint: {
        prompt: 'At t=0.9 a worker is free. a.com is next allowed at t=1.0, b.org\'s queue is empty, c.net is next allowed at t=1.6. What happens?',
        options: ['Fetch a/2 right away', 'Wait until t=1.0, then fetch a/2', 'Fetch c/5 right away'],
        answer: 1,
        explanation: 'No host is ready yet, so nothing is fetched early. a.com becomes ready first, at t=1.0.',
      },
    },
    { caption: 'The full loop: take a URL from a ready host, fetch it (obeying the site\'s `robots.txt`, where it lists paths not to crawl), extract and normalize its links, drop the ones in the seen-set, and queue the rest under their host.', duration: 12500 },
    { caption: 'The interview answer: a crawler loops over a URL frontier. A seen-set (a Bloom filter at scale) stops duplicate fetches, and one queue per host with a next-allowed time keeps every site at a polite rate.', duration: 11000 },
  ],
  Scene,
});

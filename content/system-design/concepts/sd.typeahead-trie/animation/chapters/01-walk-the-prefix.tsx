'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Tree, defineChapter, layoutTree, useLessonClock, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   trie nodes ink · the path walked so far accent · nodes where a query ends success
 *   suggestions info · the offline build pipeline muted/info
 * Query counts are illustrative: cat 80, dog 60, car 50, cart 30, care 20.
 * Top 3 under "ca": cat 80, car 50, cart 30 (care 20 is fourth).
 */

const COUNTS: Record<string, number> = { cat: 80, dog: 60, car: 50, cart: 30, care: 20 };
const TOPK: Record<string, string> = { c: 'cat, car, cart', ca: 'cat, car, cart' };

function trie(path: readonly string[]): TreeNode {
  const n = (id: string, label: string, children?: TreeNode[]): TreeNode => ({
    id,
    label,
    tone: id in COUNTS && !path.includes(id) ? 'success' : undefined,
    children,
  });
  return n('root', '·', [n('c', 'c', [n('ca', 'a', [n('car', 'r', [n('cart', 't'), n('care', 'e')]), n('cat', 't')])]), n('d', 'd', [n('do', 'o', [n('dog', 'g')])])]);
}
const OPTS = { x: 380, y: 200, levelGap: 105, nodeGap: 62, keyW: 56, nodeR: 30 };
const LAID = new Map(layoutTree(trie([]), OPTS).map((l) => [l.node.id, l] as const));
const at = (id: string) => LAID.get(id)!;

const SUGG = ['cat', 'car', 'cart'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const path = c.pick<string[]>({ 0: [], 2: ['root', 'c'], 3: ['root', 'c', 'ca'], 6: [] });
  const edges = path.slice(1).map((id, i) => [path[i]!, id] as const);
  const typed = c.pick({ 0: '', 2: 'c', 3: 'ca', 6: '' });
  const treeOn = s >= 1 && s <= 5;

  return (
    <>
      <SceneTitle sub="suggest the top 3 completions on every keystroke">Autocomplete with a trie</SceneTitle>

      {/* step 0: the raw query log */}
      <Table x={90} y={200} columns={['past query', 'times searched']} colW={[260, 260]} rowH={58} rows={Object.entries(COUNTS).map(([q, n]) => [q, n])} show={s === 0} />
      <Label x={360} y={600} size="sm" tone="muted" wrap={540} show={s === 0} delay={0.6}>
        Real logs hold billions of queries. Scanning them on every keystroke is far too slow.
      </Label>

      {/* the trie */}
      <Tree root={trie(path)} {...OPTS} highlight={path} highlightEdges={edges} show={treeOn} />
      {Object.entries(COUNTS).map(([id, n]) => (
        <Label key={`n-${id}`} x={at(id).x + 38} y={at(id).y + 2} anchor="start" size="xs" tone="success" mono show={treeOn && s !== 5} delay={0.5}>
          {String(n)}
        </Label>
      ))}
      <Label x={at('root').x + 44} y={at('root').y} anchor="start" size="xs" tone="faint" show={treeOn}>
        root
      </Label>
      <Label x={at('ca').x - 44} y={at('ca').y} anchor="end" size="sm" tone="accent" mono show={s >= 3 && s <= 4} delay={0.6}>
        prefix "ca"
      </Label>

      {/* step 5: top-k stored in each node */}
      {Object.entries(TOPK).map(([id, list]) => (
        <Box key={`k-${id}`} x={at(id).x - 165} y={at(id).y} w={210} h={50} label={list} mono labelSize="xs" tone="info" fill="soft" show={s === 5} delay={0.3} />
      ))}

      {/* the search box and suggestions */}
      <Box x={760} y={220} w={300} h={64} label={typed ? `${typed}▌` : '▌'} mono tone="ink" tag="search box" show={s >= 1 && s <= 5} />
      {SUGG.map((q, i) => (
        <Box key={q} x={760} y={310 + i * 70} w={300} h={58} label={`${q}  (${COUNTS[q]})`} mono labelSize="sm" tone="info" fill="soft" show={s >= 4 && s <= 5} delay={s === 4 ? 0.8 + i * 0.3 : 0} />
      ))}
      <Label x={780} y={540} size="xs" tone="muted" wrap={260} show={s === 4} delay={2}>
        care (20) is fourth, so it is left out
      </Label>
      <Label x={760} y={540} size="xs" tone="info" wrap={300} show={s === 5} delay={0.6}>
        lookup = walk the prefix, read the stored list
      </Label>

      {/* step 6: serving at scale */}
      <NetNode kind="storage" x={160} y={330} size={92} label="search logs" tone="muted" show={s === 6} />
      <NetNode kind="function" x={430} y={330} size={92} label="hourly build job" tone="info" show={s === 6} delay={0.3} />
      <NetNode kind="server" x={700} y={250} size={80} label="trie a–m" sub="in memory" tone="ink" show={s === 6} delay={0.6} />
      <NetNode kind="server" x={700} y={450} size={80} label="trie n–z" sub="in memory" tone="ink" show={s === 6} delay={0.7} />
      <NetNode kind="user" x={900} y={350} size={70} label="app" tone="ink" show={s === 6} delay={0.9} />
      <Arrow from={[210, 330]} to={[380, 330]} tone="muted" show={s === 6} delay={0.4} />
      <Arrow from={[480, 320]} to={[655, 260]} tone="info" show={s === 6} delay={0.7} />
      <Arrow from={[480, 340]} to={[655, 440]} tone="info" show={s === 6} delay={0.7} />
      <Arrow from={[860, 345]} to={[745, 265]} tone="accent" dashed label="ca?" show={s === 6} delay={1.1} />
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.4}>
        Popular prefixes are cached, and the app waits for a short pause in typing (debouncing) before it asks.
      </Label>

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        A trie built offline from query logs, each node storing its top-k completions. A lookup walks one node per typed letter and returns that list, served from memory.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Walk the prefix',
  steps: [
    { caption: 'Autocomplete shows the most popular ways to finish what you are typing, on every keystroke. The raw material is a log of past searches and how often each was made. Scanning it per keystroke is far too slow.', duration: 12000 },
    { caption: 'Store the queries in a **trie**, a prefix tree. Each edge is one letter, so the path from the root spells a prefix. Green nodes are where a past search ends, with its count beside it.', duration: 11500 },
    { caption: 'The user types `c`. We step from the root to the `c` node. Everything below it starts with "c".', duration: 8000 },
    { caption: 'They type `a`. One more step, to the `ca` node. Reaching a prefix costs one step per typed letter, whether the trie holds five queries or five billion.', duration: 10000 },
    {
      caption: 'Every query below `ca` starts with "ca": cat 80, car 50, cart 30, care 20. The top 3 by count are **cat, car, cart**, and they pop up under the search box.',
      duration: 11000,
      checkpoint: {
        prompt: 'The user has typed "ca". Counts: cat 80, car 50, cart 30, care 20, dog 60. Which 3 suggestions appear?',
        options: ['cat, dog, car', 'cat, car, cart', 'car, cart, care'],
        answer: 1,
        explanation: 'Only queries in the subtree under "ca" match the prefix, so dog is out. Ranked by count: cat 80, car 50, cart 30.',
      },
    },
    { caption: 'For a one-letter prefix the subtree can hold millions of queries, too many to rank per keystroke. So each node stores its **top-k list**, computed in advance. A lookup just walks the prefix and reads the list.', duration: 12000 },
    { caption: 'At scale, a job rebuilds the trie from the search logs every hour, and servers hold it in memory, split by prefix if it is too big for one machine. Suggestions are a little stale, which is fine for autocomplete.', duration: 12500 },
    { caption: 'The interview answer: a trie built offline from query logs, each node storing its precomputed top-k. A lookup walks one node per letter and returns that list; serve from memory, cache popular prefixes, debounce on the client.', duration: 12000 },
  ],
  Scene,
});

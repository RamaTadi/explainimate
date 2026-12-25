'use client';
import { CodeBlock, Label, SceneTitle, Tree, defineChapter, layoutTree, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   trie nodes ink · the path being walked accent · nodes that end a word success
 *   a prefix that is not a word warning
 */

// ids are the prefix spelled by the path from the root ('' = root)
const ALL = ['c', 'ca', 'car', 'cart', 'cat', 'd', 'do', 'dog'];
const ENDS: Record<number, string[]> = { 1: ['cat'], 2: ['cat', 'car'], 3: ['cat', 'car', 'cart'], 4: ['cat', 'car', 'cart', 'dog'] };
const PRESENT: Record<number, string[]> = {
  0: [],
  1: ['c', 'ca', 'cat'],
  2: ['c', 'ca', 'cat', 'car'],
  3: ['c', 'ca', 'cat', 'car', 'cart'],
  4: ALL,
};
const PATH: Record<number, string[]> = {
  1: ['c', 'ca', 'cat'],
  2: ['c', 'ca', 'car'],
  3: ['c', 'ca', 'car', 'cart'],
  4: ['d', 'do', 'dog'],
  5: ['c', 'ca'],
  6: ['c', 'ca'],
};
const WORD: Record<number, string> = { 1: 'insert("cat")', 2: 'insert("car")', 3: 'insert("cart")', 4: 'insert("dog")', 5: 'search("ca")', 6: 'starts_with("ca")' };

const OPTS = { x: 770, y: 175, levelGap: 92, nodeGap: 64, keyW: 56, nodeR: 28 };

function build(present: string[], tones: Record<string, Tone>): TreeNode {
  const make = (id: string): TreeNode => {
    const kids = present.filter((p) => p.length === id.length + 1 && p.startsWith(id)).sort();
    return { id: id || 'root', label: id ? id[id.length - 1] : '', tone: tones[id], children: kids.map(make) };
  };
  return make('');
}

const INSERT = 'class Node:\n    def __init__(self):\n        self.children = {}\n        self.is_end = False\n\ndef insert(root, word):\n    node = root\n    for ch in word:\n        if ch not in node.children:\n            node.children[ch] = Node()\n        node = node.children[ch]\n    node.is_end = True';
const FIND = 'def find(root, prefix):\n    node = root\n    for ch in prefix:\n        if ch not in node.children:\n            return None\n        node = node.children[ch]\n    return node\n\n# search:      node and node.is_end\n# starts_with: node is not None';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const present = s >= 4 ? ALL : (PRESENT[s] ?? []);
  const ends = s >= 4 ? ENDS[4]! : (ENDS[s] ?? []);
  const path = PATH[s] ?? [];
  const tones: Record<string, Tone> = {};
  ends.forEach((e) => (tones[e] = 'success'));
  if (s === 6) ['car', 'cart', 'cat'].forEach((e) => (tones[e] = 'success'));
  path.forEach((p) => (tones[p] = 'accent'));
  if (s === 5) tones['ca'] = 'warning';
  const pos = new Map(layoutTree(build(present, {}), OPTS).map((l) => [l.node.id, l]));
  const at = (id: string) => pos.get(id) ?? { x: 0, y: 0 };
  const edges = path.map((p, i) => [i === 0 ? 'root' : path[i - 1]!, p] as const);

  return (
    <>
      <SceneTitle sub="words that share a prefix share a path">Trie (prefix tree)</SceneTitle>

      {!card && (
        <>
          <Tree root={build(present, tones)} {...OPTS} highlightEdges={edges} />
          <Label x={at('root').x + 46} y={OPTS.y} anchor="start" size="xs" tone="muted">
            root
          </Label>
          <Label x={OPTS.x} y={592} size="xs" tone="success" show={s >= 1}>
            green = is_end: a whole word ends here
          </Label>
          {s === 0 && (
            <>
              <Label x={250} y={260} size="sm" mono tone="ink">words: cat, car, cart, dog</Label>
              <Label x={250} y={340} size="sm" tone="muted" wrap={430} delay={0.5}>
                autocomplete: which words start with "ca"?
              </Label>
              <Label x={250} y={430} size="sm" tone="warning" wrap={430} delay={1.2}>
                a hash set can only answer "is this exact word stored?", so it must check every word
              </Label>
            </>
          )}
          <CodeBlock x={18} y={140} w={560} lineH={32} code={INSERT} highlight={s === 1 ? [8, 9, 10, 11] : s === 2 || s === 3 ? [8, 9, 11] : s === 4 ? [12] : []} show={s >= 1 && s <= 4} />
          <CodeBlock x={18} y={140} w={560} lineH={32} code={FIND} highlight={s === 5 ? [9] : s === 6 ? [10] : [3, 4, 5, 6]} show={s >= 5 && s <= 6} />

          <Label x={OPTS.x} y={650} size="md" mono weight={650} tone="accent" show={s >= 1 && s <= 6}>
            {WORD[s] ?? ''}
          </Label>
          <Label x={OPTS.x} y={700} size="sm" tone="ink" wrap={480} show={s === 2 || s === 3} delay={0.6}>
            {s === 2 ? '"ca" is reused; only "r" is new' : '"car" stays a word inside the longer path'}
          </Label>
          <Label x={OPTS.x} y={700} size="sm" tone="warning" wrap={480} show={s === 5} delay={0.8}>
            path exists, but "a" is not marked: False
          </Label>
          <Label x={OPTS.x} y={700} size="sm" tone="success" wrap={480} show={s === 6} delay={0.8}>
            every marked node below: car, cart, cat
          </Label>
          {s === 7 && (
            <>
              <Label x={260} y={300} size="sm" tone="ink" wrap={440}>insert and search: O(L) steps for a word of length L</Label>
              <Label x={260} y={400} size="sm" tone="success" wrap={440} delay={0.5}>no matter how many words are stored</Label>
              <Label x={260} y={500} size="sm" tone="muted" wrap={440} delay={1}>shared prefixes are stored once; each node costs a small dict</Label>
            </>
          )}
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>trie = one node per letter, shared prefixes</Label>
          <Label x={500} y={320} size="sm" tone="accent" wrap={860}>each node: a dict of children + an is_end flag</Label>
          <Label x={500} y={390} size="sm" tone="success" wrap={860}>insert, search, starts_with: O(L), L = word length</Label>
          <Label x={500} y={460} size="sm" tone="warning" wrap={860}>a path that exists is a prefix; a word needs is_end</Label>
          <Label x={500} y={540} size="sm" tone="muted" wrap={860}>uses: autocomplete, spell check, word search puzzles</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Shared prefix paths',
  steps: [
    { caption: 'Autocomplete asks: which stored words start with "ca"? A hash set answers only exact questions ("is cat stored?"), so for a prefix it must check every word. A **trie** answers prefix questions directly.', duration: 11000 },
    { caption: 'A **trie** (prefix tree) stores words letter by letter. Each node has a dict of **children** (letter → node) and an **is_end** flag. Insert "cat": walk from the root, creating c, a, t, then mark t as the end of a word.', duration: 12000 },
    { caption: 'Insert "car". The path c → a already exists, so it is **reused**; only the r node is new. Words with a shared prefix share a path.', duration: 9000 },
    { caption: 'Insert "cart": c, a, r are reused and a new t is added. "car" stays a word: its r node keeps its is_end mark even though the path goes on.', duration: 10000 },
    { caption: 'Insert "dog": no shared prefix, so it starts a new branch from the root. Four words, eight letter nodes.', duration: 8000 },
    {
      caption: '`search("ca")` follows c → a and finds the path, but the a node is **not marked** as the end of a word. So "ca" is only a **prefix**: the answer is False.',
      checkpoint: {
        prompt: 'The trie holds cat, car, cart and dog. Does search("ca") return True?',
        options: ['No: "ca" is only a prefix', 'Yes: the path c → a exists'],
        answer: 0,
        explanation: 'A path that exists only proves some word starts with "ca". A word is stored only if its last node has is_end set, and the a node does not.',
      },
      duration: 10500,
    },
    { caption: '`starts_with("ca")` follows the same two steps and only asks whether the path exists: True. To list completions, collect every marked node below a: car, cart, cat.', duration: 10500 },
    { caption: 'Cost: insert and search take **O(L)** steps for a word of length L, however many words are stored. Shared prefixes are stored once, but every node carries its own small dict, so tries can use a lot of memory.', duration: 12000 },
    { caption: 'Interview answer: a trie stores words letter by letter, one node per letter, with shared prefixes sharing a path and an is_end flag marking whole words. Insert, search and prefix search are O(L) in the word length, which makes it ideal for autocomplete.', duration: 12500 },
  ],
  Scene,
});

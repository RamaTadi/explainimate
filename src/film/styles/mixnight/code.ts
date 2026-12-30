/** The small Python programs in the dock: which lines are shown, which one runs when, and what it changes. Times are film seconds and match the 3D blocks. */
export type Hue = 'Y' | 'G' | 'R' | 'B' | 'P';
export type Watch = [name: string, value: string][];
export interface Step {
  at: number;
  /** 1-based line that runs. */
  line: number;
  /** Highlighter colour: the colour of the blocks that are acting. */
  hue?: Hue;
  watch?: Watch; out?: string;
  /** Point in the 3D scene (local to `stop`) that this line touches; a chalk thread is drawn to it. */
  to?: [number, number, number];
}
export interface Page { from: number; stop: number; file: string; code: string[]; steps: Step[] }

const range = <T,>(n: number, f: (i: number) => T | T[]): T[] => Array.from({ length: n }, (_, i) => f(i)).flat() as T[];
const list = (a: (string | number)[]) => `[${a.join(', ')}]`;

const NUMS = [5, 3, 9];
const PUSH = [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1];
const VALS = [12, 7, 31, 5, 20];
const ADDR = ['$340', '$64', '$512', '$128', '$800'];
const DFS = [4, 2, 1, 3, 6, 5, 7];
const BFS = [4, 2, 6, 1, 3, 5, 7];
const QUEUES = ['2, 6', '6, 1, 3', '1, 3, 5, 7', '3, 5, 7', '5, 7', '7', ''];
const TOPICS = ['sorting', 'searching', 'heaps', 'recursion', 'bits'];
const NAMES = [['alice', 510, 6, 1, 138, 'B'], ['brad', 409, 1, 2, 141, 'Y'], ['cleo', 419, 3, 3, 144, 'R']] as const;
const BUCKET = (b: number): [number, number, number] => [5.4 + ((b % 4) - 1.5) * 3.5, (b < 4 ? 3.45 : 0.35) + 2.3, 1.2];

export const PAGES: Page[] = [
  {
    from: 3.4, stop: 0, file: 'today.py',
    code: ['# three taps, three structures', 'contacts["mom"]         # a hash map', 'actions.pop()           # a stack', 'route("home", "work")   # a graph'],
    steps: [
      { at: 5.8, line: 2, hue: 'B', out: '"555 0134"', watch: [['app', 'contacts'], ['uses', 'hash map']], to: [-1, 2.6, 1] },
      { at: 8.8, line: 3, hue: 'Y', out: '"crop" undone', watch: [['app', 'undo'], ['uses', 'stack']], to: [4.6, 5.4, 1] },
      { at: 10.8, line: 4, hue: 'G', out: '3 roads', watch: [['app', 'maps'], ['uses', 'graph']], to: [10.7, 2, 1] },
    ],
  },
  {
    from: 15, stop: 1, file: 'ram.py',
    code: ['ram = bytearray(1024)     # 1024 tiny boxes', '', 'ram[2] = ord("a")         # one letter, one box', 'print(ram[2])', 'print(f"{ram[2]:08b}")    # the same, as 8 bits'],
    steps: [
      { at: 16.6, line: 1, hue: 'P', watch: [['boxes', '1024'], ['first', '$0']] },
      { at: 21.7, line: 3, watch: [['boxes', '1024'], ['ram[2]', '97']], to: [-6.8, 4, 0.8] },
      { at: 23, line: 4, out: '97' }, { at: 24.6, line: 5, out: '01100001', to: [-6.8, 6.2, 0.6] },
    ],
  },
  {
    from: 28.4, stop: 1, file: 'ram.py',
    code: ['for i, n in enumerate([5, 3, 9]):', '    a = 4 + i * 4           # 4 boxes each', '    ram[a:a+4] = n.to_bytes(4, "big")', '    print("starts at", a)'],
    steps: range<Step>(3, (i) => {
      const at = 29.5 + i * 1.2, w: Watch = [['i', `${i}`], ['n', `${NUMS[i]}`], ['a', `${4 + i * 4}`]];
      return [{ at, line: 2, hue: 'P', watch: w }, { at: at + 0.45, line: 3, watch: w, to: [(4 + i * 4 - 4.5) * 1.7, 4, 0.7] }, { at: at + 0.85, line: 4, hue: 'P', watch: w, out: `starts at ${4 + i * 4}` }];
    }),
  },
  {
    from: 35, stop: 1, file: 'ram.py',
    code: ['tabs = []', 'for n in range(1, 41):    # 40 open tabs', '    tabs.append(load_page(n))'],
    steps: [{ at: 35.7, line: 1, watch: [['tabs open', '0']] }, ...range<Step>(8, (i) => ({ at: 36.2 + i * 0.34, line: 3, hue: (['P', 'B', 'G', 'R'] as const)[i % 4], watch: [['tabs open', `${(i + 1) * 5}`]] }))],
  },
  {
    from: 40, stop: 2, file: 'array.py',
    code: ['arr = [5, 2, 9, 4, 7, 1, 8, 3]', 'start, size = 100, 4', 'for i in (5, 2):', '    address = start + i * size', '    print(arr[i])         # one jump'],
    steps: [
      { at: 41.4, line: 1, watch: [['items', '8']] }, { at: 45, line: 2, hue: 'P', watch: [['start', '$100'], ['size', '4 bytes']] },
      { at: 47, line: 3, hue: 'B', watch: [['start', '$100'], ['size', '4 bytes'], ['i', '5']] },
      { at: 47.7, line: 4, hue: 'P', watch: [['start', '$100'], ['size', '4 bytes'], ['i', '5'], ['address', '$120']] },
      { at: 48.7, line: 5, hue: 'G', out: '1', to: [3.2, 3.9, 1] },
      { at: 51.2, line: 3, hue: 'B', watch: [['start', '$100'], ['size', '4 bytes'], ['i', '2'], ['address', '$120']] },
      { at: 51.8, line: 4, hue: 'P', watch: [['start', '$100'], ['size', '4 bytes'], ['i', '2'], ['address', '$108']] },
      { at: 52.7, line: 5, hue: 'G', out: '9', to: [-3.2, 3.9, 1] },
    ],
  },
  {
    from: 55.2, stop: 2, file: 'photo.py',
    code: ['photo = load_pixels("sunset.jpg")', 'print(len(photo))', 'print(photo[3])           # near the start', 'print(photo[137])         # far along, same cost'],
    steps: [
      { at: 56.6, line: 1, hue: 'P', watch: [['pixels', '198']] }, { at: 57.9, line: 2, out: '198' },
      { at: 59.2, line: 3, hue: 'G', out: '(43, 47, 107)', watch: [['pixels', '198'], ['jumps', '1']], to: [-4.5, 8.7, 1.3] },
      { at: 61.4, line: 4, hue: 'G', out: '(255, 190, 107)', watch: [['pixels', '198'], ['jumps', '1']], to: [2, 3, 1.3] },
    ],
  },
  {
    from: 65, stop: 3, file: 'grow.py',
    code: ['data, size, cap = [3, 8, 1, 6], 4, 4', 'x = 9', 'if size == cap:            # full!', '    cap = cap * 2', '    new = [None] * cap', '    for i in range(size):', '        new[i] = data[i]   # copy', '    data = new', 'data[size] = x', 'size += 1'],
    steps: [
      { at: 66.4, line: 1, watch: [['size', '4'], ['cap', '4']] }, { at: 68, line: 2, hue: 'B', watch: [['size', '4'], ['cap', '4'], ['x', '9']] },
      { at: 69.3, line: 3, hue: 'R', out: 'full!' }, { at: 71, line: 4, hue: 'G', watch: [['size', '4'], ['cap', '8'], ['x', '9']] }, { at: 71.7, line: 5, hue: 'G', to: [3.3, 0.6, -0.8] },
      ...range<Step>(4, (i) => ({ at: 73.2 + i * 0.85, line: 7, watch: [['size', '4'], ['cap', '8'], ['x', '9'], ['i', `${i}`]] })),
      { at: 76.7, line: 8, hue: 'G', watch: [['size', '4'], ['cap', '8'], ['x', '9']] },
      { at: 77.4, line: 9, hue: 'B', out: 'stored 9' }, { at: 78.3, line: 10, watch: [['size', '5'], ['cap', '8'], ['x', '9']] },
    ],
  },
  {
    from: 80, stop: 3, file: 'cost.py',
    code: ['writes = 0', 'for x in range(16):', '    writes += append(feed, x)', 'print(writes / 16)        # average per add'],
    steps: [
      ...range<Step>(16, (i) => { const c = PUSH[i]!; return { at: 80.9 + i * 0.27, line: 3, hue: c > 1 ? 'R' : 'G', watch: [['x', `${i}`], ['this add', `${c}`], ['writes', `${PUSH.slice(0, i + 1).reduce((a, b) => a + b, 0)}`]] }; }),
      { at: 85.8, line: 4, out: '1.9375' },
    ],
  },
  {
    from: 90, stop: 4, file: 'linked.py',
    code: ['class Node:', '    def __init__(self, val, next=None):', '        self.val = val      # the item', '        self.next = next    # address of the next'],
    steps: [
      { at: 91.2, line: 3, hue: 'B', watch: [['val', '20']] },
      ...range<Step>(4, (i) => ({ at: 93 + i * 0.7, line: 4, hue: 'P', watch: [['val', `${VALS[i]}`], ['next', ADDR[i + 1]!]] })),
      { at: 95.9, line: 4, hue: 'P', watch: [['val', '20'], ['next', 'None']] },
    ],
  },
  {
    from: 96.2, stop: 4, file: 'linked.py',
    code: ['node, steps = head, 0', 'while node.val != 20:', '    node = node.next      # follow the pointer', '    steps += 1', 'print("found after", steps, "links")'],
    steps: [
      { at: 97, line: 1, watch: [['node', '$340'], ['node.val', '12'], ['steps', '0']] },
      ...range<Step>(4, (i) => {
        const at = 97.5 + i * 1.9;
        return [{ at, line: 3, hue: 'P', watch: [['node', ADDR[i]!], ['node.val', `${VALS[i]}`], ['steps', `${i}`]] }, { at: at + 1.37, line: 4, watch: [['node', ADDR[i + 1]!], ['node.val', `${VALS[i + 1]}`], ['steps', `${i + 1}`]] }] as Step[];
      }),
      { at: 105, line: 5, hue: 'R', out: 'found after 4 links' },
    ],
  },
  {
    from: 106.5, stop: 4, file: 'linked.py',
    code: ['new = Node(99)', 'new.next = head           # one new link', 'head = new', '', 'play(head)                # knows the next song'],
    steps: [
      { at: 107, line: 1, hue: 'G', watch: [['new', '$256'], ['head', '$340']], to: [-14.6, 3, 0] }, { at: 108, line: 2, hue: 'G', watch: [['new', '$256'], ['new.next', '$340'], ['head', '$340']] },
      { at: 109.2, line: 3, hue: 'G', watch: [['new', '$256'], ['new.next', '$340'], ['head', '$256']] }, { at: 111.4, line: 5, hue: 'R', out: 'playing 99' }, { at: 113, line: 5, hue: 'R', out: 'up next: 12' },
    ],
  },
  {
    from: 115, stop: 5, file: 'undo.py',
    code: ['undo = []', 'undo.append("type")', 'undo.append("bold")', 'undo.append("paste")', 'undo.append("crop")', 'print(undo.pop())         # newest first', 'print(undo.pop())'],
    steps: [
      ...['type', 'bold', 'paste', 'crop'].map((s, i): Step => ({ at: 116.1 + i * 1.25, line: i + 2, hue: (['B', 'P', 'Y', 'R'] as const)[i], watch: [['size', `${i + 1}`], ['top', s]] })),
      { at: 121.6, line: 6, hue: 'R', out: 'crop', watch: [['size', '3'], ['top', 'paste']], to: [2.6, 1.6, 3] }, { at: 123.1, line: 7, hue: 'Y', out: 'paste', watch: [['size', '2'], ['top', 'bold']], to: [2.6, 1.6, 3] },
    ],
  },
  {
    from: 124.4, stop: 5, file: 'line.py',
    code: ['line = deque([1, 2, 3, 4, 5, 6])', 'for new in range(7, 13):', '    first = line.popleft()   # front leaves', '    line.append(new)         # joins the back', '    print("served", first)'],
    steps: [
      { at: 125.5, line: 1, hue: 'B', watch: [['line', '1 2 3 4 5 6']] },
      ...range<Step>(6, (i) => {
        const at = 126.6 + i * 1.5, q = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k).join(' ');
        return [{ at, line: 3, hue: 'G', watch: [['line', q(i + 2, i + 6)], ['first', `${i + 1}`]] }, { at: at + 0.5, line: 4, hue: 'R', watch: [['line', q(i + 2, i + 7)], ['first', `${i + 1}`]] }, { at: at + 0.9, line: 5, out: `served ${i + 1}` }] as Step[];
      }),
    ],
  },
  {
    from: 135, stop: 6, file: 'users.py',
    code: ['buckets = [None] * 8', 'def slot(name):', '    total = sum(ord(ch) for ch in name)', '    return total % 8        # remainder: 0 to 7', 'for name, value in users:', '    buckets[slot(name)] = (name, value)'],
    steps: [
      { at: 136.6, line: 1, hue: 'B', watch: [['buckets', '8 empty']] },
      ...NAMES.flatMap(([n, total, b, v, at, hue]): Step[] => [
        { at, line: 5, hue, watch: [['name', n], ['value', `${v}`]] }, { at: at + 0.85, line: 3, hue: 'P', watch: [['name', n], ['value', `${v}`], ['total', `${total}`]] },
        { at: at + 1.35, line: 4, hue: 'P', watch: [['name', n], ['value', `${v}`], ['total', `${total}`], ['slot', `${b}`]] }, { at: at + 2.1, line: 6, hue, to: BUCKET(b) },
      ]),
    ],
  },
  {
    from: 147, stop: 6, file: 'login.py',
    code: ['i = slot("alice")         # 510 % 8 = 6', 'print(buckets[i])         # no searching', '', 'print(len(everyone))', 'everyone["alice"]         # still one jump'],
    steps: [
      { at: 147.8, line: 1, hue: 'P', watch: [['name', 'alice'], ['i', '...']] }, { at: 148.8, line: 1, hue: 'P', watch: [['name', 'alice'], ['i', '6']] },
      { at: 149.7, line: 2, hue: 'G', out: "('alice', 1)", watch: [['name', 'alice'], ['i', '6'], ['found', '1']] },
      { at: 151, line: 4, hue: 'B', out: '1000000', watch: [['users', '1000000'], ['jumps', '0']] }, { at: 152.6, line: 5, hue: 'G', out: '1', watch: [['users', '1000000'], ['jumps', '1']] },
    ],
  },
  {
    from: 155, stop: 7, file: 'walk.py',
    code: ['def dfs(node):              # deep first', '    if node is None: return', '    print(node.val)', '    dfs(node.left)', '    dfs(node.right)'],
    steps: range<Step>(7, (i) => ({ at: 157.6 + i * 0.36, line: 3, out: DFS.slice(0, i + 1).join(' '), watch: [['node.val', `${DFS[i]}`], ['visited', `${i + 1} of 7`]] })),
  },
  {
    from: 160.5, stop: 7, file: 'walk.py',
    code: ['line = deque([root])        # level by level', 'while line:', '    node = line.popleft()', '    print(node.val)', '    line.extend(node.children)'],
    steps: range<Step>(7, (i) => ({ at: 161.1 + i * 0.36, line: i % 2 ? 5 : 4, hue: 'G', out: BFS.slice(0, i + 1).join(' '), watch: [['node.val', `${BFS[i]}`], ['line', QUEUES[i] || 'empty']] })),
  },
  {
    from: 163.8, stop: 7, file: 'route.py',
    code: ['def route(home, work):', '    paths = deque([[home]])', '    while paths:', '        path = paths.popleft()   # shortest first', '        if path[-1] == work: return path', '        for n in roads[path[-1]]:', '            paths.append(path + [n])'],
    steps: [
      { at: 164.9, line: 1, watch: [['home', '1'], ['work', '7']] },
      ...[[1], [1, 3], [1, 3, 5]].map((p, i): Step => ({ at: 165.9 + i * 0.75, line: i % 2 ? 7 : 4, watch: [['work', '7'], ['path', list(p)]] })),
      { at: 168.2, line: 5, hue: 'G', out: '[1, 3, 5, 7]', watch: [['work', '7'], ['path', '[1, 3, 5, 7]']] },
    ],
  },
  {
    from: 169.9, stop: 8, file: 'big_o.py',
    code: ['arr[5]                    # O(1): one step', 'for x in arr:             # O(n): n steps', '    look(x)', 'for a in arr:             # O(n²): n x n steps', '    for b in arr:', '        compare(a, b)'],
    steps: [
      { at: 170.7, line: 1, hue: 'G', watch: [['n', '8'], ['steps', '1']] }, { at: 171.7, line: 3, watch: [['n', '8'], ['steps', '8']] }, { at: 172.7, line: 6, hue: 'R', watch: [['n', '8'], ['steps', '64']] },
      { at: 173.6, line: 6, hue: 'R', watch: [['n', '1000'], ['steps', '1000000']] },
    ],
  },
  {
    from: 174.3, stop: 8, file: 'next.py',
    code: ['topics = ["sorting", "searching", "heaps",', '          "recursion", "bits"]', 'for t in topics:', '    draw_it(t)              # one picture at a time', 'print("see you there")'],
    steps: [
      ...TOPICS.map((s, i): Step => ({ at: 174.8 + i * 0.5, line: 4, hue: (['B', 'Y', 'P', 'G', 'R'] as const)[i], watch: [['t', s]] })),
      { at: 177.6, line: 5, hue: 'G', out: 'see you there' },
    ],
  },
];

/** Chalk headings along the top. */
export const TITLES: [number, number, string][] = [
  [4, 14.7, 'Every tap uses data structures'], [15.2, 39.7, 'RAM: one long row of boxes'], [40.2, 64.7, 'Arrays: items side by side'], [65.2, 89.7, 'Growing without breaking'],
  [90.2, 114.7, 'Linked lists: follow the pointers'], [115.2, 124.4, 'Stack: last in, first out'], [124.7, 134.7, 'Queue: first in, first out'], [135.2, 154.7, 'Hash maps: jump to the answer'],
  [155.2, 163.7, 'Trees: things that branch'], [163.9, 169.7, 'Graphs: connected dots'], [170.2, 181, 'Big-O: how the work grows'],
];

/** One plain sentence at a time, chalked just above the code dock. */
export const CAPTIONS: [number, string][] = [
  [4.2, 'Finding a [b:contact]...'], [7, '...hitting [o:undo]...'], [9.4, '...or getting a [g:route] on a map.'], [11.8, 'It is all boxes, arrows and a few good ideas.'],
  [15.4, 'Your running apps keep their data here.'], [18.4, 'Every box has a number: its [p:address].'], [21.6, 'One box holds one [o:byte]. Look inside...'], [24.6, '8 [o:bits], each a 0 or a 1. Together they spell "a".'], [29, 'A whole number usually fills [p:4 boxes] in a row.'], [33, 'So the next one starts [p:4 addresses later].'], [36, '40 open browser tabs? That is a lot of boxes.'],
  [40.4, 'An array keeps its items in [o:neighbouring] boxes.'], [44.6, 'Evenly spaced, so finding one is simple maths.'], [47.2, 'Item 5? [g:Jump straight there.]'], [51.2, 'Item 2? Exactly the same effort.'], [55.6, 'A photo is a huge array of [o:pixels].'], [59, 'Near the start...'], [61.2, '...or far along: [g:the same tiny time.]'],
  [65.4, 'This array has room for exactly 4 items.'], [68.4, 'A fifth one arrives. [r:No space!]'], [71, 'So we ask for a row [g:twice as big]...'], [73.2, '...and copy every item across.'], [77.2, 'Now there is room to spare.'], [80.6, '[r:Copying] is slow, but it happens [g:rarely].'], [85.4, 'Averaged out, each add stays [g:cheap].'], [87.7, 'So an endless feed can keep [g:growing].'],
  [90.4, 'These items can live [b:anywhere] in memory.'], [93.2, 'Each one holds a [p:pointer]: the address of the next.'], [97, 'To reach item 5 you must walk [o:every link].'], [106.7, 'But adding at the front takes [g:one new link].'], [111, 'A playlist is a chain too: each song knows the next.'],
  [115.4, 'Every edit you make goes on [g:top] of the pile.'], [120.8, 'Undo removes the [r:newest] one first.'], [125, 'Whoever joins first is served first.'], [129.6, 'Printers and food orders wait their turn like this.'],
  [135.4, 'Eight numbered [b:buckets] and one clever machine.'], [138.6, 'A [p:hash function] turns a name into a bucket number.'], [143, 'Every name gets its own spot.'], [147.2, 'Looking for alice? [g:No searching.] Just go to 6.'], [150.4, 'That is how a login finds you among [g:millions].'],
  [155.4, 'Folders inside folders make a tree.'], [157.5, '[o:Depth-first]: go deep, then turn back.'], [160.9, '[g:Breadth-first]: spread out level by level.'], [163.9, 'Join the dots freely and you get a graph.'], [165.9, 'Breadth-first finds the route with the [o:fewest stops].'],
  [170.4, '[g:O(1)] stays flat, [o:O(n)] climbs, [r:O(n²)] explodes.'], [174.4, 'Next: sorting, searching, [p:dynamic programming]...'], [177.7, '...slowly, one picture at a time.'],
];

/** Sticky notes for the facts worth keeping. */
export const STICKIES: { a: number; b: number; big: string; small: string; hue: Hue }[] = [
  { a: 25.2, b: 28.4, big: '1 byte', small: '= 8 bits', hue: 'Y' }, { a: 31.6, b: 35, big: '4 bytes', small: '1 whole number', hue: 'P' },
  { a: 53.4, b: 55.2, big: 'O(1)', small: 'constant time', hue: 'G' }, { a: 62, b: 64.8, big: 'O(1)', small: 'constant time', hue: 'G' },
  { a: 72.2, b: 77.2, big: 'x 2', small: 'double, then copy', hue: 'Y' }, { a: 81.6, b: 86, big: '16 adds', small: 'bar = writes', hue: 'B' }, { a: 86.6, b: 89.8, big: 'O(1)', small: 'on average', hue: 'G' },
  { a: 104, b: 106.8, big: 'O(n)', small: 'grows with length', hue: 'R' }, { a: 109, b: 114.8, big: 'O(1)', small: 'add at the front', hue: 'G' },
  { a: 121.8, b: 124.5, big: 'undo', small: 'is a stack', hue: 'Y' }, { a: 129.8, b: 134.8, big: 'O(1)', small: 'join and leave', hue: 'G' },
  { a: 151.6, b: 154.8, big: 'O(1)', small: 'on average', hue: 'G' },
];

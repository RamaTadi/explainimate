/** What the notepad types, which line runs when, and every title and caption. Times are film seconds; beats.ts moves the blocks at the same moments. */
export type Watch = [name: string, value: string][];
export interface Step { at: number; line: number; out?: string; watch?: Watch }
export interface Page {
  from: number; to: number; file: string;
  code: string[];
  /** Lines a..b (1-based) are typed during [from, to]. */
  typing: { from: number; to: number; a: number; b: number }[];
  steps: Step[];
}

/** Moments shared by the code and the blocks. */
export const TAP = [4.8, 7.4, 10];
export const LINK = { build: 92.5, gap: 0.9, walk: 98.9, step: 1.7, front: 107.8 };
export const KEYS = [
  { k: 'alice', v: '1', b: 6, total: 510, at: 137.8 },
  { k: 'brad', v: '2', b: 1, total: 409, at: 140.6 },
  { k: 'dan', v: '3', b: 3, total: 307, at: 143 },
] as const;
export const LOOK = 147.2;
/** Writes needed by each of 16 adds to a doubling array that starts with room for one. */
export const COST = [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1];
export const BAR0 = 82.8, BAR = 0.2;
export const DFS = { at: 157.5, gap: 0.38, order: [0, 1, 3, 4, 2, 5, 6] };
export const BFS = { at: 162, gap: 0.27, order: [0, 1, 2, 3, 4, 5, 6] };
export const CITY = { at: 165.7, gap: 0.2, order: [3, 1, 4, 0, 2, 5, 6] };
const L = 'ABCDEFG';
const visits = (o: { at: number; gap: number; order: number[] }, line: number, name: string): Step[] =>
  o.order.map((n, i) => ({ at: o.at + i * o.gap, line, out: o.order.slice(0, i + 1).map((k) => L[k]).join(' '), watch: [['node', L[n]!], [name, String(i + 1)]] as Watch }));

export const PAGES: Page[] = [
  {
    from: 0, to: 15, file: 'phone.py',
    code: ['# one ordinary morning', 'contacts = {"maya": 5550142}', 'undo = ["type", "bold", "crop"]', 'roads = {"home": ["cafe"]}', '', '# tap, tap, tap', 'contacts["maya"]', 'undo.pop()', 'roads["home"]'],
    typing: [{ from: 3.8, to: 5, a: 1, b: 4 }, { from: 5, to: 5.9, a: 6, b: 7 }, { from: 7.4, to: 7.9, a: 8, b: 8 }, { from: 10, to: 10.6, a: 9, b: 9 }],
    steps: [
      { at: 6.2, line: 7, out: '5550142', watch: [['found', 'maya']] },
      { at: 9, line: 8, out: "'crop'", watch: [['found', 'maya'], ['undone', 'crop']] },
      { at: 12, line: 9, out: "['cafe']", watch: [['found', 'maya'], ['undone', 'crop'], ['next', 'cafe']] },
    ],
  },
  {
    from: 15, to: 40, file: 'ram.py',
    code: ['ram = bytearray(16)', '', '# one letter fills one box', 'ram[2] = ord("a")', 'print(f"{ram[2]:08b}")', '', '# a whole number fills four', 'ram[4:8] = (5).to_bytes(4)', 'ram[8:12] = (3).to_bytes(4)', 'print(ram[7], ram[11])'],
    typing: [{ from: 14.9, to: 16, a: 1, b: 1 }, { from: 20, to: 21.8, a: 3, b: 5 }, { from: 28.2, to: 30.2, a: 7, b: 10 }],
    steps: [
      { at: 16.1, line: 1, watch: [['boxes', '16'], ['used', '0']] },
      { at: 22, line: 4, watch: [['boxes', '16'], ['used', '1'], ['ram[2]', '97']] },
      { at: 24.2, line: 5, out: '01100001' },
      { at: 30.4, line: 8, watch: [['boxes', '16'], ['used', '5'], ['ram[4:8]', '5']] },
      { at: 32.2, line: 9, watch: [['boxes', '16'], ['used', '9'], ['ram[8:12]', '3']] },
      { at: 35, line: 10, out: '5 3' },
    ],
  },
  {
    from: 40, to: 65, file: 'array.py',
    code: ['from array import array', 'a = array("i", [5,2,9,4,7,1])', '', 'i = 4', 'print(a[i])     # one jump', '', 'i = 1', 'print(a[i])     # same cost', '', '# a photo: 198 pixels', 'photo = array("i", range(198))', 'photo[3]        # near', 'photo[137]      # far'],
    typing: [{ from: 39.9, to: 41, a: 1, b: 2 }, { from: 46.4, to: 47.7, a: 4, b: 5 }, { from: 51.2, to: 52.2, a: 7, b: 8 }, { from: 55, to: 57, a: 10, b: 13 }],
    steps: [
      { at: 41.1, line: 2, watch: [['start', '$100'], ['size', '4']] },
      { at: 47.8, line: 4, watch: [['start', '$100'], ['size', '4'], ['i', '4']] },
      { at: 48.8, line: 5, out: '7', watch: [['start', '$100'], ['size', '4'], ['i', '4'], ['a[i] at', '$116']] },
      { at: 52.3, line: 7, watch: [['start', '$100'], ['size', '4'], ['i', '1']] },
      { at: 53, line: 8, out: '2', watch: [['start', '$100'], ['size', '4'], ['i', '1'], ['a[i] at', '$104']] },
      { at: 57.1, line: 11, watch: [['pixels', '198']] },
      { at: 59.4, line: 12, watch: [['pixels', '198'], ['jumps', '1']] },
      { at: 61.8, line: 13, watch: [['pixels', '198'], ['jumps', '1']] },
    ],
  },
  {
    from: 65, to: 90, file: 'grow.py',
    code: ['def append(a, size, x):', '    if size == len(a):  # full!', '        new = [None] * 2 * size', '        new[:size] = a  # copy', '        a = new', '    a[size] = x', '    return a, size + 1', '', 'a = [3, 8, 1, 6]', 'a, size = append(a, 4, 9)', 'a, size = append(a, size, 2)', '', 'a, size = [None], 0', 'for x in range(16):', '    a, size = append(a, size, x)'],
    typing: [{ from: 64.9, to: 65.5, a: 9, b: 9 }, { from: 66.2, to: 68.8, a: 1, b: 7 }, { from: 68.8, to: 69.5, a: 10, b: 11 }, { from: 81, to: 82.6, a: 13, b: 15 }],
    steps: [
      { at: 65.6, line: 9, watch: [['size', '4'], ['room', '4']] },
      { at: 69.6, line: 10, watch: [['size', '4'], ['room', '4'], ['x', '9']] },
      { at: 70.6, line: 2 },
      { at: 72.2, line: 3, watch: [['size', '4'], ['room', '8'], ['x', '9']] },
      { at: 74, line: 4 },
      { at: 77, line: 5 },
      { at: 77.8, line: 6 },
      { at: 78.5, line: 7, watch: [['size', '5'], ['room', '8']] },
      { at: 79.2, line: 11, watch: [['size', '5'], ['room', '8'], ['x', '2']] },
      { at: 79.7, line: 6, watch: [['size', '6'], ['room', '8'], ['x', '2']] },
      ...COST.map((c, i): Step => ({ at: BAR0 + i * BAR, line: 15, watch: [['size', String(i + 1)], ['room', String(2 ** Math.ceil(Math.log2(i + 1)))], ['writes', String(c)], ['total', String(COST.slice(0, i + 1).reduce((a, b) => a + b, 0))]] })),
    ],
  },
  {
    from: 90, to: 115, file: 'linked.py',
    code: ['class Node:', '    def __init__(self, val, nxt):', '        self.val = val', '        self.next = nxt', '', 'd = Node("star", None)', 'c = Node("rain", d)', 'b = Node("moon", c)', 'a = Node("sun", b)', 'song = a', 'while song:', '    print(song.val)', '    song = song.next', '', 'a = Node("dawn", a)'],
    typing: [{ from: 89.9, to: 91.3, a: 1, b: 4 }, { from: 91.3, to: 92.4, a: 6, b: 9 }, { from: 96.4, to: 98, a: 10, b: 13 }, { from: 107, to: 107.7, a: 15, b: 15 }],
    steps: [
      { at: 92.5, line: 6, watch: [['d', '$48']] },
      { at: 93.4, line: 7, watch: [['d', '$48'], ['c', '$212']] },
      { at: 94.3, line: 8, watch: [['d', '$48'], ['c', '$212'], ['b', '$96']] },
      { at: 95.2, line: 9, watch: [['d', '$48'], ['c', '$212'], ['b', '$96'], ['a', '$160']] },
      { at: 98.2, line: 10, watch: [['song', '$160'], ['walked', '0']] },
      ...['sun', 'moon', 'rain', 'star'].flatMap((s, i): Step[] => [
        { at: LINK.walk + i * LINK.step, line: 12, out: s },
        { at: LINK.walk + 0.7 + i * LINK.step, line: 13, watch: [['song', ['$96', '$212', '$48', 'None'][i]!], ['walked', String(Math.min(3, i + 1))]] },
      ]),
      { at: LINK.front, line: 15, watch: [['a', '$20'], ['new links', '1']] },
    ],
  },
  {
    from: 115, to: 135, file: 'order.py',
    code: ['undo = []        # a stack', 'undo.append("type")', 'undo.append("bold")', 'undo.append("crop")', 'undo.pop()       # newest', 'undo.pop()', '', 'from collections import deque', 'line = deque(["tea", "rice"])', 'line.append("soup")', 'line.popleft()   # oldest', 'line.append("cake")', 'line.popleft()'],
    typing: [{ from: 114.9, to: 116.2, a: 1, b: 6 }, { from: 123.8, to: 125.3, a: 8, b: 13 }],
    steps: [
      { at: 116.3, line: 1, watch: [['undo', '0 edits']] },
      { at: 116.8, line: 2, watch: [['undo', '1 edit'], ['top', 'type']] },
      { at: 117.8, line: 3, watch: [['undo', '2 edits'], ['top', 'bold']] },
      { at: 118.8, line: 4, watch: [['undo', '3 edits'], ['top', 'crop']] },
      { at: 120.8, line: 5, out: "'crop'", watch: [['undo', '2 edits'], ['top', 'bold']] },
      { at: 122.4, line: 6, out: "'bold'", watch: [['undo', '1 edit'], ['top', 'type']] },
      { at: 125.4, line: 9, watch: [['line', '2 orders'], ['front', 'tea']] },
      { at: 127, line: 10, watch: [['line', '3 orders'], ['front', 'tea']] },
      { at: 128.8, line: 11, out: "'tea'", watch: [['line', '2 orders'], ['front', 'rice']] },
      { at: 130.6, line: 12, watch: [['line', '3 orders'], ['front', 'rice']] },
      { at: 132.2, line: 13, out: "'rice'", watch: [['line', '2 orders'], ['front', 'soup']] },
    ],
  },
  {
    from: 135, to: 155, file: 'login.py',
    code: ['def slot(name):', '    total = sum(map(ord, name))', '    return total % 8', '', 'table = [None] * 8', 'table[slot("alice")] = 1', 'table[slot("brad")] = 2', 'table[slot("dan")] = 3', '', '# log in: no searching', 'table[slot("alice")]'],
    typing: [{ from: 134.9, to: 135.4, a: 5, b: 5 }, { from: 135.6, to: 136.9, a: 1, b: 3 }, { from: 136.9, to: 137.7, a: 6, b: 8 }, { from: 145.7, to: 147, a: 10, b: 11 }],
    steps: [
      { at: 135.5, line: 5, watch: [['buckets', '8']] },
      ...KEYS.flatMap((e, i): Step[] => [
        { at: e.at, line: 6 + i, watch: [['name', e.k]] },
        { at: e.at + 0.8, line: 2, watch: [['name', e.k], ['total', String(e.total)]] },
        { at: e.at + 1.35, line: 3, watch: [['name', e.k], ['total', String(e.total)], ['slot', String(e.b)]] },
        { at: e.at + 1.8, line: 6 + i },
      ]),
      { at: LOOK, line: 11, watch: [['name', 'alice']] },
      { at: LOOK + 0.8, line: 2, watch: [['name', 'alice'], ['total', '510']] },
      { at: LOOK + 1.4, line: 3, watch: [['name', 'alice'], ['total', '510'], ['slot', '6']] },
      { at: LOOK + 2.2, line: 11, out: '1', watch: [['name', 'alice'], ['slot', '6'], ['user no.', '1']] },
    ],
  },
  {
    from: 155, to: 160.9, file: 'tree.py',
    code: ['tree = {"A": "BC", "B": "DE",', '        "C": "FG", "D": "",', '        "E": "", "F": "", "G": ""}', '', 'def dfs(node):       # go deep', '    print(node, end=" ")', '    for n in tree[node]:', '        dfs(n)', '', 'dfs("A")'],
    typing: [{ from: 154.9, to: 156, a: 1, b: 3 }, { from: 156, to: 157.2, a: 5, b: 10 }],
    steps: [{ at: 156, line: 1, watch: [['nodes', '7']] }, { at: 157.25, line: 10 }, ...visits(DFS, 6, 'visited')],
  },
  {
    from: 160.9, to: 170, file: 'route.py',
    code: ['from collections import deque', '', 'def bfs(graph, start):', '    line = deque([start])', '    seen = {start}', '    while line:', '        node = line.popleft()', '        print(node, end=" ")', '        for n in graph[node]:', '            if n not in seen:', '                seen.add(n)', '                line.append(n)', '', 'bfs(tree, "A")', 'bfs(roads, "D")  # a map'],
    typing: [{ from: 160.8, to: 161.7, a: 1, b: 14 }, { from: 164.6, to: 165.4, a: 15, b: 15 }],
    steps: [{ at: 161.75, line: 14 }, ...visits(BFS, 8, 'visited'), { at: 165.45, line: 15 }, ...visits(CITY, 8, 'visited'), { at: 167.2, line: 15, watch: [['from', 'D'], ['to', 'G'], ['stops', '3']] }],
  },
  {
    from: 170, to: 181, file: 'big_o.py',
    code: ['def first(a):       # O(1)', '    return a[0]', '', 'def total(a):       # O(n)', '    for x in a:', '        print(x)', '', 'def pairs(a):       # O(n²)', '    for x in a:', '        for y in a:', '            print(x, y)'],
    typing: [{ from: 169.9, to: 171, a: 1, b: 11 }],
    steps: [
      { at: 171.1, line: 2, watch: [['n', '8'], ['work', '1']] },
      { at: 172.2, line: 6, watch: [['n', '8'], ['work', '8']] },
      { at: 173.3, line: 11, watch: [['n', '8'], ['work', '64']] },
    ],
  },
];

/* "[g:text]" writes in green, "[Y:text]" swipes a highlighter behind it (see pen.ts). */
export const TITLES: [from: number, to: number, text: string][] = [
  [4.2, 14.4, 'Every tap uses [Y:data structures]'],
  [15.1, 39.4, 'RAM: a row of [Y:numbered boxes]'],
  [40.1, 64.4, 'Arrays: items [Y:side by side]'],
  [65.1, 89.4, 'Growing without [Y:breaking]'],
  [90.1, 114.4, 'Linked lists: [Y:follow the links]'],
  [115.1, 123.5, 'Stack: [Y:last in, first out]'],
  [124.5, 134.4, 'Queue: [Y:first in, first out]'],
  [135.1, 154.4, 'Hash maps: [Y:jump to the answer]'],
  [155.1, 163.8, 'Trees: things that [Y:branch]'],
  [164.2, 169.4, 'Graphs: [Y:connected dots]'],
  [170.1, 174.9, 'Big-O: how [Y:work] grows'],
  [175, 181, 'Up next: [Y:the full film]'],
];

export const CAPTIONS: [from: number, to: number, text: string][] = [
  [4.4, 7.2, 'Searching your [b:contacts]...'],
  [7.2, 9.8, '...hitting [o:undo]...'],
  [9.8, 12, '...or finding a [g:route] on a map.'],
  [12, 14.5, 'It is all boxes, arrows and a few good ideas.'],
  [15.2, 18, 'Your running apps keep their data here.'],
  [18, 21.6, 'Every box has a number: its [p:address].'],
  [21.6, 24, 'One box holds one [o:byte]. Look inside...'],
  [24, 28.4, '8 [o:bits], each a 0 or a 1. Together they spell "a".'],
  [28.4, 32.8, 'A whole number usually fills [p:4 boxes] in a row.'],
  [32.8, 36, 'So the next number starts [p:4 addresses later].'],
  [36, 39.5, '40 open browser tabs? That is a lot of boxes!'],
  [40.2, 44, 'An array keeps its items in [o:neighbouring] boxes.'],
  [44, 47.6, 'Evenly spaced, so finding one is simple maths.'],
  [47.6, 51.4, 'Item 4? One small sum, one jump.'],
  [51.4, 55, 'Item 1? Exactly the same effort.'],
  [55.2, 59, 'A photo is a huge array of [o:pixels].'],
  [59, 61.4, 'Near the start...'],
  [61.4, 64.5, '...or far along: [g:the same tiny time].'],
  [65.2, 69.4, 'This array has room for exactly 4 items.'],
  [69.4, 72, 'A fifth one arrives. [r:No space!]'],
  [72, 73.9, 'So we ask for a row [g:twice as big]...'],
  [73.9, 77.4, '...and copy every item across.'],
  [77.4, 81, 'Room to spare: the next add is [g:one quick write].'],
  [81.6, 86, '[r:Copying] is slow, but it happens [g:rarely].'],
  [86, 89.5, 'On average each add is cheap. Scroll on, social feed!'],
  [90.2, 92.4, 'These items can live [b:anywhere] in memory.'],
  [92.4, 97, 'Each one holds a [p:pointer]: the address of the next.'],
  [97, 104.2, 'To reach the last song you walk [r:every link].'],
  [104.2, 107, '500 songs? Up to 500 little steps.'],
  [107, 111, 'But adding at the front takes [g:one new link].'],
  [111, 114.5, 'A playlist is a chain: each song knows the next.'],
  [115.2, 120.2, 'Every edit you make goes on [b:top] of the pile.'],
  [120.2, 123.6, 'Undo takes the [g:newest] one off first.'],
  [124.6, 128.4, 'Whoever joins first is served first.'],
  [128.4, 134.5, 'Printers and food orders wait in line like this.'],
  [135.2, 137.7, 'Eight numbered [b:buckets] and one clever machine.'],
  [137.7, 142.6, 'A [p:hash function] turns a name into a bucket number.'],
  [142.6, 147, 'Every name gets its own spot.'],
  [147, 150.4, 'Looking for alice? [g:No searching.] Go straight to 6.'],
  [150.4, 154.5, 'That is how login finds you among [g:millions].'],
  [155.2, 157.4, 'Folders inside folders make a tree.'],
  [157.4, 160.9, '[o:Depth-first]: go deep, then turn back.'],
  [160.9, 164, '[g:Breadth-first]: spread out level by level.'],
  [164, 166.8, 'Join the dots freely and you get a graph.'],
  [166.8, 169.5, 'That is how a map finds you a [o:short route].'],
  [170.2, 174.8, '[g:O(1)] stays flat, [o:O(n)] climbs, [r:O(n²)] explodes.'],
  [174.8, 177.8, 'Next: sorting, heaps, bit tricks...'],
  [177.8, 181, '...slowly, one picture at a time.'],
];

/** Hand-written side remarks on the picture: big line, small line, colour key. */
export const STAMPS: [from: number, to: number, big: string, small: string, colour: 'g' | 'o' | 'r' | 'p'][] = [
  [25.2, 28.2, '1 byte', '= 8 bits', 'o'],
  [61.9, 64.4, 'O(1)', 'constant time', 'g'],
  [86.8, 89.4, 'O(1)', 'on average', 'g'],
  [104.6, 106.9, 'O(n)', 'grows with length', 'r'],
  [108.8, 111.2, 'O(1)', 'add at the front', 'g'],
  [150.4, 154.4, 'O(1)', 'on average', 'g'],
];

/** The array sum, worked out by hand above the blocks. */
export const SUMS: [from: number, to: number, text: string][] = [
  [44.8, 48.5, '[p:address] = start + [b:i] × size'],
  [48.5, 52, '[p:$116] = 100 + [b:4] × 4'],
  [52.6, 55, '[p:$104] = 100 + [b:1] × 4'],
];

/** 0..1 presence of the notepad: it slides in after the opening and leaves before the finale. */
export const NOTEPAD = { inAt: 3, outAt: 174.4, d: 0.9 };

/** What the monitor shows: the Python of each beat, which line runs when, what it prints and which variables change. Times are film seconds. */
export type Watch = [name: string, value: string][];
export interface Step { at: number; line: number; out?: string; in?: string; watch?: Watch }
export interface Program {
  from: number; to: number; file: string; code: string[];
  /** Lines a..b (1-based) are typed during [from, to]. */
  typing: { from: number; to: number; a: number; b: number }[];
  steps: Step[];
}

/** Writes per add when a list starts with room for one item and doubles each time it is full. */
export const PUSH_COST = [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1];
export const PUSH_AT = (i: number) => 81.4 + i * 0.26;
const pushSteps: Step[] = PUSH_COST.map((c, i) => {
  const writes = PUSH_COST.slice(0, i + 1).reduce((a, b) => a + b, 0);
  return { at: PUSH_AT(i), line: c > 1 ? 9 : 11, watch: [['adds', String(i + 1)], ['writes', String(writes)]] };
});

const arr = (i: string, v?: string): Watch => [['start', '$100'], ['i', i], ...(v ? [['nums[i]', v] as [string, string]] : [])];

/** One key through slot(): the four moments the hash machine reacts to. */
const slotSteps = (at: number, line: number, key: string, total: string, slot: string): Step[] => [
  { at, line, watch: [['key', key]] },
  { at: at + 0.8, line: 4, watch: [['key', key], ['total', total]] },
  { at: at + 1.3, line: 5, watch: [['key', key], ['total', total], ['slot', slot]] },
];

export const PROGRAMS: Program[] = [
  {
    from: 0, to: 15, file: 'three_taps.py',
    code: ['# tap 1: find a friend', 'contacts = {"mia": "555-0142"}', 'print(contacts["mia"])', '', '# tap 2: undo', 'actions = ["type", "bold"]', 'print(actions.pop())', '', '# tap 3: find a route', 'roads = {"home": ["park"]}', 'print(roads["home"])'],
    typing: [{ from: 4.3, to: 5.5, a: 1, b: 3 }, { from: 7, to: 8.1, a: 5, b: 7 }, { from: 9.9, to: 10.9, a: 9, b: 11 }],
    steps: [
      { at: 5.6, line: 2, watch: [['contacts', '1 name']] },
      { at: 6.3, line: 3, out: '555-0142', watch: [['contacts', '1 name']] },
      { at: 8.2, line: 6, watch: [['actions', '2 items']] },
      { at: 9.2, line: 7, out: 'bold', watch: [['actions', '1 item']] },
      { at: 11, line: 10, watch: [['roads', '1 place']] },
      { at: 11.8, line: 11, out: "['park']", watch: [['roads', '1 place']] },
    ],
  },
  {
    from: 15, to: 40, file: 'ram.py',
    code: ['# 16 boxes, one byte each', 'ram = bytearray(16)', '', '# one letter fits in one box', 'ram[2] = ord("a")', 'print(f"{ram[2]:08b}")', '', '# a number fills four boxes', 'n = 1000', 'ram[4:8] = n.to_bytes(4, "big")', 'm = 7', 'ram[8:12] = m.to_bytes(4, "big")'],
    typing: [{ from: 14.8, to: 16, a: 1, b: 2 }, { from: 20, to: 21.8, a: 4, b: 6 }, { from: 28.2, to: 30, a: 8, b: 12 }],
    steps: [
      { at: 16.2, line: 2, watch: [['boxes', '16'], ['used', '0']] },
      { at: 22, line: 5, watch: [['boxes', '16'], ['used', '1'], ['ram[2]', '97']] },
      { at: 23.8, line: 6, out: '01100001', watch: [['boxes', '16'], ['used', '1'], ['ram[2]', '97']] },
      { at: 30.2, line: 9, watch: [['used', '1'], ['n', '1000']] },
      { at: 30.9, line: 10, watch: [['used', '5'], ['n', '1000']] },
      { at: 33.2, line: 11, watch: [['used', '5'], ['n', '1000'], ['m', '7']] },
      { at: 33.8, line: 12, watch: [['used', '9'], ['n', '1000'], ['m', '7']] },
      { at: 36.6, line: 0, in: 'tabs = [Tab() for _ in range(40)]', watch: [['tabs', '40'], ['used', 'a lot']] },
    ],
  },
  {
    from: 40, to: 65, file: 'array.py',
    code: ['from array import array', 'nums = array("i", [5, 2, 9, 4,', '                   7, 1, 8, 3])', '', '# address = start + i * 4', 'i = 5', 'print(nums[i])', '', 'i = 2', 'print(nums[i])', '', '# a photo: one long array', 'photo = array("i", range(198))', 'print(photo[137])'],
    typing: [{ from: 39.7, to: 40.9, a: 1, b: 3 }, { from: 45.8, to: 47.2, a: 5, b: 7 }, { from: 51.2, to: 52, a: 9, b: 10 }, { from: 54.6, to: 56, a: 12, b: 14 }],
    steps: [
      { at: 41, line: 2, watch: [['start', '$100'], ['item size', '4 bytes']] },
      { at: 42.2, line: 3, watch: [['start', '$100'], ['item size', '4 bytes']] },
      { at: 47.4, line: 6, watch: arr('5') },
      { at: 48, line: 7, watch: arr('5') },
      { at: 49.1, line: 7, out: '1', watch: arr('5', '1') },
      { at: 52.1, line: 9, watch: arr('2') },
      { at: 52.5, line: 10, watch: arr('2') },
      { at: 53.5, line: 10, out: '9', watch: arr('2', '9') },
      { at: 56.2, line: 13, watch: [['pixels', '198']] },
      { at: 60.4, line: 14, out: '137', watch: [['pixels', '198'], ['jumps', '1']] },
    ],
  },
  {
    from: 65, to: 90, file: 'grow.py',
    code: ['size, cap = 4, 4', 'data = [3, 8, 1, 6]', '', 'def append(x):', '    global data, size, cap', '    if size == cap:  # full!', '        cap *= 2', '        new = [None] * cap', '        new[:size] = data  # copy', '        data = new', '    data[size] = x', '    size += 1', '', 'append(9)'],
    typing: [{ from: 64.7, to: 65.6, a: 1, b: 2 }, { from: 66.8, to: 69.3, a: 4, b: 14 }],
    steps: [
      { at: 65.7, line: 1, watch: [['size', '4'], ['cap', '4']] },
      { at: 66.1, line: 2, watch: [['size', '4'], ['cap', '4']] },
      { at: 69.4, line: 14, watch: [['x', '9'], ['size', '4'], ['cap', '4']] },
      { at: 70, line: 6, watch: [['x', '9'], ['size', '4'], ['cap', '4']] },
      { at: 71.7, line: 7, watch: [['x', '9'], ['size', '4'], ['cap', '8']] },
      { at: 72.3, line: 8, watch: [['x', '9'], ['size', '4'], ['cap', '8']] },
      { at: 73.6, line: 9, watch: [['x', '9'], ['size', '4'], ['cap', '8']] },
      { at: 77.2, line: 10, watch: [['x', '9'], ['size', '4'], ['cap', '8']] },
      { at: 77.8, line: 11, watch: [['x', '9'], ['size', '4'], ['cap', '8']] },
      { at: 78.7, line: 12, watch: [['x', '9'], ['size', '5'], ['cap', '8']] },
      { at: 80.4, line: 0, in: 'for x in range(16): append(x)', watch: [['adds', '0'], ['writes', '0']] },
      ...pushSteps,
      { at: 86, line: 0, watch: [['adds', '16'], ['writes', '31'], ['average', 'about 2']] },
    ],
  },
  {
    from: 90, to: 115, file: 'playlist.py',
    code: ['class Node:', '    def __init__(self, val, nxt):', '        self.val = val', '        self.next = nxt', '', 'd = Node("star", None)', 'c = Node("rain", d)', 'b = Node("moon", c)', 'a = Node("sun", b)', '', 'song = a', 'while song:', '    print(song.val)', '    song = song.next'],
    typing: [{ from: 89.8, to: 92.2, a: 1, b: 9 }, { from: 97, to: 98.4, a: 11, b: 14 }],
    steps: [
      { at: 92.4, line: 6, watch: [['d', '$48']] },
      { at: 93.3, line: 7, watch: [['d', '$48'], ['c', '$212']] },
      { at: 94.3, line: 8, watch: [['c', '$212'], ['b', '$96']] },
      { at: 95.3, line: 9, watch: [['b', '$96'], ['a', '$160']] },
      { at: 98.6, line: 11, watch: [['song', '$160'], ['links', '0']] },
      { at: 99.2, line: 13, out: 'sun', watch: [['song', '$160'], ['links', '0']] },
      { at: 100.1, line: 14, watch: [['song', '$96'], ['links', '1']] },
      { at: 101, line: 13, out: 'moon', watch: [['song', '$96'], ['links', '1']] },
      { at: 101.9, line: 14, watch: [['song', '$212'], ['links', '2']] },
      { at: 102.8, line: 13, out: 'rain', watch: [['song', '$212'], ['links', '2']] },
      { at: 103.7, line: 14, watch: [['song', '$48'], ['links', '3']] },
      { at: 104.6, line: 13, out: 'star', watch: [['song', '$48'], ['links', '3']] },
      { at: 105.5, line: 14, watch: [['song', 'None'], ['links', '3']] },
      { at: 107.6, line: 0, in: 'a = Node("dawn", a)', watch: [['a', '$20'], ['new links', '1']] },
    ],
  },
  {
    from: 115, to: 135, file: 'order.py',
    code: ['from collections import deque', '', 'undo = []         # a stack', 'undo.append("type")', 'undo.append("bold")', 'undo.append("paste")', 'print(undo.pop())', '', 'line = deque()    # a queue', 'line.append("tea")', 'line.append("rice")', 'line.append("soup")', 'print(line.popleft())'],
    typing: [{ from: 114.7, to: 116, a: 1, b: 7 }, { from: 123.7, to: 125.1, a: 9, b: 13 }],
    steps: [
      { at: 116.1, line: 3, watch: [['undo', '0 items']] },
      { at: 116.6, line: 4, watch: [['undo', '1 item'], ['top', 'type']] },
      { at: 117.8, line: 5, watch: [['undo', '2 items'], ['top', 'bold']] },
      { at: 119, line: 6, watch: [['undo', '3 items'], ['top', 'paste']] },
      { at: 120.9, line: 7, out: 'paste', watch: [['undo', '2 items'], ['top', 'bold']] },
      { at: 122.4, line: 0, in: 'undo.pop()', out: "'bold'", watch: [['undo', '1 item'], ['top', 'type']] },
      { at: 125.2, line: 9, watch: [['line', '0 orders']] },
      { at: 125.7, line: 10, watch: [['line', '1 order'], ['front', 'tea']] },
      { at: 126.6, line: 11, watch: [['line', '2 orders'], ['front', 'tea']] },
      { at: 127.5, line: 12, watch: [['line', '3 orders'], ['front', 'tea']] },
      { at: 129, line: 13, out: 'tea', watch: [['line', '2 orders'], ['front', 'rice']] },
      { at: 130.6, line: 0, in: 'line.append("cake")', watch: [['line', '3 orders'], ['front', 'rice']] },
      { at: 131.8, line: 0, in: 'line.popleft()', out: "'rice'", watch: [['line', '2 orders'], ['front', 'soup']] },
      { at: 133.2, line: 0, in: 'line.popleft()', out: "'soup'", watch: [['line', '1 order'], ['front', 'cake']] },
    ],
  },
  {
    from: 135, to: 155, file: 'login.py',
    code: ['table = [None] * 8', '', 'def slot(key):', '    total = sum(map(ord, key))', '    return total % 8', '', 'table[slot("alice")] = 1', 'table[slot("brad")] = 2', 'table[slot("cleo")] = 3', '', '# log in: no searching', 'print(table[slot("alice")])'],
    typing: [{ from: 134.7, to: 135.3, a: 1, b: 1 }, { from: 136, to: 138, a: 3, b: 9 }, { from: 146.6, to: 147.6, a: 11, b: 12 }],
    steps: [
      { at: 135.4, line: 1, watch: [['buckets', '8']] },
      ...slotSteps(138.2, 7, 'alice', '510', '6'), { at: 140.1, line: 7, watch: [['key', 'alice'], ['total', '510'], ['slot', '6']] },
      ...slotSteps(141, 8, 'brad', '409', '1'), { at: 142.9, line: 8, watch: [['key', 'brad'], ['total', '409'], ['slot', '1']] },
      ...slotSteps(143.8, 9, 'cleo', '419', '3'), { at: 145.7, line: 9, watch: [['key', 'cleo'], ['total', '419'], ['slot', '3']] },
      ...slotSteps(147.8, 12, 'alice', '510', '6'), { at: 150, line: 12, out: '1', watch: [['key', 'alice'], ['slot', '6'], ['found', '1']] },
    ],
  },
  {
    from: 155, to: 163.6, file: 'walk.py',
    code: ['from collections import deque', '', 'def dfs(node):    # go deep', '    print(node.val, end=" ")', '    for kid in node.kids:', '        dfs(kid)', '', 'def bfs(start):   # go wide', '    line = deque([start])', '    while line:', '        node = line.popleft()', '        print(node.val, end=" ")', '        line.extend(node.kids)'],
    typing: [{ from: 154.7, to: 156.8, a: 1, b: 13 }],
    steps: [
      { at: 157, line: 0, in: 'dfs(root)' },
      ...[4, 2, 1, 3, 6, 5, 7].map((v, i, a): Step => ({ at: 157.5 + i * 0.36, line: 4, out: a.slice(0, i + 1).join(' '), watch: [['node', String(v)], ['order', 'deep first']] })),
      { at: 160.2, line: 0, in: 'bfs(root)' },
      ...[4, 2, 6, 1, 3, 5, 7].map((v, i, a): Step => ({ at: 160.7 + i * 0.36, line: 12, out: a.slice(0, i + 1).join(' '), watch: [['node', String(v)], ['line', a.slice(i + 1, 2 * i + 1).join(' ') || 'empty']] })),
    ],
  },
  {
    from: 163.6, to: 170, file: 'route.py',
    code: ['from collections import deque', 'def route(graph, start, goal):', '    todo = deque([[start]])', '    seen = {start}', '    while todo:', '        p = todo.popleft()', '        if p[-1] == goal:', '            return p', '        for n in graph[p[-1]]:', '            if n not in seen:', '                seen.add(n)', '                todo.append(p + [n])', '', 'print(route(city, 1, 7))'],
    typing: [{ from: 163.3, to: 164.9, a: 1, b: 14 }],
    steps: [
      { at: 165, line: 14, watch: [['start', '1'], ['goal', '7']] },
      { at: 165.4, line: 12, watch: [['ring', '1'], ['seen', '3 places']] },
      { at: 166.1, line: 12, watch: [['ring', '2'], ['seen', '6 places']] },
      { at: 166.8, line: 12, watch: [['ring', '3'], ['seen', '7 places']] },
      { at: 167.3, line: 8, out: '[1, 2, 6, 7]', watch: [['roads', '3'], ['found', 'shortest']] },
    ],
  },
  {
    from: 170, to: 180, file: 'big_o.py',
    code: ['def constant(items):    # O(1)', '    return items[0]', '', 'def linear(items):      # O(n)', '    for x in items:', '        look_at(x)', '', 'def squared(items):     # O(n²)', '    for a in items:', '        for b in items:', '            compare(a, b)'],
    typing: [{ from: 169.7, to: 170.7, a: 1, b: 11 }],
    steps: [
      { at: 170.8, line: 2, watch: [['items', '10'], ['steps', '1']] },
      { at: 171.7, line: 6, watch: [['items', '10'], ['steps', '10']] },
      { at: 172.6, line: 11, watch: [['items', '10'], ['steps', '100']] },
    ],
  },
];

/* Lettering. "[r:text]" colours a run (t teal, o ochre, p plum, s sage, r rust). */
export const TITLES: [number, number, string][] = [
  [4.4, 14.6, 'Every tap uses data structures'],
  [15.4, 39.6, 'RAM: one long row of boxes'],
  [40.4, 64.6, 'Arrays: items side by side'],
  [65.4, 89.6, 'Growing without breaking'],
  [90.4, 114.6, 'Linked lists: follow the links'],
  [115.4, 123.6, 'Stack: last in, first out'],
  [124.2, 134.6, 'Queue: first in, first out'],
  [135.4, 154.6, 'Hash maps: jump to the answer'],
  [155.4, 163.2, 'Trees: things that branch'],
  [163.8, 169.6, 'Graphs: connected dots'],
  [170.4, 180.5, 'Big-O: how the work grows'],
];

export const CAPTIONS: [number, number, string][] = [
  [4.6, 7, 'Searching your [t:contacts]...'],
  [7, 9.9, '...hitting [o:undo]...'],
  [9.9, 12.4, '...or finding a [s:route] on a map.'],
  [12.4, 14.7, 'It is all boxes, arrows and a few good ideas.'],
  [15.4, 18, 'Your running apps keep their data here.'],
  [18, 21.6, 'Every box has a number: its [p:address].'],
  [21.6, 23.8, 'One box holds one [o:byte]. Look inside...'],
  [23.8, 28.6, 'Eight [o:bits], all 0 or 1. Together they spell a.'],
  [28.8, 32.9, 'A whole number usually fills [p:4 boxes] in a row.'],
  [32.9, 36.2, 'So the next number starts [p:4 addresses later].'],
  [36.2, 39.7, '40 open tabs? That fills a lot of boxes.'],
  [40.4, 44.4, 'An array keeps its items in [o:neighbouring] boxes.'],
  [44.4, 47.2, 'Evenly spaced, so finding one is simple maths.'],
  [47.2, 51.2, 'Item 5? One small sum, one jump.'],
  [51.2, 54.8, 'Item 2? Exactly the same effort.'],
  [55.2, 59.6, 'A photo is a huge array of [t:pixels].'],
  [59.6, 64.7, 'Near or far along: [s:the same tiny time].'],
  [65.4, 68.4, 'This array has room for exactly 4 items.'],
  [68.4, 71.5, 'A fifth one arrives. [r:No space!]'],
  [71.5, 73.5, 'So we ask for a row [s:twice as big]...'],
  [73.5, 77.1, '...and copy every item across.'],
  [77.1, 80.2, 'Now there is room to spare.'],
  [80.4, 85.9, '[r:Copying] is slow, but it happens [s:rarely].'],
  [85.9, 87.9, 'Averaged out, each add stays [s:cheap].'],
  [87.9, 89.7, 'So an endless feed can keep on growing.'],
  [90.4, 92.8, 'These songs can live [t:anywhere] in memory.'],
  [92.8, 97, 'Each one holds a [p:pointer]: where the next one is.'],
  [97, 105.6, 'To reach the last song, walk [o:every link].'],
  [105.6, 107.7, 'Twice as many songs, twice the walk.'],
  [107.7, 111.6, 'But adding at the front takes [s:one new link].'],
  [111.6, 114.7, 'A playlist is a chain: each song knows the next.'],
  [115.4, 120.4, 'Every edit you make goes on [s:top] of the pile.'],
  [120.4, 123.6, 'Undo takes back the [r:newest] one first.'],
  [124.2, 128.6, 'Food orders: whoever joins first...'],
  [128.6, 131.4, '...is [s:served first].'],
  [131.4, 134.7, 'Printers and music queues work like this too.'],
  [135.4, 137.9, 'Eight numbered [t:buckets] and one clever machine.'],
  [137.9, 142.4, 'A [p:hash function] turns a name into a number.'],
  [142.4, 146.6, 'That number says which bucket to use.'],
  [146.6, 150.6, 'Looking for alice? [s:No searching.] Go to 6.'],
  [150.6, 154.7, 'That is how login finds you among [s:millions].'],
  [155.4, 157.2, 'Folders inside folders make a tree.'],
  [157.2, 160.2, '[o:Depth-first]: go deep, then turn back.'],
  [160.2, 163.3, '[s:Breadth-first]: spread out level by level.'],
  [163.7, 165.3, 'Join the dots freely and you get a graph.'],
  [165.3, 169.7, 'Spread out until you hit the goal: a [o:short route].'],
  [170.4, 174.8, '[s:O(1)] stays flat, [o:O(n)] climbs, [r:O(n²)] explodes.'],
  [174.8, 177.6, 'Next: sorting, searching, bit tricks...'],
  [177.6, 180.5, '...slowly, one picture at a time.'],
];

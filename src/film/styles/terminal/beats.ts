/** The small programs of the film: what is typed, which line runs when, what it prints and which variables change. Times are film seconds. */
export type Watch = [name: string, value: string][];
export interface Step { at: number; line: number; out?: string; in?: string; watch?: Watch }
export interface Beat {
  id: string; from: number; to: number; file: string; view: string;
  code: string[];
  /** Lines a..b (1-based) are typed during [from, to]. */
  typing: { from: number; to: number; a: number; b: number }[];
  steps: Step[];
  captions: { at: number; text: string }[];
}

export const BEATS: Beat[] = [
  {
    id: 'ram', from: 15, to: 40, file: 'ram.py', view: 'RAM, box by box',
    code: ['# 16 boxes, one byte each', 'ram = bytearray(16)', '', '# one letter fills one box', 'ram[0] = ord("a")', 'print(ram[0])', 'print(f"{ram[0]:08b}")', '', '# a whole number fills four', 'n = 1000', 'ram[4:8] = n.to_bytes(4)', 'print(list(ram[4:8]))'],
    typing: [{ from: 14.8, to: 16.4, a: 1, b: 2 }, { from: 19.6, to: 21.8, a: 4, b: 7 }, { from: 28.2, to: 30.6, a: 9, b: 12 }],
    steps: [
      { at: 16.6, line: 2, watch: [['boxes', '16'], ['used', '0']] },
      { at: 22, line: 5, watch: [['boxes', '16'], ['used', '1'], ['ram[0]', '97']] },
      { at: 23.4, line: 6, out: '97' },
      { at: 24.4, line: 7, out: '01100001' },
      { at: 30.9, line: 10, watch: [['boxes', '16'], ['used', '1'], ['n', '1000']] },
      { at: 31.8, line: 11, watch: [['boxes', '16'], ['used', '5'], ['n', '1000']] },
      { at: 35.6, line: 12, out: '[0, 0, 3, 232]' },
    ],
    captions: [
      { at: 14.8, text: 'RAM is a very long row of numbered boxes.' }, { at: 18.8, text: 'Each box has a number: its address.' },
      { at: 22, text: 'One box holds one byte. A letter fits.' }, { at: 24.6, text: 'A byte is 8 bits. A bit is just a 0 or a 1.' },
      { at: 30.9, text: 'A whole number usually takes 4 boxes in a row.' }, { at: 36.9, text: '40 open tabs? That is a lot of boxes.' },
    ],
  },
  {
    id: 'array', from: 40, to: 65, file: 'array.py', view: 'arr in memory',
    code: ['from array import array', '', '# items sit side by side', 'nums = [5, 2, 9, 4, 7, 1]', 'arr = array("i", nums)', '', '# jump straight to item 3', 'i = 3', 'print(arr[i])', '', '# the last one? same cost', 'i = 5', 'print(arr[i])'],
    typing: [{ from: 39.8, to: 42.8, a: 1, b: 5 }, { from: 48.8, to: 50.8, a: 7, b: 9 }, { from: 57, to: 58.4, a: 11, b: 13 }],
    steps: [
      { at: 43, line: 4 }, { at: 43.6, line: 5, watch: [['start', '$100'], ['size', '4 bytes'], ['items', '6']] },
      { at: 51, line: 8, watch: [['start', '$100'], ['size', '4 bytes'], ['i', '3']] },
      { at: 51.8, line: 9 }, { at: 55.4, line: 9, out: '4', watch: [['start', '$100'], ['size', '4 bytes'], ['i', '3'], ['arr[i]', '4']] },
      { at: 58.6, line: 12, watch: [['start', '$100'], ['size', '4 bytes'], ['i', '5']] },
      { at: 59.1, line: 13 }, { at: 60, line: 13, out: '1', watch: [['start', '$100'], ['size', '4 bytes'], ['i', '5'], ['arr[i]', '1']] },
    ],
    captions: [
      { at: 39.8, text: 'An array keeps its items side by side.' }, { at: 46.6, text: 'Evenly spaced: the next item is always +4.' },
      { at: 51.4, text: 'So the address is just start + i × size.' }, { at: 55.4, text: 'One quick sum, one jump. That is O(1).' },
      { at: 58.6, text: 'Near or far, reading takes the same time.' }, { at: 61.4, text: 'A photo is an array of pixels. Any one: instant.' },
    ],
  },
  {
    id: 'grow', from: 65, to: 90, file: 'grow.py', view: 'data, and the cost of each add',
    code: ['size, cap = 0, 2', 'data = [None] * cap', '', 'for x in [3, 7, 1, 8, 5, 6]:', '    if size == cap:  # full!', '        cap *= 2', '        new = [None] * cap', '        new[:size] = data', '        data = new', '    data[size] = x', '    size += 1', '', 'print(size, cap)'],
    typing: [{ from: 64.8, to: 66.2, a: 1, b: 2 }, { from: 67.2, to: 71, a: 4, b: 13 }],
    steps: [
      { at: 66.4, line: 1, watch: [['size', '0'], ['cap', '2']] }, { at: 66.8, line: 2 },
      { at: 71.2, line: 10, watch: [['x', '3'], ['size', '0'], ['cap', '2']] }, { at: 71.7, line: 11, watch: [['x', '3'], ['size', '1'], ['cap', '2']] },
      { at: 72.2, line: 10, watch: [['x', '7'], ['size', '1'], ['cap', '2']] }, { at: 72.7, line: 11, watch: [['x', '7'], ['size', '2'], ['cap', '2']] },
      { at: 73.2, line: 5, watch: [['x', '1'], ['size', '2'], ['cap', '2']] }, { at: 73.8, line: 6, watch: [['x', '1'], ['size', '2'], ['cap', '4']] },
      { at: 74.2, line: 7 }, { at: 74.9, line: 8 }, { at: 76.2, line: 9 }, { at: 76.9, line: 10 }, { at: 77.3, line: 11, watch: [['x', '1'], ['size', '3'], ['cap', '4']] },
      { at: 77.7, line: 10, watch: [['x', '8'], ['size', '3'], ['cap', '4']] }, { at: 78, line: 11, watch: [['x', '8'], ['size', '4'], ['cap', '4']] },
      { at: 78.4, line: 5, watch: [['x', '5'], ['size', '4'], ['cap', '4']] }, { at: 78.8, line: 6, watch: [['x', '5'], ['size', '4'], ['cap', '8']] },
      { at: 79.1, line: 7 }, { at: 79.6, line: 8 }, { at: 81, line: 9 }, { at: 81.5, line: 10 }, { at: 81.8, line: 11, watch: [['x', '5'], ['size', '5'], ['cap', '8']] },
      { at: 82.1, line: 10, watch: [['x', '6'], ['size', '5'], ['cap', '8']] }, { at: 82.4, line: 11, watch: [['x', '6'], ['size', '6'], ['cap', '8']] },
      { at: 82.9, line: 13, out: '6 8' },
    ],
    captions: [
      { at: 64.8, text: 'What if you do not know how many items will come?' }, { at: 71, text: 'While there is room, adding is one quick write.' },
      { at: 73.1, text: 'Full! Get a space twice as big and copy across.' }, { at: 77.6, text: 'Room again... until the next time it fills up.' },
      { at: 82.9, text: 'Slow copies are rare. Fast adds are the norm.' }, { at: 86.2, text: 'Fast on average has a name: amortized O(1).' }, { at: 88, text: 'Your social feed grows like this as you scroll.' },
    ],
  },
  {
    id: 'linked', from: 90, to: 115, file: 'linked.py', view: 'nodes, scattered in memory',
    code: ['class Node:', '    def __init__(self, val, nxt):', '        self.val = val', '        self.next = nxt', '', 'd = Node("star", None)', 'c = Node("rain", d)', 'b = Node("moon", c)', 'a = Node("sun", b)', '', 'song = a', 'while song:', '    print(song.val)', '    song = song.next'],
    typing: [{ from: 89.8, to: 94, a: 1, b: 9 }, { from: 99.4, to: 101.2, a: 11, b: 14 }],
    steps: [
      { at: 94.3, line: 6, watch: [['d', '$48']] }, { at: 95.5, line: 7, watch: [['d', '$48'], ['c', '$212']] },
      { at: 96.7, line: 8, watch: [['d', '$48'], ['c', '$212'], ['b', '$96']] }, { at: 97.9, line: 9, watch: [['d', '$48'], ['c', '$212'], ['b', '$96'], ['a', '$160']] },
      { at: 101.4, line: 11, watch: [['song', '$160'], ['links walked', '0']] }, { at: 102, line: 13, out: 'sun' },
      { at: 102.8, line: 14, watch: [['song', '$96'], ['links walked', '1']] }, { at: 103.6, line: 13, out: 'moon' },
      { at: 104.4, line: 14, watch: [['song', '$212'], ['links walked', '2']] }, { at: 105.2, line: 13, out: 'rain' },
      { at: 106, line: 14, watch: [['song', '$48'], ['links walked', '3']] }, { at: 106.8, line: 13, out: 'star' },
      { at: 107.6, line: 14, watch: [['song', 'None'], ['links walked', '3']] },
      { at: 109.6, line: 0, in: 'a = Node("dawn", a)', watch: [['a', '$20'], ['new arrows', '1']] },
    ],
    captions: [
      { at: 89.8, text: 'What if items could live anywhere in memory?' }, { at: 94.3, text: 'Each item stores the address of the next one.' },
      { at: 98.2, text: 'That address is called a pointer. Follow the arrows.' }, { at: 101.6, text: 'To reach a song you walk the chain: O(n).' },
      { at: 109.4, text: 'But adding at the front is one new arrow: O(1).' }, { at: 112.4, text: 'Playlists and back buttons are chains like this.' },
    ],
  },
  {
    id: 'stack', from: 115, to: 135, file: 'order.py', view: 'two rules for order',
    code: ['from collections import deque', '', '# stack: last in, first out', 'undo = []', 'undo.append("type")', 'undo.append("bold")', 'undo.append("paste")', 'print(undo.pop())', '', '# queue: first in, first out', 'line = deque(["tea", "rice"])', 'line.append("soup")', 'print(line.popleft())'],
    typing: [{ from: 114.8, to: 118, a: 1, b: 8 }, { from: 123.8, to: 126, a: 10, b: 13 }],
    steps: [
      { at: 118.2, line: 4, watch: [['undo', '0 items']] },
      { at: 118.7, line: 5, watch: [['undo', '1 item'], ['top', 'type']] }, { at: 119.7, line: 6, watch: [['undo', '2 items'], ['top', 'bold']] },
      { at: 120.7, line: 7, watch: [['undo', '3 items'], ['top', 'paste']] }, { at: 122.2, line: 8, out: 'paste', watch: [['undo', '2 items'], ['top', 'bold']] },
      { at: 126.2, line: 11, watch: [['line', '2 orders'], ['front', 'tea']] }, { at: 127.6, line: 12, watch: [['line', '3 orders'], ['front', 'tea']] },
      { at: 129.2, line: 13, out: 'tea', watch: [['line', '2 orders'], ['front', 'rice']] },
      { at: 131.4, line: 0, in: 'line.append("cake")', watch: [['line', '3 orders'], ['front', 'rice']] },
      { at: 132.8, line: 0, in: 'line.popleft()', watch: [['line', '2 orders'], ['front', 'soup']] }, { at: 132.9, line: 0, out: "'rice'" },
    ],
    captions: [
      { at: 114.8, text: 'A stack is a pile: you only touch the top.' }, { at: 121.8, text: 'Undo takes back the latest action. A stack!' },
      { at: 125.8, text: 'A queue is a line: first come, first served.' }, { at: 131.2, text: 'Printers and food orders wait their turn like this.' },
    ],
  },
  {
    id: 'hash', from: 135, to: 155, file: 'login.py', view: 'key  →  hash  →  bucket',
    code: ['table = [None] * 8', '', 'def slot(key):', '    total = sum(map(ord, key))', '    return total % 8', '', 'table[slot("alice")] = ("alice", 1)', 'table[slot("brad")] = ("brad", 2)', 'table[slot("dan")] = ("dan", 3)', '', '# log in: no searching', 'print(table[slot("alice")])'],
    typing: [{ from: 134.8, to: 135.8, a: 1, b: 1 }, { from: 136.2, to: 139.8, a: 3, b: 9 }, { from: 146.6, to: 147.8, a: 11, b: 12 }],
    steps: [
      { at: 136, line: 1, watch: [['buckets', '8']] },
      { at: 140, line: 7, watch: [['key', 'alice']] }, { at: 140.6, line: 4, watch: [['key', 'alice'], ['total', '510']] },
      { at: 141.4, line: 5, watch: [['key', 'alice'], ['total', '510'], ['slot', '6']] }, { at: 142, line: 7 },
      { at: 142.8, line: 8, watch: [['key', 'brad']] }, { at: 143.2, line: 4, watch: [['key', 'brad'], ['total', '409']] },
      { at: 143.7, line: 5, watch: [['key', 'brad'], ['total', '409'], ['slot', '1']] }, { at: 144.1, line: 8 },
      { at: 144.8, line: 9, watch: [['key', 'dan']] }, { at: 145.2, line: 4, watch: [['key', 'dan'], ['total', '307']] },
      { at: 145.6, line: 5, watch: [['key', 'dan'], ['total', '307'], ['slot', '3']] }, { at: 145.9, line: 9 },
      { at: 148, line: 12, watch: [['key', 'alice']] }, { at: 148.5, line: 4, watch: [['key', 'alice'], ['total', '510']] },
      { at: 149, line: 5, watch: [['key', 'alice'], ['total', '510'], ['slot', '6']] },
      { at: 150, line: 12, out: "('alice', 1)", watch: [['key', 'alice'], ['slot', '6'], ['found', '1']] },
    ],
    captions: [
      { at: 134.8, text: 'Finding one name among millions, without searching?' }, { at: 139.8, text: 'A hash function turns the key into a number.' },
      { at: 142.6, text: 'That number says which bucket to use.' }, { at: 147.8, text: 'Log in: same key, same number, same bucket.' }, { at: 151.2, text: 'Three users or a million: about one jump, O(1).' },
    ],
  },
  {
    id: 'graph', from: 155, to: 170, file: 'route.py', view: 'a tree, then a graph',
    code: ['from collections import deque', '', 'def bfs(graph, start):', '    line = deque([start])', '    seen = {start}', '    while line:', '        node = line.popleft()', '        print(node, end=" ")', '        for n in graph[node]:', '            if n not in seen:', '                seen.add(n)', '                line.append(n)', '', 'bfs(city, "A")'],
    typing: [{ from: 154.8, to: 161.4, a: 1, b: 14 }],
    steps: [
      { at: 162, line: 14, watch: [['line', 'A']] },
      { at: 162.8, line: 8, out: 'A', watch: [['node', 'A'], ['line', '']] }, { at: 163.4, line: 12, watch: [['node', 'A'], ['line', 'B C']] },
      { at: 164.1, line: 8, out: 'A B', watch: [['node', 'B'], ['line', 'C']] }, { at: 164.5, line: 12, watch: [['node', 'B'], ['line', 'C D E']] },
      { at: 165, line: 8, out: 'A B C', watch: [['node', 'C'], ['line', 'D E']] }, { at: 165.3, line: 12, watch: [['node', 'C'], ['line', 'D E F G']] },
      { at: 165.8, line: 8, out: 'A B C D', watch: [['node', 'D'], ['line', 'E F G']] }, { at: 166.1, line: 8, out: 'A B C D E', watch: [['node', 'E'], ['line', 'F G']] },
      { at: 166.4, line: 8, out: 'A B C D E F', watch: [['node', 'F'], ['line', 'G']] }, { at: 166.7, line: 8, out: 'A B C D E F G', watch: [['node', 'G'], ['line', 'empty']] },
    ],
    captions: [
      { at: 154.8, text: 'A tree branches, like folders inside folders.' }, { at: 157.4, text: 'Depth-first: go all the way down, then turn back.' },
      { at: 161, text: 'A graph is any dots joined by lines, like a map.' }, { at: 163.4, text: 'Breadth-first: spread outward, ring by ring.' }, { at: 167.2, text: 'That is how a map can find you a short route.' },
    ],
  },
];

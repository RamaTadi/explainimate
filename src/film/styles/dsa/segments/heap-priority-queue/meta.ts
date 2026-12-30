import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'heap-priority-queue',
  title: 'Heaps: who goes first?',
  tagline: 'most urgent, always on top',
  chapterLabel: 'Priority queues',
  duration: 182,
  notes: [
    {
      at: 0,
      title: 'Not first come, first served',
      body: [
        'In a hospital emergency room the person who came first is not always helped first. Everyone gets a number for how urgent it is, and the most urgent one goes next. Here 1 means "right now" and 4 means "can wait".',
        'A line that always hands out the most important item is called a priority queue. You can add items in any order.',
      ],
      realWorld: 'Your phone does this all day long. An incoming call pushes ahead of a photo backup, even if the backup started an hour ago.',
    },
    {
      at: 10,
      title: 'Push and pop',
      body: [
        'Python has this ready-made in the module heapq. heappush puts an item in, heappop takes the smallest item out. Each item here is a pair: the number first, then a word. Pairs are compared by their first part.',
        'Look at the output: 1, 2, 3, 4. The arrival order did not matter.',
      ],
    },
    {
      at: 26,
      title: 'The heap: a lazy kind of order',
      body: [
        'Inside sits a heap. It is a tree with one simple rule: no child is smaller than its parent. (The parent is the node just above, the children are the nodes just below.)',
        'Follow the rule from the top and you see why the smallest value must be at the root, the very top. Reading it takes one step, O(1).',
      ],
    },
    {
      at: 48,
      title: 'Not sorted, and that is the clever part',
      body: [
        'Left and right have no order between them: 7 sits to the left of 4, and nobody minds. Keeping everything fully sorted would be more work than we need, because we only ever ask for the top.',
      ],
      realWorld: 'A coach picking the next runner needs to know who is fastest now, not the exact rank of all eighty.',
    },
    {
      at: 64,
      title: 'A tree without any arrows',
      body: [
        'A heap fills up level by level, from left to right, with no gaps. So we can read the nodes in that order and simply lay them in an array. No links between nodes have to be stored.',
        'The family is found with a little maths. For the item at index i, the children are at 2 × i + 1 and 2 × i + 2. The parent is at (i - 1) // 2, where // means divide and drop the remainder.',
        'Index 1 has children at 3 and 4. Index 6 has its parent at 2.',
      ],
    },
    {
      at: 108,
      title: 'Min-heap and max-heap',
      body: [
        'With the smallest on top it is a min-heap. Turn the rule around, no child is bigger than its parent, and the biggest is on top: a max-heap.',
        'The heappush and heappop functions work with a min-heap. A common trick to get the biggest instead: store every number with a minus sign. The biggest number becomes the smallest one, and at the end you flip the sign back.',
      ],
      realWorld: 'A "most played" list wants the biggest number on top. A "nearest first" list wants the smallest. Same machine, other sign.',
    },
    {
      at: 140,
      title: 'Your ride is 2 minutes away',
      body: [
        'Think of a taxi app. Drivers appear and disappear, and for each request it wants the one with the fewest minutes to go. heapify turns the list into a heap, heappop hands out the nearest, heappush adds a new driver.',
        'Looking at the top without taking it is just cars[0].',
      ],
      realWorld: 'Route planners are built on the same idea: of all the streets reached so far, always continue from the one with the shortest travel time.',
    },
    {
      at: 160,
      title: 'What it costs',
      body: [
        'Looking at the top is O(1). Adding or removing takes O(log n) steps: at most one step per level of the tree. With a million items there are only 20 levels.',
        'How does the heap repair itself after a change? That is next.',
      ],
    },
  ],
};

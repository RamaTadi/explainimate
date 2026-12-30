import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'breadth-first-search',
  title: 'Breadth-first search',
  tagline: 'near first, far later',
  chapterLabel: 'Breadth-first search',
  duration: 188,
  notes: [
    {
      at: 0,
      title: 'How news spreads',
      body: [
        'You tell two friends. The next day each of them tells two others, and so on. The news moves outwards in rings: first everyone who is close to you, then everyone one step further.',
        'Breadth-first search, or BFS, visits things in exactly this way: all the near ones before any of the far ones.',
      ],
      realWorld: 'Throw a stone into a pond and watch the circles. The wave reaches every point by the shortest way, and BFS uses the same trick.',
    },
    {
      at: 26,
      title: 'The secret is a queue',
      body: [
        'A queue is a waiting line: new ones join at the back, and the next one is taken from the front. In Python, deque (say "deck") is a good queue: append() adds at the back, popleft() takes from the front.',
        'BFS repeats one small job. Take the node in front, visit it, and send its children to the back of the line.',
      ],
    },
    {
      at: 47,
      title: 'Why it goes level by level',
      body: [
        'When B is visited, its children D and E join behind C. So C gets its turn before any of them.',
        'All nodes of one level are always in front of all nodes of the next level. The tree is visited row by row: A, then B C, then D E F G. This is also called level order.',
      ],
    },
    {
      at: 72,
      title: 'Counting the steps',
      body: [
        'This version handles one whole level at a time. line holds the nodes of the current level, below collects all their children, and then below becomes the new line.',
        'The counter steps tells how far this level is from the root.',
      ],
      realWorld: 'A robot vacuum can use this to get home. It marks the squares 1 step from the dock, then 2 steps, then 3, until it reaches the square it is standing on.',
    },
    {
      at: 112,
      title: 'Friends of friends',
      body: [
        'People are not a tree: two of your friends can know the same person, and friendships go round in circles. So the program has to remember whom it has already found. Here the dictionary far does that job.',
        'The dog knows the owl, but the owl was already found by way of the cat, so it is skipped. Without this check the search could run in circles forever.',
      ],
    },
    {
      at: 145,
      title: 'The first way found is a shortest way',
      body: [
        'BFS sees everyone who is 1 step away, then everyone who is 2 steps away, and so on. So when it finds the fox after 3 steps, there cannot be a way with only 2. It would have been found before.',
        'This holds when every step counts the same. If some roads are longer than others, you need a cleverer method.',
      ],
      realWorld: 'People often say that any two persons on Earth are linked by about six handshakes. In studies of large social networks, the average was even below that.',
    },
    {
      at: 152,
      title: 'Stack or queue: that is the whole difference',
      body: [
        'Use a stack and the newest node comes next: the search dives deep (DFS). Use a queue and the oldest comes next: the search spreads wide (BFS).',
        'DFS remembers only the way back. BFS has to remember a whole level, and in a wide tree the last level holds about half of all nodes.',
      ],
    },
    {
      at: 173,
      title: 'What it costs, and where it helps',
      body: [
        'In a tree each node joins the line once and leaves it once, so n nodes take about n steps: O(n).',
        'Reach for BFS when the question is "what is nearest?" or "what is the smallest number of steps?": the fewest stops on a train map, the fewest moves in a puzzle, or friends you may know.',
      ],
    },
  ],
};

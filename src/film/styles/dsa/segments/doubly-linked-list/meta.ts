import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'doubly-linked-list',
  title: 'Doubly linked lists',
  tagline: 'a way forward, a way back',
  chapterLabel: 'Doubly linked lists',
  duration: 186,
  notes: [
    {
      at: 0,
      title: 'A player with two buttons',
      body: [
        'A music player needs a list that can go one song forward and one song back. With an array both are easy: add or subtract 1 from the position.',
        'But take a song out of the middle and every song behind it has to move up. In a playlist with thousands of songs that is a lot of moving for one small wish.',
      ],
      realWorld: 'You remove a song while the music plays, and nothing stutters. The player should not have to tidy up ten thousand songs first.',
    },
    {
      at: 30.4,
      title: 'A node with two pockets',
      body: [
        'In a singly linked list, a node only knows who comes next. Here each node gets a second pocket, prev (short for previous), that holds who comes before.',
        'The little function join(a, b) sets both at once: a.next becomes b, and b.prev becomes a. If you forget one of the two, the list works in one direction and is broken in the other.',
      ],
    },
    {
      at: 58.8,
      title: 'Walking in both directions',
      body: [
        'From A, two steps along next lead to C. From D, two steps along prev lead to B. The first node has prev = None and the last has next = None: those are the ends of the road.',
      ],
      realWorld: 'The arrow keys in a photo viewer do exactly this: one picture forward, one picture back, from wherever you are.',
    },
    {
      at: 74.4,
      title: 'Removing a node you hold',
      body: [
        'Think of friends holding hands. When C leaves, its two neighbours simply take each other by the hand. In code: the node before C now points to the node after C, and the other way round.',
        'Two arrows change and nobody else notices. That is O(1): the same small effort in a line of 4 or of 4 million.',
        'This short version needs a neighbour on both sides. At the very ends, prev or next is None and has to be treated separately, or you use the trick with the bookends below.',
      ],
    },
    {
      at: 94.8,
      title: 'Why one arrow is not enough',
      body: [
        'In a singly linked list C does not know who points to it. You would have to start at the head and walk until you find B: O(n). The second arrow saves that walk.',
      ],
    },
    {
      at: 118.4,
      title: 'Your recent apps',
      body: [
        'When you open an app it moves to the front of the "recently used" list. That is a remove, followed by two joins at the front.',
        'The two extra nodes at the ends, our bookends, hold no app. They make sure that every real node always has a neighbour on both sides, so there are no special cases.',
      ],
      realWorld: 'When memory gets tight, a device can close the app at the far end: the one you have not touched for the longest time. Programs use the same idea to decide which saved pictures or pages to throw away first.',
    },
    {
      at: 158.4,
      title: 'Ready-made in Python: deque',
      body: [
        'Python offers deque (say "deck", short for double-ended queue). Inside it is a doubly linked chain of small blocks. You can add and remove at both ends in O(1).',
      ],
    },
    {
      at: 173.2,
      title: 'Strengths and price',
      body: [
        'Use a doubly linked list when you often remove or move items you already hold, or when you need both ends. The price is memory for two arrows per node, and more arrows to keep correct.',
        'Looking something up by its place is still O(n), because you have to walk. Next we use both ends for something you know well: standing in line.',
      ],
      realWorld: 'Many text editors keep your undo and redo steps like this: undo walks back along prev, redo walks forward along next.',
    },
  ],
};

import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'singly-linked-list',
  title: 'Singly linked lists',
  tagline: 'each one knows the next',
  chapterLabel: 'Singly linked lists',
  duration: 190,
  notes: [
    {
      at: 0,
      title: 'A chain of "what comes next"',
      body: [
        'When one video ends, the next one starts. A simple way to store that: every video keeps a small note saying which one comes after it. The videos themselves can be stored anywhere.',
        'In the code, a class is a plan for making things of one kind. Video("cats") makes one such thing, with a name and an empty note called next. None is the Python word for "nothing here".',
      ],
      realWorld: 'A treasure hunt works like this. You only get the first clue, and each clue tells you where the next one is hidden.',
    },
    {
      at: 29.4,
      title: 'No long gap needed',
      body: [
        'An array needs its items side by side, so it needs one free stretch that is long enough. In busy memory there may be many small gaps but no big one.',
        'A linked list is made of separate pieces, called nodes. Each node takes one small gap, wherever there is one.',
      ],
    },
    {
      at: 43.4,
      title: 'Inside a node',
      body: [
        'A node holds two things: a value, and the address of the next node. Such a stored address is called a pointer or, in Python, a reference. We draw it as an arrow.',
        'The first node is called the head. It is the only one we have to remember, because all the others can be found from there. The last node points to None.',
      ],
      realWorld: 'Some storage systems keep a big file this way: the pieces lie scattered over the disk, and each piece leads to the next.',
    },
    {
      at: 74.4,
      title: 'Walking through the list',
      body: [
        'Set node to the head. Read its value. Then set node to node.next, and repeat. When node becomes None, the loop "while node" stops, because None counts as "no".',
        'This visit of every item is called traversing the list.',
      ],
    },
    {
      at: 96.4,
      title: 'No jumping: O(n)',
      body: [
        'In an array, one small sum gives you the address of item 3. In a linked list the nodes lie anywhere, so no sum can help. You have to follow the arrows from the head.',
        'To reach item i you need i hops. In the worst case that is all n items, so we say O(n).',
      ],
    },
    {
      at: 116.4,
      title: 'Adding at the front: O(1)',
      body: [
        'Make a new node, let it point to the old head, and call the new node the head. Two small changes, and no other node is touched, even if there are a million of them.',
        'The order matters. If you move head first, you lose the way to the rest of the train.',
      ],
      realWorld: 'A list of your latest notifications grows at the front: the newest is on top. With a linked list, that never disturbs the older ones.',
    },
    {
      at: 131.8,
      title: 'Taking one out, and adding at the end',
      body: [
        'To remove a node, change the arrow of the node before it so that it skips over. The removed node is no longer reachable, and Python tidies it away by itself.',
        'That takes O(1) if you already stand on the node before. Finding that place first is a walk, O(n). If you also remember the last node, adding at the end is O(1) too.',
      ],
    },
    {
      at: 160.4,
      title: 'A one-way street',
      body: [
        'Every node knows its next node but not the one before. Standing on the last node, you cannot step back. This is why it is called a singly linked list: there is a single arrow per node.',
      ],
    },
    {
      at: 177,
      title: 'Array or linked list?',
      body: [
        'Choose an array (in Python: a normal list) when you often read by position. Choose a linked list when you keep adding and removing at the front, or at a place you already hold. The price is some extra memory for the arrows.',
        'Next: what if every node had a second arrow, pointing back?',
      ],
    },
  ],
};

import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'binary-search-tree',
  title: 'Binary search trees',
  tagline: 'every node is a signpost',
  chapterLabel: 'Binary search trees',
  duration: 180,
  notes: [
    {
      at: 0,
      title: 'Signs that point the way',
      body: [
        'Seven words, and we want "piano". At each sign we ask one question: does my word come before this one in the alphabet? If yes, go left. If no, go right.',
        'After three signs we are there. Four of the seven words were never looked at.',
      ],
      realWorld: 'It is how you use a paper dictionary. You open it somewhere, see "lamp", and know at once which part you can forget about.',
    },
    {
      at: 26,
      title: 'The one rule',
      body: [
        'A binary search tree (BST) is a binary tree with one extra rule. For every node: everything on its left is smaller, everything on its right is bigger.',
        '"Everything" is the important word. It is not enough to compare a node with its own children. 40 hangs below 30, but it must still be smaller than 50, because it is on the left side of 50.',
      ],
    },
    {
      at: 55,
      title: 'The sorted line inside',
      body: [
        'Let every number fall straight down and they land in order: 20, 30, 40, 50, 60, 70, 80. A binary search tree is a sorted list folded up into branches.',
        'So it gives you both: quick searching like in a sorted array, and nodes that can be hung anywhere in memory, as in a linked list.',
      ],
    },
    {
      at: 68,
      title: 'Searching for 60',
      body: [
        'Start at the root. 60 is bigger than 50, so go right. 60 is smaller than 70, so go left. There it is.',
        'Each step throws away a whole side of the tree without looking at it. This is binary search again, but the halves are built into the shape.',
      ],
    },
    {
      at: 93,
      title: 'Searching for something that is missing',
      body: [
        'Looking for 45 leads to 50, 30 and 40, and then to an empty arm (None). There is only one place where 45 could be, and it is empty, so we know for sure that it is not in the tree.',
      ],
      realWorld: '"This username is still free" can be answered this way: walk to the one place where the name would have to be, and find nothing there.',
    },
    {
      at: 112,
      title: 'The weak spot',
      body: [
        'The rule says nothing about the shape. Add the numbers from small to big and every new one goes to the right. The tree turns into a chain, and a search has to visit everybody: 7 steps instead of 3.',
        'A balanced tree has its nodes spread evenly over left and right, so it stays low and bushy. Some trees repair their own shape after every change. They are called self-balancing trees.',
      ],
    },
    {
      at: 146,
      title: 'A billion items, 30 steps',
      body: [
        'Each extra level doubles the room. So the number of steps grows very slowly: 10 for a thousand items, 20 for a million, 30 for a billion.',
        'That is O(log n), as long as the tree is balanced. In the worst case, the chain, it is O(n): as many steps as there are items.',
      ],
    },
    {
      at: 168,
      title: 'Where you meet it',
      body: [
        'Ordered trees shine when you need things in order: the next appointment after now, all products between 20 and 50, the first name that starts with "k".',
        'Databases use a wider relative of this tree, with many children per node, to find one row among millions.',
      ],
      realWorld: 'Move the price slider in an online shop. An ordered tree can jump to the lowest price you allow and read on from there, without checking every product.',
    },
  ],
};

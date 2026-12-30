import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'depth-first-search',
  title: 'Depth-first search',
  tagline: 'dive deep, then step back',
  chapterLabel: 'Depth-first search',
  duration: 190,
  notes: [
    {
      at: 0,
      title: 'How to solve a maze',
      body: [
        'Pick a path and follow it. When you hit a dead end, go back to the last fork and take a way you have not tried. If there is an exit, you will find it.',
        'This plan is called depth-first search, or DFS: go as deep as you can before you try anything else.',
      ],
      realWorld: 'Many game levels are made this way. The program digs one long tunnel, steps back when it is stuck, and digs on from there until the maze is full.',
    },
    {
      at: 26,
      title: 'Visiting every node of a tree',
      body: [
        'Think of a tree as islands joined by bridges. On each island we do the same three things: say its name, explore everything on the left, explore everything on the right.',
        '"Explore everything on the left" is the same job again, on a smaller map. So the function dive() simply calls itself. That is recursion.',
      ],
    },
    {
      at: 43,
      title: 'Stepping back',
      body: [
        'When an arm is None, the function returns at once, and the program carries on where it was before: one island higher.',
        'The computer remembers all calls that are not finished in a pile, the call stack. The top one is the island you are on, the ones below it are the way back to the start. The pile never gets higher than the tree is.',
      ],
    },
    {
      at: 72,
      title: 'Before, between, after',
      body: [
        'Draw a rope around the tree and it passes every node three times: before its children, between them, and after them. You can pick up the value at any of these moments.',
        'Before is called preorder, between is inorder, after is postorder. The walk is the same, only the list comes out in a different order.',
      ],
    },
    {
      at: 106,
      title: 'What each order is good for',
      body: [
        'Preorder: parents first. Good for copying a tree or printing a table of contents.',
        'Inorder: in a binary search tree the values come out sorted.',
        'Postorder: children first. Good when a parent needs the answers of its children.',
      ],
      realWorld: 'A calculator reads 2 × (3 + 4) as a small tree. It has to work out 3 + 4 before it can multiply: children first, then the parent.',
    },
    {
      at: 116,
      title: 'The size of a folder',
      body: [
        'Every folder here has some GB of its own files, plus folders inside. To know the size of photos, you first need trips (5) and pets (3). Then 2 + 5 + 3 = 10.',
        'The answers travel up the tree, until home knows its total: 12 GB.',
      ],
      realWorld: 'That is why "calculating size..." can take a moment on a big folder. Your computer is walking through every folder inside it.',
    },
    {
      at: 150,
      title: 'With a stack of your own',
      body: [
        'You can do the same without recursion. Keep a stack, a pile where the last thing put on is the first to come off. Take the top node, visit it, and push its children.',
        'The right child is pushed first, so that the left one lies on top and is visited first. The order is exactly the same as before.',
      ],
    },
    {
      at: 176,
      title: 'What it costs',
      body: [
        'Every node is visited once, so n nodes take about n steps: O(n).',
        'DFS finds a way, but not always the shortest one, because it follows its first idea to the very end. For the shortest way we need a different plan. That comes next.',
      ],
    },
  ],
};

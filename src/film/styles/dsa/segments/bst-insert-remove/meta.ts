import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'bst-insert-remove',
  title: 'BST insert and remove',
  tagline: 'one change, still in order',
  chapterLabel: 'BST insert and remove',
  duration: 182,
  notes: [
    {
      at: 0,
      title: 'Things that must stay in order, and keep changing',
      body: [
        'A game shows its high scores from low to high. New scores arrive all day long.',
        'In a plain row, a new score in the middle pushes every bigger one aside. Here only two have to move, but on a board with a million players it could be nearly a million.',
      ],
      realWorld: 'The next time a game tells you "you are number 48,213 in the world" a second after you finish, think of the data structure that made room for you.',
    },
    {
      at: 26,
      title: 'Adding a node',
      body: [
        'Remember the rule of the binary search tree (BST): smaller on the left, bigger on the right. To add 60, search for it. The search ends at an empty arm, and that empty arm is exactly where 60 belongs.',
        'In the code, me is the node we are standing on. When me is None we have found the empty spot, so the function returns a new node.',
      ],
    },
    {
      at: 42,
      title: 'Why the function returns something',
      body: [
        'add() hands back the node that should hang in this place. On the way back up, each node hangs its child on again: me.left = add(me.left, n). For most nodes nothing changes. Only at the end of the path does a new node appear.',
        'A new node always joins as a leaf, a node without children.',
      ],
    },
    {
      at: 68,
      title: 'Removing, case 1: a leaf',
      body: [
        'First find the node, going left or right as usual. (To keep the code short, it expects that the number really is in the tree.)',
        '20 has no children, so me.left or me.right gives None. The parent now holds None on that side, and 20 is gone.',
      ],
    },
    {
      at: 86,
      title: 'Removing, case 2: one child',
      body: [
        '40 has a child, 35. If we simply cut 40 off, we would lose 35 as well. So the function returns 35, and the parent 30 hangs it in the place of 40.',
        'This is always allowed: everything below 40 was already on the right side of 30.',
      ],
      realWorld: 'In a company chart, when a team lead with one team leaves, the team is simply attached to the next boss up.',
    },
    {
      at: 104,
      title: 'Removing, case 3: two children',
      body: [
        '50 has two children, but its place has room for only one value. Which one fits? It must be bigger than everything on the left and smaller than everything else on the right.',
        'That is the next bigger number, called the in-order successor. To find it, go one step right, then left as far as you can. Here it is 60.',
      ],
    },
    {
      at: 122,
      title: 'Swap the value, then an easy cut',
      body: [
        'We do not pull the node out. We give it the new value 60, and then remove the old 60 from the right side.',
        'That old node can never have a left child, or we would have gone further left. So it is always one of the two easy cases.',
      ],
    },
    {
      at: 161,
      title: 'What it costs',
      body: [
        'Adding and removing both follow one path from the root downwards. In a balanced tree that path is short: about 20 steps for a million items, or O(log n).',
        'After many changes a tree can become lopsided and slow. Self-balancing trees fix this with small turns after each change.',
      ],
      realWorld: 'A calendar app adds, moves and deletes appointments all the time and must still know instantly what comes next. Ordered trees are made for that.',
    },
  ],
};

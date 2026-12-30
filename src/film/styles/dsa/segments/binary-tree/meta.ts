import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'binary-tree',
  title: 'Binary trees',
  tagline: 'data that branches',
  chapterLabel: 'Binary trees',
  duration: 180,
  notes: [
    {
      at: 0,
      title: 'You already use trees',
      body: [
        'Arrays and lists are rows: one item after another. A tree branches instead. One item can lead to several others.',
        'Folders work like that. Home holds photos and work, photos holds trips and pets. There is exactly one path from the top to each folder, and you can never walk in a circle.',
        'Programmers draw trees upside down, with the starting point, the root, on top.',
      ],
      realWorld: 'The path you see in a file window, such as home/photos/trips, is a walk down a tree, written as text.',
    },
    {
      at: 26,
      title: 'A node: one value, two arms',
      body: [
        'Each item of a tree is called a node. In a binary tree a node keeps a value and two arms, left and right. "Binary" means two: a node has at most two children.',
        'An arm points to another node, or to None, which is Python\'s word for "nothing here".',
      ],
    },
    {
      at: 40,
      title: 'Hanging nodes together',
      body: [
        'root.left = Node("B") makes a new node and lets the left arm of the root point to it. That is all it takes to grow a tree.',
        'To read a value you follow the arms: root.left.left.value means go left, go left again, and read.',
      ],
    },
    {
      at: 62,
      title: 'The family words',
      body: [
        'The root is the node on top. The nodes hanging directly under a node are its children, and it is their parent. A node with no children is a leaf.',
        'Depth is the number of steps from the root down to a node. The root has depth 0, its children depth 1.',
      ],
      realWorld: 'An organisation chart uses the same picture. The boss is the root, team leads are in the middle, and people who lead nobody are the leaves.',
    },
    {
      at: 82,
      title: 'Height: each node asks its children',
      body: [
        'Height tells how tall the tree is. Here we count the levels: this tree has 3. (Some books count the steps between levels instead, and would say 2.)',
        'The function height calls itself for the left child and for the right child, takes the bigger answer and adds 1 for the node itself. An empty arm answers 0, so a leaf answers 1. A function that calls itself is called recursive, and it fits trees perfectly, because below every node hangs a smaller tree.',
      ],
    },
    {
      at: 104,
      title: 'Full and complete',
      body: [
        'Full: every node has two children or none, never just one.',
        'Complete: every level is filled up before the next one starts, and the last level fills from left to right without gaps.',
        'Complete trees will come back later in the film: they can be stored in a plain array, with no arms at all.',
      ],
    },
    {
      at: 122,
      title: 'Small height, huge crowd',
      body: [
        'Each level can hold twice as many nodes as the one above: 1, 2, 4, 8 and so on. 4 levels hold 15 nodes. 20 levels hold 1,048,575.',
        'So in a well filled tree of a million nodes, every node is at most 19 steps from the root. That is what makes trees so fast.',
      ],
      realWorld: 'A knockout tournament is this idea run backwards. 128 players need just 7 rounds to find one winner, because every round halves the crowd.',
    },
    {
      at: 142,
      title: 'The page you are reading is a tree',
      body: [
        'A web page is made of boxes inside boxes: the page holds a menu and a story, the story holds a photo and text. The browser keeps them as a tree called the DOM (document object model).',
        'Real pages may give a box many children, not just two. The idea stays the same.',
      ],
      realWorld: 'When you click a button on a page, the browser reports the click to that box, then to its parent, and on up to the root.',
    },
    {
      at: 162,
      title: 'Walking over every node',
      body: [
        'visit() handles the node itself, then everything on its left, then everything on its right. Going over all nodes in a fixed order is called a traversal.',
        'There are several orders, each good for something else. We come back to them soon.',
      ],
    },
  ],
};

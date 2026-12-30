import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'adjacency-list',
  title: 'Adjacency lists',
  tagline: 'a list for every node',
  chapterLabel: 'Adjacency lists',
  duration: 194,
  notes: [
    {
      at: 0,
      title: 'A metro map has to fit into memory',
      body: [
        'For us a metro map is a picture. For the phone it is a graph: the stations are nodes, the tracks between them are edges. But memory is only a long row of boxes. How do you put a map in there?',
        'The first idea is to write down every track as a pair. That is called an edge list. It is short, but slow to ask: to find the neighbours of C, you must read all of it.',
      ],
      realWorld: 'A journey planner asks "what can I reach from here?" at every station it looks at. If each question means reading the whole map again, the answer takes far too long.',
    },
    {
      at: 28,
      title: 'The adjacency matrix: a big yes-or-no table',
      body: [
        '"Adjacent" means "right next to". An adjacency matrix has a row and a column for every node. A 1 means there is an edge, a 0 means there is none.',
        'Asking "are A and B joined?" takes a single look: O(1), always one step. In an undirected graph (edges work both ways) every 1 appears twice, mirrored along the diagonal.',
      ],
    },
    {
      at: 55,
      title: 'Mostly zeros',
      body: [
        'Our 6 stations need 6 × 6 = 36 boxes, and only 14 of them hold a 1. The rest is memory spent on writing "no".',
      ],
    },
    {
      at: 64,
      title: 'The adjacency list: only the real neighbours',
      body: [
        'Now every node keeps a list of its own neighbours, and nothing else. In Python that is a dict (a map from keys to values): the key is the station, the value is its list.',
        'We build it from the edge list. Each edge is written down twice, once at both ends. For a one-way edge we would write it only once.',
      ],
      realWorld: 'The contacts in your phone are your own adjacency list. You store the people you know, not a yes or no for everybody on Earth.',
    },
    {
      at: 98,
      title: 'Asking for neighbours',
      body: [
        'graph["C"] hands over the whole list at once. No searching, no zeros in between.',
        'The question "are C and F joined?" now means looking through one short list. That is a little slower than in the matrix, but rarely a problem.',
      ],
    },
    {
      at: 108,
      title: 'Why size decides',
      body: [
        'Twice as many people means 4 times as many boxes in the matrix, because both sides grow: O(n²), said "O of n squared". The lists only double.',
        'With a million people who have 200 friends each, the matrix needs a million times a million boxes. That is 5000 times more than the lists.',
      ],
      realWorld: 'A social network with a full matrix would mostly store the fact that strangers do not know each other.',
    },
    {
      at: 130,
      title: 'When to use which',
      body: [
        'Take lists when most nodes have few edges. That is nearly always the case: roads, friends, web links. The memory is O(n + e): the nodes plus the edges.',
        'Take a matrix when the graph is small, or when nearly everything is connected, or when you ask "are these two joined?" all the time.',
      ],
    },
    {
      at: 142,
      title: 'Searching with the list',
      body: [
        'Breadth-first search (BFS) from the last part works here too. Only one line is different: the neighbours now come from graph[at] instead of up, down, left and right.',
        'Each station is taken from the queue once, and each list is read once. So the work is O(n + e) as well. The result: from A to F it is 3 stops.',
      ],
      realWorld: 'Friend suggestions are the same search, stopped after two rings: your friends are 1 step away, and their friends, the people you may know, are 2.',
    },
    {
      at: 184,
      title: 'What to remember',
      body: [
        'A graph is an idea, and it can be stored in several ways. The adjacency list is the one you will meet most often.',
        'Next we look at a different kind of saving: not memory, but work we have already done.',
      ],
    },
  ],
};

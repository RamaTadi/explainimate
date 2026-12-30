import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'matrix-bfs',
  title: 'Matrix BFS',
  tagline: 'the shortest way, in ripples',
  chapterLabel: 'Matrix BFS',
  duration: 197,
  notes: [
    {
      at: 0,
      title: 'Click, and the hero finds the way',
      body: [
        'In many games you click somewhere on the map and your character walks there, around every wall, by the shortest way. It happens at once, although there are countless ways to go wrong.',
        'The map is a grid. The trick is to search it like a wave spreading over water.',
      ],
      realWorld: 'A robot vacuum uses the same kind of search to find the shortest way back to its charger when the battery runs low.',
    },
    {
      at: 28,
      title: 'Search in rings',
      body: [
        'Start with one square and give it the number 0. All its free neighbours are 1 step away. Their new neighbours are 2 steps away, and so on.',
        'This is breadth-first search, or BFS for short: everything near is visited before anything far.',
      ],
      realWorld: 'Drop a stone into a pond. The ring reaches near things first and far things later. Nothing at 5 metres is touched before everything at 4 metres.',
    },
    {
      at: 34.8,
      title: 'A queue keeps the order',
      body: [
        'New squares join a queue at the back, and the next square to work on is taken from the front: first in, first out. In Python a deque (say "deck") does this quickly at both ends.',
        'Because nearer squares joined earlier, they are always served earlier. That is all it takes to make rings.',
        'A square that already has a number is skipped. Its first number was the smallest one possible.',
      ],
    },
    {
      at: 66,
      title: 'Walls just are not neighbours',
      body: [
        'In a maze we leave out the squares that are walls or off the grid. The function near returns only the free squares around (r, c). The search itself does not change at all.',
      ],
    },
    {
      at: 78,
      title: 'Remember where you came from',
      body: [
        'For the way itself we store for every square the one that discovered it. Think of a small arrow pointing back.',
        'When the wave reaches the exit E, we follow the arrows from there to the start. Read backwards, that is the shortest way: here 10 steps.',
      ],
    },
    {
      at: 120,
      title: 'One word makes the difference',
      body: [
        'Take the oldest square from the list and you get BFS, take the newest and you get DFS (depth-first search). Both visit all 64 squares.',
        'But on the open floor BFS finds a way of 14 steps, while this DFS wanders for 28. For "can I get there?" both are fine. For "how fast can I get there?" use BFS.',
      ],
    },
    {
      at: 158,
      title: 'Many waves at once',
      body: [
        'Which shop is nearest to every street corner? Put all the shops into the queue at the start, each with the number 0. The waves grow together and stop where they meet.',
        'One search answers the question for the whole map, however many shops there are.',
      ],
      realWorld: 'Delivery apps, ambulance planning and "nearest charging station" all need answers like this. Real roads have different lengths, so they use a cousin of BFS that also counts minutes.',
    },
    {
      at: 182,
      title: 'What it costs',
      body: [
        'Every square joins the queue once and leaves it once, so the work grows with the number of squares: O(rows × columns), the same as for DFS.',
        'One condition: BFS finds the shortest way only if every step costs the same.',
      ],
    },
  ],
};

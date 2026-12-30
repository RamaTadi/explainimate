import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'matrix-dfs',
  title: 'Matrix DFS',
  tagline: 'how the paint bucket works',
  chapterLabel: 'Matrix DFS',
  duration: 194,
  notes: [
    {
      at: 0,
      title: 'One tap, and the whole shape has colour',
      body: [
        'Pick the paint bucket in a drawing app and tap inside a shape. Colour runs into every corner and stops exactly at the lines.',
        'The app sees no shape at all. It only sees a matrix: a table of little squares with rows and columns. So how does the colour know where to go?',
      ],
      realWorld: 'The magic wand in a photo editor, which selects "everything like this", uses the same idea. It just accepts colours that are nearly equal.',
    },
    {
      at: 28,
      title: 'A grid is a graph',
      body: [
        'Every square is a node. Its neighbours are the squares above, below, left and right. Squares that touch only at a corner do not count here.',
        'grid[r][c] means: row r, then column c, both counted from 0.',
      ],
    },
    {
      at: 36.4,
      title: 'A square that asks its neighbours',
      body: [
        'fill does three things. It checks whether it may paint this square, it paints it, and then it calls itself for the four neighbours. A function that calls itself is called recursive.',
        'The checks come first. Outside the grid? Stop. Ink, or already painted? Stop. Without them the calls would never end.',
      ],
    },
    {
      at: 46.5,
      title: 'Going deep first',
      body: [
        'fill goes down before it has tried left and right. It follows one direction as far as it can, and comes back only when it is stuck. That is depth-first search, or DFS for short.',
        'The calls that still have something to do wait in a pile, called the call stack. The newest one is on top and is finished first.',
      ],
      realWorld: 'People explore caves this way too: always take the next opening, and when you hit a wall, walk back to the last place with an opening you have not tried.',
    },
    {
      at: 90,
      title: 'Painted means visited',
      body: [
        'The paint has a second job. It marks the squares we have already seen, so two neighbours cannot send each other back and forth for ever.',
        'The two squares on the right stay empty. No path of free squares leads to them.',
      ],
    },
    {
      at: 100,
      title: 'Counting islands',
      body: [
        'How many islands are on this map? Take any land square and "sink" everything connected to it. That was one island. Repeat until no land is left.',
        'The set called land does the remembering here: a square that has been removed is never visited again.',
      ],
      realWorld: 'Under a microscope, a computer counts blood cells like this: each dark blob in the picture is an island.',
    },
    {
      at: 150,
      title: 'The same search with our own stack',
      body: [
        'Each waiting call needs a little memory, and Python gives up when about 1000 calls are waiting. A photo has millions of squares, so real programs keep the waiting squares in a list of their own.',
        'pop takes the newest square from the end of the list, which makes it depth-first again. Watch the winding trail.',
      ],
    },
    {
      at: 171.4,
      title: 'What it costs',
      body: [
        'Every square is painted once, and it is asked about by at most 4 neighbours. So the work grows with the number of squares: O(rows × columns). Twice as many squares, twice the work.',
      ],
      realWorld: 'In the game Minesweeper, one click can open a large empty area at once. That is a fill, stopping at the squares with numbers.',
    },
    {
      at: 186,
      title: 'What DFS does not tell you',
      body: [
        'DFS finds everything that can be reached, but it takes winding ways. It does not know the shortest one. For that we need to search in rings, and that is the next part.',
      ],
    },
  ],
};

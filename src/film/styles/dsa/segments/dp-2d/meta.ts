import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'dp-2d',
  title: '2D dynamic programming',
  tagline: 'a whole grid of answers',
  chapterLabel: '2D dynamic programming',
  duration: 198,
  notes: [
    {
      at: 0,
      title: 'What did you mean to type?',
      body: [
        'You type "meet me at the rod". Your phone suggests "road". How can it tell which word is close to yours?',
        'Counting shared letters is not enough. "road" and "door" both contain r, o and d. The order matters too, so we need to compare two words letter by letter.',
        'Two words means two positions to keep track of. That is why one row of answers is not enough here, and we use a grid.',
      ],
    },
    {
      at: 24,
      title: 'A gentle grid first: count the routes',
      body: [
        'A delivery robot starts at the top left of a floor with 3 rows and 4 columns. It can only move right or down. How many different routes lead to the bottom right?',
        'Look at any tile. The robot came either from above or from the left, there is no other way in. So the number of routes to a tile is the number above it plus the number to its left.',
      ],
    },
    {
      at: 52,
      title: 'Fill the grid row by row',
      body: [
        'Along the top row and down the left column there is only one route: straight on. Those tiles hold a 1.',
        'After that, each tile is one small addition. The answer appears in the last corner: 10 routes.',
        'It is called 2-dimensional, or 2D, because you need two numbers, a row and a column, to name one answer.',
      ],
      realWorld: 'On a floor of 18 by 18 tiles there are more than 2 billion routes. The grid finds that number with only 324 boxes to fill.',
    },
    {
      at: 82,
      title: 'Edit distance: count the fixes',
      body: [
        'An edit is one small change: remove a letter, add a letter, or swap one letter for another. The smallest number of edits that turns one word into the other is their edit distance.',
        'Every box answers a smaller question: how many edits for the first few letters of each word? The box in row 2, column 3 compares "ro" with "roa".',
        'The top row and left column are plain counting. Turning nothing into "road" means adding 4 letters.',
      ],
    },
    {
      at: 96,
      title: 'Three neighbours, one minimum',
      body: [
        'Look up: remove a letter, one more edit. Look left: add a letter, one more edit. Look diagonally: if the two letters are equal that is free, otherwise it is one swap.',
        'Keep the smallest of the three. When the grid is full, the last box says that "rod" is only 1 edit away from "road": add the a.',
      ],
      realWorld: 'Spell-checkers can rank their suggestions with this number. "road" is 1 edit away from "rod" and "door" is 3, so "road" is the better guess.',
    },
    {
      at: 140,
      title: 'What changed between two versions?',
      body: [
        'Now compare two lists line by line instead of two words letter by letter. The grid finds the longest set of lines that appear in both, in the same order. This is called the longest common subsequence.',
        'Those lines stayed. Everything else in the old list was removed, and everything else in the new list was added.',
      ],
      realWorld: 'The green and red lines that programmers see when they review a change come from this kind of comparison. The change history of a shared document can be built the same way.',
    },
    {
      at: 172,
      title: 'The same grid in a laboratory',
      body: [
        'DNA is written with four letters: A, C, G and T. To see how two pieces of DNA are related, scientists line them up and look for the fewest differences, with the same kind of grid.',
        'The cost is one small step per box. With r rows and c columns that is written O(r × c).',
      ],
      realWorld: 'Tracking how a virus changes over time starts with comparing its long strings of letters, looking for the places where one was swapped, added or lost.',
    },
  ],
};

import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'static-array',
  title: 'Static arrays',
  tagline: 'neighbours in a row',
  chapterLabel: 'Static arrays',
  duration: 184,
  notes: [
    {
      at: 0,
      title: 'A photo is one long row',
      body: [
        'A photo looks like a flat picture, but in memory it is one long row of coloured dots, called pixels. The first row of the picture comes first, then the second row, and so on.',
        'A row of values of the same kind, kept side by side in memory, is called an array. It is the simplest data structure there is, and one of the most useful.',
      ],
      realWorld: 'When you brighten a photo, the app walks along this row and nudges every number up a little. Millions of dots, one after the other, faster than you can blink.',
    },
    {
      at: 22,
      title: 'Same size, side by side',
      body: [
        'Every item in this array is a whole number that takes 4 bytes, so it fills 4 memory boxes. There are no gaps: each item starts exactly 4 addresses after the one before it.',
        '"Static" means the size is fixed when the array is made. This one has room for 8 items, never 9.',
      ],
    },
    {
      at: 34,
      title: 'Finding an item is one small sum',
      body: [
        'The position of an item is called its index, counted from 0. To find item 5, the computer does not look through the others. It works out the address: start + index × size, here 100 + 5 × 4 = 120, and goes straight there.',
        'Item 2 takes exactly the same effort. So would item 2 million.',
      ],
      realWorld: 'Dragging the slider of a video to the middle works at once for a similar reason: a little maths says where to jump, so nothing before it has to be read.',
    },
    {
      at: 58,
      title: 'Why counting starts at 0',
      body: [
        'The index says how many items to skip. For the first item you skip none: 100 + 0 × 4 is simply 100, the start.',
        'Reading by index is O(1), called constant time: one step, however long the array is.',
      ],
    },
    {
      at: 70,
      title: 'Changing an item, and falling off the end',
      body: [
        'Writing uses the same jump as reading, and then replaces the value. That is one step too.',
        'With 8 items the last index is 7. Asking for index 8 is a mistake, because nothing there belongs to the array. Python stops you with an IndexError, and the code after "except" says what to do instead of crashing.',
        '(A Python list has an array inside it, so it behaves the same way here.)',
      ],
    },
    {
      at: 92,
      title: 'Visiting every item',
      body: [
        'To add everything up there is no shortcut: each item must be visited once. 8 items take 8 steps, 8 million items take 8 million steps. We call that O(n), where n is the number of items.',
        'It is still quick, because neighbours in memory are cheap to read one after another.',
      ],
      realWorld: 'The step total on your fitness watch and the sum at the bottom of an online basket are both this loop.',
    },
    {
      at: 112,
      title: 'Squeezing in makes everyone move',
      body: [
        'This array has 8 boxes but uses only 6 of them. To put a new item at index 2, everything from there on must move one box to the right. The last item moves first, so nothing is overwritten.',
        'Taking out the first item is just as much work: every other item moves one box to the left.',
      ],
      realWorld: 'It is like a full cinema row. If someone wants the seat in the middle, everybody after it has to stand up and shift along.',
    },
    {
      at: 148,
      title: 'The price: O(n)',
      body: [
        'In the worst case every item has to move, so adding or removing near the front costs O(n) steps. Adding at the end, while there is still free room, costs just one.',
      ],
    },
    {
      at: 156,
      title: 'Tables are arrays too',
      body: [
        'Memory is one straight row, so a table is stored row after row. Row 3, column 5 of a table with 8 columns sits at 3 × 8 + 5 = 29. One sum, one jump.',
      ],
      realWorld: 'Spreadsheets, game boards, seat maps and the screen you are looking at can all be stored this way.',
    },
    {
      at: 170,
      title: 'When to reach for an array',
      body: [
        'Use an array when you often ask "what is at position i?" and rarely squeeze things into the middle.',
        'One problem is left: the size is fixed. What if a ninth item arrives? That is the next part.',
      ],
    },
  ],
};

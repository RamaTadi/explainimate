import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'binary-search-array',
  title: 'Binary search: array',
  tagline: 'throw half away, every time',
  chapterLabel: 'Binary search: array',
  duration: 178,
  notes: [
    {
      at: 0,
      title: 'How you use a dictionary',
      body: [
        'You want to look up a word that starts with s. You do not read from page 1. You open the book near the middle, see an m, and know at once: the s must be further back. Half of the book is out of the game.',
        'Do that again and again and you are there after a handful of looks. This is binary search. "Binary" means in two parts.',
      ],
      realWorld: 'The contact list in your phone and the word list behind a spelling checker are kept in order, so that a search can take this shortcut.',
    },
    {
      at: 24,
      title: 'Closed doors',
      body: [
        'A computer cannot see all the values at a glance. It is like a row of closed lockers: every look means opening one door.',
        'The numbers behind the doors are sorted, from small to big. We are looking for 41.',
      ],
    },
    {
      at: 36,
      title: 'Low, high and mid',
      body: [
        'Two markers, lo and hi, stand at the ends of the part where the number can still be. mid is the door halfway between them: add lo and hi, divide by 2, drop the rest.',
        'If the value at mid is too small, everything up to mid is too small as well, so lo jumps to mid + 1. If it is too big, hi jumps to mid - 1.',
      ],
    },
    {
      at: 60,
      title: 'Found, or not there',
      body: [
        'The search ends when mid hits the number. Here that takes 4 looks for 11 doors.',
        'If the number is not in the list, lo and hi pass each other. Then nothing is left to check, and the function returns -1, a common sign for "not found".',
      ],
    },
    {
      at: 74,
      title: 'Why the list must be sorted',
      body: [
        '"Too small, so go right" is only true if the values rise from left to right. In a mixed-up list the search throws away the wrong half. Here 41 stands right at the start, and the search misses it.',
        'So sort once, and enjoy fast searches from then on. For a single search in an unsorted list, simply looking through it is cheaper.',
      ],
    },
    {
      at: 104,
      title: 'The power of halving',
      body: [
        '1,000 becomes 500, then 250, then 125. After 10 looks nothing is left to check. Doubling the list costs only one more look.',
        'We write this as O(log n), called logarithmic time: log n is, roughly, how often you can halve n.',
      ],
      realWorld: 'A sorted list of all 8 billion people on Earth would need only 33 looks to find one of them.',
    },
    {
      at: 140,
      title: 'Jump to a date',
      body: [
        'Your photos are kept in order of time. When you ask for a certain day, the app can halve its way there instead of scrolling through every picture.',
        'Python has binary search ready to use, in the module bisect. bisect_left gives the position where a value is, or where it would have to go.',
      ],
      realWorld: 'Next time a photo album jumps years back in an instant, think of the halves flying away.',
    },
    {
      at: 164,
      title: 'When to use it',
      body: [
        'Use binary search when the data is sorted and you can jump to any position directly, as in an array. In a linked list you could not jump to the middle.',
        'The same trick even works without a list: you can search a whole range of possible answers. That is the next part.',
      ],
    },
  ],
};

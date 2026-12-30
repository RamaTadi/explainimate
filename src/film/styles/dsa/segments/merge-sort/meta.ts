import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'merge-sort',
  title: 'Merge sort',
  tagline: 'split, sort, zip together',
  chapterLabel: 'Merge sort',
  duration: 186,
  notes: [
    {
      at: 0,
      title: 'Two timelines become one',
      body: [
        'You took photos with your phone, a friend took photos with a camera. Each device already keeps its own photos in order of time. How do you make one album?',
        'You do not mix everything up and start again. You look at the first photo of each line and let the earlier one go first. Joining two sorted lines like this is called merging.',
      ],
      realWorld: 'Photo libraries, shared calendars and message inboxes with several accounts all weave sorted lists together this way.',
    },
    {
      at: 24,
      title: 'Merging, one look at a time',
      body: [
        'Think of two piles with the smallest plate on top. The smallest plate of all must be one of the two on top, so you never have to look any deeper.',
        'Compare the two tops, move the smaller one out, and repeat. When one pile is empty, the rest of the other pile follows as it is, because it is already in order.',
        'In the code, i and j count how many plates we have taken from each pile.',
      ],
    },
    {
      at: 60,
      title: 'But where do sorted piles come from?',
      body: [
        'Here comes the clever part. Cut the list in half, and cut the halves in half, until every piece holds just one item. A single item is always sorted!',
        'Then merge the pieces back: ones into twos, twos into fours, fours into eight.',
      ],
    },
    {
      at: 74,
      title: 'Follow the calls',
      body: [
        'merge_sort calls itself for the left half and finishes it completely before it starts on the right half. That is recursion again, as in the Fibonacci part.',
        'The big difference: here the two halves never do the same work twice.',
      ],
    },
    {
      at: 116,
      title: 'Counting the work',
      body: [
        'Every level of merging moves each item once: 8 items, 8 moves. And how many levels are there? As many as the times you can halve 8 before you reach 1: that is 3.',
        'This number is called the logarithm, written log n. It grows very slowly: 1,000 items need 10 levels, a million items need only 20.',
      ],
    },
    {
      at: 131,
      title: 'O(n log n) against O(n²)',
      body: [
        'Levels times items gives O(n log n). For 1,000 items that is about 10,000 steps. Comparing every item with every other one, O(n²), would take about 1,000,000.',
        'The price: merging needs a second place to put the items, so merge sort uses extra memory of size n.',
      ],
      realWorld: 'Data that is too big for memory is sorted this way: sort pieces that fit, store them, then merge the stored pieces while reading them from the start.',
    },
    {
      at: 146,
      title: 'Equal items keep their order',
      body: [
        'If two items are equal, merge sort takes the one from the left first. So equal items never swap places. A sort like that is called stable.',
        'That is handy when you sort twice: first by rating, then by price. Among things with the same price, the better rated one still comes first.',
      ],
      realWorld: 'Sort a list of songs by title and then by artist: with a stable sort, the songs of each artist are still in order of title.',
    },
    {
      at: 170,
      title: 'When to use it',
      body: [
        'Merge sort is a safe choice: always O(n log n), whatever the order at the start, and stable. Many languages build their ready-made sort on the same idea.',
        'Can we sort without the extra space? Quick sort does, with a little luck. That is next.',
      ],
    },
  ],
};

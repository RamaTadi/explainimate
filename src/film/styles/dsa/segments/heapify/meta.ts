import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'heapify',
  title: 'Heapify',
  tagline: 'messy list to heap, fast',
  chapterLabel: 'Heapify',
  duration: 174,
  notes: [
    {
      at: 0,
      title: 'Everything arrives at once',
      body: [
        'A food app opens in the morning and finds a pile of orders that came in overnight. Each has a number: the minutes until it must leave. The kitchen wants the most urgent one first, so we need a heap.',
        'We could push the orders one at a time. But the whole list is already here. Python has a single command for that: heapify.',
      ],
      realWorld: 'Whenever a program starts with a big load of waiting work, such as mails to send or games to update, this is the quick way to get going.',
    },
    {
      at: 24,
      title: 'The list is already a tree',
      body: [
        'Nothing has to be moved to make a tree. Any list can be read as one: index 0 is the top, the children of i are at 2 × i + 1 and 2 × i + 2.',
        'It has the right shape. Only the rule is broken in places: 9 sits on top although 1 is the smallest.',
      ],
    },
    {
      at: 36,
      title: 'Half of the work is already done',
      body: [
        'The items at the bottom are called leaves. They have no children, so nobody below them can be smaller. Each leaf is a correct little heap of its own.',
        'In every heap about half of the items are leaves, and we can skip them all. We begin at the last item that has a child. Its index is len(h) // 2 - 1, here 2.',
      ],
    },
    {
      at: 45,
      title: 'Sink, from the last parent to the first',
      body: [
        'Now go backwards through the parents: index 2, 1, 0. Let each one sink as we did after a pop: swap with the smaller child until both children are bigger or none are left.',
        'Why backwards? When we reach a parent, everything below it is already in order. So one sinking item is all that is left to fix.',
      ],
      realWorld: 'A sports tournament works from the bottom up as well: small groups first, then the group winners meet, and the best one ends up on top.',
    },
    {
      at: 86,
      title: 'Counting the steps for 15 items',
      body: [
        'With pushing, an item may have to climb all the way up. The many items at the bottom have the longest way. In the worst case that makes 34 steps for 15 items.',
        'With heapify, an item can only sink. The many items at the bottom have no way to go at all, and only the single top item may travel the full height. That makes at most 11 steps.',
      ],
    },
    {
      at: 118,
      title: 'Most are cheap, few are expensive',
      body: [
        'That is the whole secret: 8 items cost 0 steps, 4 cost one, 2 cost two and 1 costs three. The total always stays below the number of items. So heapify is O(n), said "O of n": the work grows in step with the list.',
      ],
    },
    {
      at: 136,
      title: 'A million items',
      body: [
        'With 20 full levels, about a million items, pushing can need almost 19 million steps. Heapify needs about one million at the very most.',
        'Pushing n items one by one is O(n log n): n items, each with a climb of up to log n levels.',
      ],
    },
    {
      at: 154,
      title: 'When to use which',
      body: [
        'Is the whole list there already? Use heapify once. Do items arrive one at a time? Use heappush for each.',
        'And if you need everything in order, not only the top, plain sorting is simpler.',
      ],
      realWorld: 'To find the 3 nearest cafes among 10,000, a map app can heapify the distances and pop three times. The other 9,997 never get sorted.',
    },
  ],
};

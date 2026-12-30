import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'quick-sort',
  title: 'Quick sort',
  tagline: 'pick one, split the crowd',
  chapterLabel: 'Quick sort',
  duration: 184,
  notes: [
    {
      at: 0,
      title: 'Line up by height!',
      body: [
        'Imagine you must line up a crowd by height for a photo. Pick any one person. Ask everybody shorter to go left and everybody taller to go right.',
        'Nobody is in perfect order yet. But the person you picked is already standing in the right place, for good.',
      ],
      realWorld: 'You do this when you tidy: "this drawer is for things I use often, that box for the rest". One quick rough split makes the next step much easier.',
    },
    {
      at: 22,
      title: 'The pivot and the wall',
      body: [
        'The picked item is called the pivot. Splitting a list around it is called partitioning. Here the pivot is simply the last item, 5.',
        'A wall (w in the code) marks the end of the "smaller" side. We walk through the list once. Whoever is smaller than the pivot swaps to the wall, and the wall moves one place to the right.',
        'At the end the pivot itself swaps to the wall: smaller ones on its left, bigger ones on its right.',
      ],
    },
    {
      at: 62,
      title: 'No second list needed',
      body: [
        'All of this happens by swapping inside the same list. That is called sorting in place, and it saves memory compared with merge sort.',
      ],
    },
    {
      at: 78,
      title: 'Do it again on each side',
      body: [
        'Now each side is a smaller problem of the same kind, so the function calls itself for the left side and for the right side. It stops when a side has fewer than 2 items.',
        'In the picture every pivot stays on its step. When all have found a place, let them drop to the floor: the row is sorted. This short version builds new lists to keep the code easy to read.',
      ],
    },
    {
      at: 116,
      title: 'Lucky and unlucky pivots',
      body: [
        'If the pivot lands near the middle, both sides are half as big, and very few rounds are needed. That gives about O(n log n) steps, as with merge sort.',
        'If the pivot is always the smallest or the biggest, only one item leaves per round. Then there are about n rounds and O(n²) steps.',
      ],
    },
    {
      at: 134,
      title: 'The cure: pick at random',
      body: [
        'A list that is already sorted, with the first item as pivot, is the unlucky case. Choosing the pivot at random makes such bad luck extremely unlikely.',
        'In our test with 500 numbers the bad choice needs 125,249 looks. The random choice needs only 5,115.',
      ],
      realWorld: 'Random choices keep many systems healthy. Big websites, for example, may send each visitor to a randomly chosen server so that no single one is overrun.',
    },
    {
      at: 150,
      title: 'Only want the top 3?',
      body: [
        'Then you do not need to sort everything. Split around a pivot, and keep working only on the side that holds the winners. The rest can be ignored at once.',
        'This is called quickselect. On average it needs about O(n) steps.',
      ],
      realWorld: '"Top 3 songs of the week", "the 5 nearest cafes": an app can find the best few among millions without putting all the others in order.',
    },
    {
      at: 172,
      title: 'When to use it',
      body: [
        'Quick sort is usually very fast and needs little extra memory. It is not stable: equal items can change places.',
        'All the sorts so far compare items with each other. Can we sort without comparing? Bucket sort will show you.',
      ],
    },
  ],
};

import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'heap-push-pop',
  title: 'Heap push and pop',
  tagline: 'climb up, sink down',
  chapterLabel: 'Heap push & pop',
  duration: 172,
  notes: [
    {
      at: 0,
      title: 'A hole at the top',
      body: [
        'Here is a to-do list as a heap. Each number says in how many days something is due, and the most urgent task sits on top.',
        'You finish the top task and take it away. Now there is a hole. Who moves up, and how does the next most urgent task get to the top without sorting the whole list again?',
      ],
      realWorld: 'Every reminder on your phone waits in a line like this. The phone only watches the first one: when does the next alarm ring?',
    },
    {
      at: 22,
      title: 'Push: sit down at the end, then climb',
      body: [
        'A new item is placed at the end of the array, which is the next free spot in the tree. That keeps the tree without gaps, but the item may be too small for its place.',
        'So compare it with its parent at (i - 1) // 2. If the parent is bigger, the two swap places. Repeat until the parent is not bigger, or the top is reached. This is called sifting up.',
      ],
    },
    {
      at: 36,
      title: 'Watch both pictures',
      body: [
        'Every swap in the tree above is also a swap of two boxes in the array below. The tree is only our way of looking at it. In memory there is nothing but the array.',
      ],
    },
    {
      at: 52,
      title: 'Often it stays where it is',
      body: [
        'Push 4: its parent is 2, which is smaller, so the rule already holds. One comparison and we are done. Items that are not urgent hardly climb at all.',
      ],
      realWorld: 'In an online game, thousands of future events are waiting: a door that closes in 5 seconds, a shield that ends in 60. Most new events belong near the bottom, so adding them is very cheap.',
    },
    {
      at: 70,
      title: 'Pop: the last one jumps to the top',
      body: [
        'Popping takes away the top. To close the hole without making a gap, the last item of the array moves to the top. It is almost surely too big to stay there, but the tree has its full shape again.',
      ],
    },
    {
      at: 86,
      title: 'Then it sinks',
      body: [
        'Compare the item with its children. If a child is smaller, swap with the smaller child. Repeat until both children are bigger, or there are no children left. This is called sifting down.',
        'Why the smaller child? It becomes the parent of the other one. If 5 went up instead of 2, then 5 would sit above 2 and break the rule.',
      ],
      realWorld: 'A company does the same when the boss leaves: someone fills the chair for a moment, and then the right person moves up level by level.',
    },
    {
      at: 116,
      title: 'Only one path is touched',
      body: [
        'An item climbs or sinks along a single path, one swap per level. Each level of the tree holds twice as many items as the one above, so even a million items make only 20 levels, and the longest way is 19 steps.',
        'That is O(log n), said "O of log n": when the heap doubles in size, the work grows by one step. (log2 in the code counts how often you can halve a number until 1 is left.)',
      ],
    },
    {
      at: 146,
      title: 'Pop them all and you have sorted',
      body: [
        'If you keep popping until the heap is empty, the items come out from small to big. That is a sorting method of its own, called heap sort.',
        'But what if you already have a big, messy list? Pushing the items one by one works, but there is a quicker way. That is next.',
      ],
      realWorld: 'Streaming services show "your top 10" with a small heap: they do not need to sort millions of titles, only to keep the ten best.',
    },
  ],
};

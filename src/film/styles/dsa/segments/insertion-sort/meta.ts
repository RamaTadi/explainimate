import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'insertion-sort',
  title: 'Insertion sort',
  tagline: 'like a hand of cards',
  chapterLabel: 'Insertion sort',
  duration: 178,
  notes: [
    {
      at: 0,
      title: 'Your hands know it already',
      body: [
        'Think of picking up playing cards. You take one card, slide it along your hand until it fits, and take the next one. After every card, your hand is in order.',
        'That is a complete sorting method. It is called insertion sort, because each new item is inserted into its place.',
      ],
      realWorld: 'People sorted this way long before computers: letters into a file, books onto a shelf, coats on a rail by size.',
    },
    {
      at: 24,
      title: 'A sorted part that grows',
      body: [
        'In a list, imagine a line between two parts. On the left is the sorted part, on the right the cards we have not looked at yet.',
        'A single card is always in order, so at the start the sorted part holds just the first card. Every round adds one more.',
      ],
    },
    {
      at: 35,
      title: 'Take, shift, insert',
      body: [
        'Take the next card out, which leaves a gap. Compare it with the neighbour on the left. If the neighbour is bigger, shift the neighbour one place to the right: the gap moves left.',
        'Stop when the neighbour is not bigger, or when the gap has reached the start. Drop the card into the gap.',
        'In the code, j is the position of the gap, and the while loop does the shifting.',
      ],
    },
    {
      at: 74,
      title: 'The bad case: everything backwards',
      body: [
        'If the list is in reverse order, every card must pass all the cards before it: 1 shift, then 2, then 3 and so on. For 6 cards that is 15 shifts. For 100 cards it is 4,950.',
        'Drawn as tiles, the shifts fill half of a square with side n. That is why we say O(n²), called quadratic time: twice as many cards means about four times the work.',
      ],
    },
    {
      at: 95,
      title: 'The good case: almost in order',
      body: [
        'If the list is nearly sorted, most cards stay where they are after one quick look. In our second list only one shift is needed.',
        'Then the time is close to O(n): about one look per card. Few sorting methods are this quick when there is little to do.',
      ],
      realWorld: 'Look for this in daily life: a list that was sorted yesterday and changed a little since then is nearly sorted, and cheap to repair.',
    },
    {
      at: 112,
      title: 'The message that arrived late',
      body: [
        'Messages do not always arrive in the order they were sent. A chat keeps its list sorted by time. When a late one comes in, it only has to move past the few newer ones.',
        'The times are compared as text here, which works because they all have the same shape, like 09:03.',
      ],
      realWorld: 'When you leave a tunnel and messages appear in between others in a chat, you are watching an insertion.',
    },
    {
      at: 144,
      title: 'Small pieces, big sorters',
      body: [
        'For a big, mixed-up list, insertion sort is too slow. For a handful of items it is hard to beat, because it is so simple.',
        'So many big sorting programs, including the one built into Python, use insertion sort for small pieces and then join the pieces.',
      ],
    },
    {
      at: 164,
      title: 'When to use it',
      body: [
        'Use it for short lists, for lists that are nearly in order, or when items arrive one at a time.',
        'And how are sorted pieces joined into one big list? That is merge sort, the next part.',
      ],
    },
  ],
};

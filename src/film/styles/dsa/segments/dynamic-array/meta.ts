import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'dynamic-array',
  title: 'Dynamic arrays',
  tagline: 'the row that grows by itself',
  chapterLabel: 'Dynamic arrays',
  duration: 188,
  notes: [
    {
      at: 0,
      title: 'A list with no fixed size',
      body: [
        'A static array has a fixed number of places. But when you start a chat, nobody knows if it will hold 3 messages or 3000. We need an array that can grow.',
        'That is a dynamic array. In Python it is the ordinary list, written with square brackets. "append" adds one item at the end.',
      ],
      realWorld: 'Your oldest group chat, your photo roll and your search history all began as an empty list. None of them ever asked you how big they should be.',
    },
    {
      at: 24.4,
      title: 'Start small, count what is used',
      body: [
        'Inside there is still a plain array with a fixed number of places. We draw it as an egg tray. Two numbers matter: how many cups the tray has (the capacity) and how many hold an egg (the size, "used" in the code).',
        'While a cup is free, append simply puts the new item into the next one.',
      ],
    },
    {
      at: 40.6,
      title: 'Full? Double it and copy',
      body: [
        'When no cup is free, the list gets a new array with twice as many places, copies every item to the same position there, and lets the old array go. Then the new item fits.',
        'Copying is needed because the memory right after the old array may already belong to something else. The array cannot simply stretch.',
      ],
      realWorld: 'It is like moving house when the family grows. You pick a place with spare rooms, so you do not have to move again next month.',
    },
    {
      at: 66,
      title: 'Spare room you never see',
      body: [
        'After five appends our tray has 8 cups and only 5 are used. The empty ones wait for the next items. Python hides them: len() tells you 5, the number of real items.',
        'Our code doubles because that is easiest to follow. Python itself adds a smaller share of extra room each time, but the idea is the same: grow in big steps, not one by one.',
      ],
    },
    {
      at: 76.4,
      title: 'Counting the real cost',
      body: [
        'Most appends take one step. Now and then one is expensive, because everything is copied first. For 16 appends the towers add up to 30 steps, which is less than 2 per append.',
        'Spreading rare big costs over the many cheap steps is called the amortized cost, a word for "shared out over time". Append is amortized O(1): on average, a small fixed number of steps, however long the list gets.',
      ],
      realWorld: 'A yearly bus pass works the same way: one painful payment, then a year of rides. Per ride it is cheap.',
    },
    {
      at: 113.2,
      title: 'Why not add just one place?',
      body: [
        'If the tray grew by a single cup each time, there would never be spare room, so every append would copy the whole list. 16 appends would cost 136 steps instead of 30, and the gap widens fast as the list grows.',
      ],
    },
    {
      at: 126.4,
      title: 'The end is cheap, the front is not',
      body: [
        'pop() removes the last item in one step. But items must stay side by side without holes. So insert near the front pushes all later items one place on, and pop(0) pulls all the others one place back.',
        'That is O(n): with n items, up to n of them have to move.',
      ],
    },
    {
      at: 158.4,
      title: 'Where you meet it',
      body: [
        'Use a dynamic array when you collect things and do not know how many there will be. It is the default choice in Python, and most of the time the right one.',
        'basket[-1] is a handy way to read the last item: counting from the back starts at -1.',
      ],
      realWorld: 'An online basket, the results on a search page, the points your finger leaves while drawing on a screen: each is collected one by one at the end of a list.',
    },
    {
      at: 180.4,
      title: 'Next: only the end',
      body: ['If you promise to add and remove only at one end, every operation stays quick. That small promise gives us a new tool with surprising powers: the stack.'],
    },
  ],
};

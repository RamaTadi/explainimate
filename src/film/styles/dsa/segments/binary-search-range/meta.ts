import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'binary-search-range',
  title: 'Binary search: range',
  tagline: 'search answers, not a list',
  chapterLabel: 'Binary search: range',
  duration: 182,
  notes: [
    {
      at: 0,
      title: 'Where does yes turn into no?',
      body: [
        'Text on a screen can be tiny or huge. Every size up to 5 fits this screen, and every size from 6 on spills over. There is exactly one border between "fits" and "too big".',
        'Trying the sizes one by one finds that border, but slowly. This part shows how to jump to it.',
      ],
      realWorld: 'When a slide or a widget shrinks its text until it just fits the box, the app is looking for exactly this border.',
    },
    {
      at: 26,
      title: 'The puzzle: a nightly backup',
      body: [
        'Six photo albums of 3, 2, 2, 4, 1 and 4 GB (gigabytes, a measure of size) must be copied, in this order. An album cannot be split over two nights.',
        'The function nights(limit) plays it out. It keeps adding albums to the current night. When the next one would go over the limit, it starts a new night.',
        'With a limit of 10 GB the job takes 2 nights. With 5 GB it takes 4.',
      ],
      realWorld: 'Phones often back up at night while they charge, a slice at a time, so that your connection stays free during the day.',
    },
    {
      at: 66,
      title: 'What do we have to find?',
      body: [
        'The backup must be ready within 3 nights. We want the smallest nightly limit that manages it.',
        'First, where can the answer be? It is at least 4, because the biggest album has to fit. It is at most 16, because then everything goes in one night.',
      ],
    },
    {
      at: 78,
      title: 'No, no, yes, yes, yes',
      body: [
        'Ask "is it done within 3 nights?" for each limit. The answers are no for 4 and 5, and yes from 6 on. A bigger limit never makes things worse, so after the first yes there is never a no again.',
        'A question whose answer changes only once like this is called monotonic: it moves in one direction and never turns back. That is the one thing this trick needs.',
      ],
    },
    {
      at: 98,
      title: 'Binary search without a list',
      body: [
        'Binary search looks at the middle and throws half away. Here there is no list to look into. The things we search are the possible answers, 4 to 16, and "looking" means running the check.',
        'low and high mark the range where the answer can still be.',
      ],
    },
    {
      at: 112,
      title: 'Two ways to shrink the range',
      body: [
        'If mid works, a smaller limit may work too, so high = mid. We keep mid, because it could be the answer itself.',
        'If mid does not work, everything up to mid is too small, so low = mid + 1.',
        'When low and high meet, one number is left. That is the smallest limit that works: 6 GB, after 4 checks instead of up to 13.',
      ],
    },
    {
      at: 148,
      title: 'A million possible answers',
      body: [
        'Every check removes half of what is left. A million answers shrink to one in about 20 checks.',
        'We write this as O(log n), said "O of log n": the number of times you can halve n. Doubling the range adds just one more check. (Each check has its own cost too: here it walks over all the albums once.)',
      ],
    },
    {
      at: 173,
      title: 'How to spot it',
      body: [
        'Look for words like "smallest that still works" or "largest that still fits". Then ask: if one value works, do all bigger (or all smaller) ones work too? If yes, you can search the answers by halves.',
      ],
      realWorld: 'Developers hunt bugs this way. If version 1 worked and version 500 is broken, they test version 250, then halve again. About 9 tests find the exact change that broke the app.',
    },
  ],
};

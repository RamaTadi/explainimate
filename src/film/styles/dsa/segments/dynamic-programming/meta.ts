import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'dynamic-programming',
  title: 'Dynamic programming',
  tagline: 'solve once, then remember',
  chapterLabel: 'Dynamic programming',
  duration: 196,
  notes: [
    {
      at: 0,
      title: 'Do not work out the same thing twice',
      body: [
        'Two roads lead from home to the beach. One goes over the hill, one passes the lake. Both end with the same 25 minute drive after the bridge.',
        'You only need to work out that last part once. Write it down, and use it again for every route that crosses the bridge.',
        'That habit has a grand name: dynamic programming, or DP for short. It means solving small pieces once, keeping the answers, and building the big answer from them.',
      ],
      realWorld: 'A map app compares a huge number of possible routes. It can answer quickly because routes share pieces, and the best way through a shared piece is worked out once and kept.',
    },
    {
      at: 24,
      title: 'A small puzzle: the stairs',
      body: [
        'You climb stairs and each hop takes you 1 or 2 steps up. In how many different ways can you reach step 4? Trying them all by hand gives 5 ways.',
        'By hand is fine for 4 steps. For 30 steps there are more than a million ways, so we need a better idea.',
      ],
    },
    {
      at: 50,
      title: 'Look at the last hop',
      body: [
        'Your last hop onto step 4 can only start on step 3 or on step 2. So every way to reach step 4 is a way to reach step 3 plus one small hop, or a way to reach step 2 plus one big hop. That is 3 + 2 = 5.',
        'When a big answer can be built from the answers to smaller versions of the same problem, we say the problem has optimal substructure. It is the first sign that DP will help.',
      ],
    },
    {
      at: 66,
      title: 'The obvious code repeats itself',
      body: [
        'The function ways calls itself for the two smaller problems. This is recursion: a function that uses itself. The code is short and correct, but watch the calls.',
        'ways(3) is worked out twice and ways(2) three times. The smaller problems overlap, so we call them overlapping subproblems. That is the second sign that DP will help.',
        'For 30 steps the waste is enormous: 2,692,537 calls for a problem with only 30 steps.',
      ],
    },
    {
      at: 106,
      title: 'Memoization: write the answer down',
      body: [
        'Keep a dictionary called memo. Before working anything out, look there first. If the answer is in it, return it at once.',
        'Now each step is worked out one time only. For 30 steps, 59 calls are enough. The work grows in line with the number of steps, which we write as O(n), said "O of n".',
        'Starting from the big question and remembering on the way is called top-down.',
      ],
      realWorld: 'Browsers use the same habit. The first visit to a page downloads its pictures. On the next visit many come from a saved copy, called a cache, and the page appears faster.',
    },
    {
      at: 146,
      title: 'Bottom-up: fill a table',
      body: [
        'You can also start with the smallest answers and work up. Step 0 and step 1 have 1 way each. After that, every number is the sum of the two before it: 2, 3, 5, 8.',
        'This is called bottom-up. No function calls itself; one simple loop fills a table from left to right.',
        'Both styles give the same answers. Top-down stays close to how you think about the problem. Bottom-up avoids very deep chains of calls.',
      ],
    },
    {
      at: 174,
      title: 'You use it every day',
      body: [
        'Python can keep the answers for you. Write @cache above a function and it remembers every answer it has given.',
        'The same idea sits behind many tools: finding short routes, guessing which word you meant, and showing what changed between two versions of a text.',
      ],
      realWorld: 'When your phone turns "teh" into "the", it may be counting how few edits separate what you typed from real words. That count is a classic DP, and you will build it two chapters from now.',
    },
  ],
};

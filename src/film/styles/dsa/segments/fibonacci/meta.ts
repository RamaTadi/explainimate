import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'fibonacci',
  title: 'Fibonacci series',
  tagline: 'why forgetting is expensive',
  chapterLabel: 'Fibonacci series',
  duration: 200,
  notes: [
    {
      at: 0,
      title: 'Numbers hiding in a flower',
      body: [
        'Look closely at the middle of a sunflower: the seeds form spirals. Count the ones that turn one way and you often get 21. Count the ones that turn the other way: often 34.',
        'Both numbers belong to the Fibonacci series: 1, 1, 2, 3, 5, 8, 13, 21, 34 and so on.',
      ],
      realWorld: 'Many software teams use cards marked 1, 2, 3, 5, 8 and 13 to guess how big a job is. The growing gaps remind everyone that big guesses are rough guesses.',
    },
    {
      at: 22,
      title: 'One tiny rule',
      body: [
        'The series starts with 1 and 1. After that, every number is the sum of the two before it: 1 + 1 = 2, 1 + 2 = 3, 2 + 3 = 5, 3 + 5 = 8.',
        'Draw each number as a square and the squares always fit together. A curve through them gives the famous spiral.',
      ],
    },
    {
      at: 46,
      title: 'A function that asks itself',
      body: [
        'Recursion means that a function calls itself with a smaller problem. Here fib(5) asks for fib(4) and fib(3), and each of those asks again.',
        'The asking stops at the base case: for 1 and 2 the answer is simply 1. Then the answers travel back up and are added.',
        'Drawn on paper, all these calls look like an upside-down tree. It is called the recursion tree.',
      ],
    },
    {
      at: 74,
      title: 'The same question, again and again',
      body: [
        'Count the calls in the tree: 9 calls for such a small number. fib(3) was worked out 2 times and fib(2) was asked 3 times.',
        'Nobody remembered the earlier answers, so the same work was done again.',
      ],
    },
    {
      at: 88,
      title: 'The tree explodes',
      body: [
        'fib(11) needs 177 calls. fib(30) needs 1,664,079. Each step up multiplies the work by about 1.6, and never by more than 2.',
        'We write that as O(2^n), called exponential time: one more step can almost double the work. Nothing slows a program down faster.',
      ],
      realWorld: 'Passwords use the same explosion for good: each extra letter multiplies the number of guesses an attacker needs.',
    },
    {
      at: 112,
      title: 'Write the answers down',
      body: [
        'The cure is a notebook. Before working something out, look whether the answer is already there. After working it out, write it down.',
        'This trick is called memoization (from "memo", a note). Each question is now worked out only once. For fib(30) there are 57 calls instead of 1,664,079.',
      ],
    },
    {
      at: 146,
      title: 'Even simpler: walk upwards',
      body: [
        'You can also start at the bottom. Keep only the last two numbers, a and b. Add them, move both one step on, and repeat.',
        'There is no tree and no notebook, just one loop. For fib(n) it takes about n steps, so the time is O(n): twice as far is twice the work.',
      ],
    },
    {
      at: 174,
      title: 'Your apps remember too',
      body: [
        'Keeping an answer so that you do not have to fetch or compute it again is called caching. The place where it is kept is the cache.',
        'In Python one line, @cache, gives any function such a memory.',
      ],
      realWorld: 'This is why a web page opens faster the second time, and why a map you looked at this morning still shows up in a tunnel: your phone kept a copy.',
    },
  ],
};

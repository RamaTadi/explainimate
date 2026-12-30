import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'factorial',
  title: 'Factorial',
  tagline: 'a function that calls itself',
  chapterLabel: 'Factorial',
  duration: 186,
  notes: [
    {
      at: 0,
      title: 'How many ways to shuffle?',
      body: [
        'Three songs can be played in 6 different orders. There are 3 choices for the first song, 2 for the second, and only 1 is left for the last: 3 × 2 × 1 = 6.',
        'Multiplying a number by all smaller whole numbers down to 1 is called its factorial. It is written with an exclamation mark: 3! = 6.',
      ],
      realWorld: 'Shuffle a pack of 52 cards. There are 52! possible orders, a number with 68 digits. Most likely nobody in history has ever held a pack in exactly your order.',
    },
    {
      at: 28.4,
      title: 'The small one inside the big one',
      body: [
        '5! is 5 × 4 × 3 × 2 × 1. But 4 × 3 × 2 × 1 is just 4!. So 5! = 5 × 4!. In the same way 4! = 4 × 3!, and so on, like a doll with a smaller doll inside.',
        'The smallest doll does not open: 1! is simply 1.',
      ],
      realWorld: 'Folders on your computer are built like this. A folder holds files and other folders, which hold files and other folders. To add up the size, you ask each inner folder the same question.',
    },
    {
      at: 55.8,
      title: 'Recursion',
      body: [
        'Recursion means: solve a task by solving a smaller version of the same task. A recursive function calls itself.',
        'It needs two parts. The base case is the smallest task, answered directly: if n == 1, return 1. The recursive step makes the task smaller and moves towards the base case: n * fact(n - 1).',
        '(Our function is meant for 1 and up. By agreement, 0! is also 1.)',
      ],
    },
    {
      at: 72,
      title: 'Down with questions',
      body: [
        'fact(5) cannot answer yet. It needs fact(4), so it waits. fact(4) needs fact(3), and so on. Each waiting call remembers its own n. These notes are called stack frames, and they lie on the call stack you met in the part about stacks.',
      ],
    },
    {
      at: 85,
      title: 'Up with answers',
      body: [
        'fact(1) is the base case and answers 1 at once. Now the calls finish in reverse order, last in, first out: 2 × 1 = 2, then 3 × 2 = 6, then 4 × 6 = 24, and finally 5 × 24 = 120.',
        'For n there are n calls, so the work grows in step with n: O(n). Up to n calls wait at the same moment, so the memory needed is O(n) as well.',
      ],
    },
    {
      at: 118.4,
      title: 'Without a base case',
      body: [
        'Leave out the stop sign and n runs past 1 to 0, -1, -2 and on for ever. Each call takes a bit of memory while it waits.',
        'Python stops this after roughly 1000 calls inside each other, with a RecursionError. The usual causes are a missing base case, or a step that does not get closer to it.',
      ],
      realWorld: 'Point a phone camera at its own live picture and you see a screen in a screen in a screen. Without an end, a program would do the same until the memory is full.',
    },
    {
      at: 150.4,
      title: 'The same with a loop',
      body: [
        'A loop does the job as well. Start with 1, then multiply by 2, 3, 4 and 5. A way of working that repeats steps in a loop is called iterative.',
        'There is only one running result and nobody waits, so the memory stays at O(1): a small fixed amount.',
      ],
    },
    {
      at: 173,
      title: 'Which one should you pick?',
      body: [
        'For a simple chain like factorial, the loop is the better choice. Recursion pays off when a task splits into several smaller ones, such as folders, family trees or mazes, where a loop gets messy.',
        'Next comes a famous function that calls itself twice, and that changes everything.',
      ],
      realWorld: 'A reply to a reply to a reply: comment threads are drawn on your screen by a function that shows one comment and then calls itself for every answer below it.',
    },
  ],
};

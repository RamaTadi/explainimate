import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'dp-1d',
  title: '1D dynamic programming',
  tagline: 'one row of small answers',
  chapterLabel: '1D dynamic programming',
  duration: 194,
  notes: [
    {
      at: 0,
      title: 'Grabbing the biggest is not always best',
      body: [
        'A machine must give back 6 using coins of 1, 3 and 4, and it wants to use as few coins as possible.',
        'Taking the biggest coin first gives 4 + 1 + 1, which is 3 coins. But 3 + 3 does it with 2. Always grabbing what looks best right now is called a greedy choice. Here greedy misses the best answer.',
      ],
      realWorld: 'Ticket machines, vending machines and self-service checkouts all have to turn an amount into coins. With the coins of most countries greedy happens to work. With unusual coins, or when one kind has run out, it can fail.',
    },
    {
      at: 26,
      title: 'Ask about the last coin',
      body: [
        'Whatever the best payment for 6 is, it has a last coin: a 1, a 3 or a 4. Take that coin away and you are left with 5, 3 or 2. Those are smaller versions of the same puzzle.',
        'If we already know the fewest coins for 5, 3 and 2, we pick the smallest of the three and add one coin. A rule like this, which makes an answer from smaller answers, is called a recurrence.',
      ],
    },
    {
      at: 62,
      title: 'Fill one row, left to right',
      body: [
        'Make one box for every amount from 0 to 6. Paying 0 takes 0 coins. All other boxes start with 99, which here means "nothing found yet".',
        'For each box, try each coin that fits: look back by the value of that coin, add 1, and keep the smaller number. Every box looks only to the left, so the answers it needs are always ready.',
        'This is called 1-dimensional, or 1D, because one number, the amount, is enough to name each box.',
      ],
    },
    {
      at: 104,
      title: 'What does it cost?',
      body: [
        'Every box tries every coin once. With n boxes and c kinds of coin that is n times c small steps, written O(n × c).',
        'Trying every possible handful of coins instead would grow so fast that even a modest amount could take far too long.',
      ],
    },
    {
      at: 116,
      title: 'Take it or skip it',
      body: [
        'In this game, opening a chest locks the chests right beside it. Which ones should you open to get the most gems?',
        'At each chest you have two choices. Take it: add its gems to the best result from two chests back. Skip it: keep the best result from one chest back. Write down the bigger number and move on.',
        'Only the last two answers are ever used, so a program could remember just those two and forget the rest.',
      ],
      realWorld: 'The same take-or-skip choice appears when an app plans things that must not touch each other: bookings that need a gap for cleaning, or adverts that must not play back to back.',
    },
    {
      at: 158,
      title: 'Reading words without spaces',
      body: [
        'Is "nowhere" the words "now here" or "no where"? One row of numbers can count every way to split it.',
        'Each number sits at a gap between letters and says how many ways lead there. If a known word ends at a gap, add the number from where that word began.',
      ],
      realWorld: 'Hashtags have no spaces, and neither do several written languages. Search engines and phone keyboards have to find the words inside, and filling a row like this is a classic way to do it.',
    },
  ],
};

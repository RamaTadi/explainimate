import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'hash-usage',
  title: 'Using hash maps',
  tagline: 'find it without searching',
  chapterLabel: 'Hash map uses',
  duration: 186,
  notes: [
    {
      at: 0,
      title: 'How does a login find you so fast?',
      body: [
        'A big website has millions of accounts. You type your name, and in a blink it knows whether you exist. If it looked at the accounts one after the other, that would take far too long.',
        'Instead it uses a hash map. In Python this is the dict (dictionary): you give it a key, and it goes straight to the place where the value for that key is kept.',
      ],
      realWorld: 'Real websites never store your password itself, only a scrambled version of it. The "x9f2" in the code stands for such a scrambled text.',
    },
    {
      at: 9,
      title: 'Key in, value out',
      body: [
        'In saved, the key is the user name and the value is the scrambled password. "robot" in saved asks: is there such a key? saved["robot"] fetches its value.',
        'Asking for a name that is not there is just as quick. The place where "tiger" would have to be is empty, so the answer is False. No need to look anywhere else.',
      ],
    },
    {
      at: 28,
      title: 'Use 1: counting',
      body: [
        'Which word appears most often? Keep a dict from word to number. For each word: if we know it already, add one, otherwise start it at one.',
        'One walk through the text is enough, however many different words there are.',
      ],
      realWorld: 'Trending topics, "most used emoji" and word clouds all begin with exactly this little loop.',
    },
    {
      at: 68,
      title: 'Use 2: no doubles',
      body: [
        'A set is like a dict with keys only. It can tell at once whether it has seen something before.',
        'So removing doubles is easy: ask the set. Is it new? Then keep it and remember it. Seen before? Skip it.',
      ],
      realWorld: 'When you import contacts twice and the phone says "12 duplicates skipped", a set did that.',
    },
    {
      at: 102,
      title: 'Use 3: find the partner',
      body: [
        'You have a voucher for 9 and want two things that cost exactly 9 together. Trying every pair works, but for 1,000 products that is almost 500,000 pairs.',
        'Turn the question around. Standing at a price p you know which partner you need: 9 - p. Have we seen that price already? A dict that remembers price and position answers at once. This puzzle is known as "two sum".',
      ],
      realWorld: 'Banks match payments to bills in the same way: this amount came in, is there an open bill waiting for exactly that amount?',
    },
    {
      at: 142,
      title: 'Use 4: do it once, remember it',
      body: [
        'The first visit to a page is slow, because the data comes from far away. A copy is kept under its key. The next time the copy is there, and nothing has to travel. Such a store of copies is called a cache (said "cash").',
      ],
      realWorld: 'That is why profile pictures appear at once the second time you open a chat, even with a weak signal.',
    },
    {
      at: 168,
      title: 'The price, and the small print',
      body: [
        'Adding, finding and removing by key take O(1) on average: about the same tiny time for ten keys or ten million. A list needs O(n) to find something, because it may have to look at every item.',
        'What you pay: a hash map needs some extra memory, and it does not keep the keys sorted. Keys must also be things that do not change, such as numbers or text.',
        'But how can it know the right place without looking? We build one next.',
      ],
    },
  ],
};

import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'hash-implementation',
  title: 'Building a hash map',
  tagline: 'a word in, a box number out',
  chapterLabel: 'Building a hash map',
  duration: 201,
  notes: [
    {
      at: 0,
      title: 'Your name among millions',
      body: [
        'You type your player name and your score is there at once, although the game has a huge number of players. If it looked through a list from the top, the last of 1000 players would need 1000 checks.',
        'The tool that avoids the search is called a hash map. In Python it is the dict. Here we build a small one ourselves.',
      ],
      realWorld: 'Signing in works like this. The service does not read through all of its accounts to find yours: it works out where your account must be and looks only there.',
    },
    {
      at: 27,
      title: 'The hash function: a word becomes a number',
      body: [
        'A hash function is a recipe that turns a key (here a word) into a number. Ours adds up the number of each letter: f is 102, o is 111, x is 120, together 333.',
        'We only have 8 boxes, so we keep the remainder after dividing by 8. In Python that is the % sign. 333 is 41 × 8 + 5, so the answer is 5.',
      ],
      realWorld: 'A clock does the same thing. Start at 0 o\'clock and count 27 hours: the hand goes round and round and stops at 3, because 27 % 12 is 3.',
    },
    {
      at: 47.6,
      title: 'Same word, same box, every time',
      body: [
        'The recipe has no luck in it. "fox" gives 5 today, tomorrow and always. That is the whole trick: the number we get when we store something is the number we get when we look for it.',
      ],
    },
    {
      at: 66,
      title: 'put and get',
      body: [
        'The boxes are a plain array. put works out the box number and drops the key and its value inside. get works out the same number and opens that one box.',
        'All the other boxes stay closed. Nobody has to look into them.',
      ],
    },
    {
      at: 104,
      title: 'Two words, one box: a collision',
      body: [
        '"owl" and "dog" both give 2. This is called a collision, and it is normal: there are far more possible words than boxes.',
        'The simple cure is called chaining. Each box holds a short list, called a chain. To find "dog" we open box 2 and compare the keys in it, one after the other. That is why the key is stored together with the value.',
      ],
      realWorld: 'Put 23 people in a room and it is more likely than not that two of them share a birthday. Collisions turn up much sooner than we expect.',
    },
    {
      at: 124.2,
      title: 'Putting a key in twice',
      body: [
        'A map keeps one value per key. So before adding, put looks through the chain. If the key is already there, it only replaces the value.',
      ],
    },
    {
      at: 139,
      title: 'Load factor: when to move house',
      body: [
        'The load factor is the number of items divided by the number of boxes. 6 items in 8 boxes is 0.75. The fuller it gets, the longer the chains.',
        'So when it passes a limit (here 0.7), the map makes twice as many boxes and puts every item in again. The remainder changes from % 8 to % 16, so items get new places: owl stays in 2, dog moves to 10.',
        'Moving everything is slow, but it happens rarely, so on average a put still costs very little.',
      ],
    },
    {
      at: 171,
      title: 'A good recipe spreads things out',
      body: [
        'Adding up letters is a weak recipe: "cat" and "act" always collide. With 1000 player names, 70 of them land in the same box.',
        'Multiplying the total by 31 before each new letter makes the order count too. The same names now spread out, and no box holds more than 3.',
      ],
    },
    {
      at: 190,
      title: 'What it costs',
      body: [
        'With a good recipe and enough boxes, put and get take about the same small number of steps however many items there are: O(1) on average.',
        'In the worst case, when everything lands in one box, we are back to searching a list: O(n).',
      ],
      realWorld: 'Web browsers keep pictures they have already loaded in a map like this, with the web address as the key. That is why a page often opens faster the second time.',
    },
  ],
};

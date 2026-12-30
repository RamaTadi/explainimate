import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'bst-sets-maps',
  title: 'Tree sets and maps',
  tagline: 'always in order, no sorting',
  chapterLabel: 'BST sets & maps',
  duration: 194,
  notes: [
    {
      at: 0,
      title: 'The calendar that is never out of order',
      body: [
        'You add events to your calendar in any order: lunch first, then something earlier, then something later. Yet the day always shows them from morning to evening.',
        'One way is to keep a plain list and sort it again after every new event. That works, but it does the whole job again for one small change. Can the data simply stay in order?',
      ],
      realWorld: 'Every time you accept an invite, your calendar has to answer: where does this go, and does it clash with something? It answers before your finger leaves the screen.',
    },
    {
      at: 26,
      title: 'A set, kept in a tree',
      body: [
        'A set is a collection in which nothing appears twice. Here it holds the hours of the day that are busy.',
        'We keep the hours in a binary search tree: every node (one ball) holds a key, smaller keys go to its left, bigger keys to its right. Hours are written on the 24-hour clock, so 14 is 2 in the afternoon.',
        'Adding a key starts at the top, called the root. At each node one comparison says left or right. The first empty place on that path is where the new key belongs.',
      ],
    },
    {
      at: 64,
      title: 'Adding the same key twice',
      body: [
        'Add 9 again and the path leads straight to the 9 that is already there. It is not smaller and not bigger, so nothing is added. That is how the tree keeps its promise: no doubles.',
        'The number of steps is the height of the tree. When the tree is bushy, 7 keys need at most 3 looks and a million keys need about 20. We write O(log n), said "O of log n": the work grows by just one step when the data doubles.',
        'This holds while the tree stays bushy. Ready-made tree sets rearrange themselves a little on each change to make sure of that.',
      ],
    },
    {
      at: 74,
      title: 'The order comes for free',
      body: [
        'To read the keys in order, visit everything on the left, then the node itself, then everything on the right, and do the same at every node. This is called in-order traversal.',
        'Look at the picture: the balls simply drop straight down into a sorted row. Nobody ever sorted anything. The order was built in, one small comparison at a time.',
      ],
    },
    {
      at: 100,
      title: 'A map: every key carries a value',
      body: [
        'A map stores pairs: a key to look things up by, and a value that belongs to it. Here the key is the hour and the value is the event.',
        'Putting a key that already exists does not add a second one. It replaces the value: "call" becomes "nap", and the hour 10 stays where it is.',
      ],
      realWorld: 'A phone book is a map from name to number. When a friend gets a new number you change the value, you do not add the friend twice.',
    },
    {
      at: 116,
      title: 'What is next after 13:00?',
      body: [
        'Nothing starts at exactly 13, so we want the closest key that is 13 or later. This is called the ceiling. Walk down the tree: a node that is too early sends you right. A node that fits is remembered, and you try left for something even closer.',
        'The mirror image is the floor: the closest key that is 13 or earlier. Here that is 12, the lunch you just had.',
      ],
      realWorld: '"Next train after now", "the next free slot", "the closest cheaper price": all of these are ceiling or floor questions.',
    },
    {
      at: 140,
      title: 'Everything between 10 and 14',
      body: [
        'A range query asks for all keys between two ends. Because the tree is ordered, whole branches can be skipped. At 9 we know that everything to its left is earlier still, so 8 is never looked at. The same goes for 18 on the other side.',
        'The work is about the height of the tree plus the number of results, not the size of the whole calendar.',
      ],
      realWorld: 'Shops use this when you drag the price slider from 20 to 50: jump to 20, walk to 50, ignore the rest of the catalogue.',
    },
    {
      at: 162,
      title: 'Tree or hash?',
      body: [
        'Python\'s built-in set and dict work differently. They use hashing: a formula turns each key into a place in a table. Finding a key takes O(1) on average, one jump, which beats the tree. But the places have nothing to do with order.',
        'So: if you only ask "is it in there?", use a hash set. If you also ask "what is next?", "who is on top?" or "what lies between?", use an ordered tree.',
        'Python has no tree set built in. Many other languages do, often called TreeSet or TreeMap, and there are add-on packages for Python.',
      ],
      realWorld: 'A game may use both at once: hashing to find your profile when you log in, and an ordered structure for the leaderboard, so your new rank appears at once.',
    },
  ],
};

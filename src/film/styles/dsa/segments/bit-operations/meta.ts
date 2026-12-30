import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'bit-operations',
  title: 'Bit operations',
  tagline: 'the tiny moves inside',
  chapterLabel: 'Bit operations',
  duration: 208,
  notes: [
    {
      at: 0,
      title: 'Small machines for 0 and 1',
      body: [
        'Deep inside a computer there are very simple machines. Two bits go in, one bit comes out. They are called gates, and a processor is built from billions of tiny switches that form them.',
        'The three you will meet first are AND, OR and XOR. In Python they are written &, | and ^.',
      ],
    },
    {
      at: 26,
      title: 'Learn them from everyday things',
      body: [
        'AND gives 1 only if both bits are 1. Think of a safe that needs two keys at once.',
        'OR gives 1 if at least one bit is 1. Think of a house with two doorbells and one chime.',
        'XOR, short for "exclusive or", gives 1 if the bits are different. The table on the screen lists every possible case. Such a list is called a truth table.',
      ],
      realWorld: 'The light on a staircase often has a switch at the bottom and one at the top. Flipping either one always changes the light. That is XOR, built into your wall.',
    },
    {
      at: 66,
      title: 'Whole numbers, bit by bit',
      body: [
        'Used on whole numbers, these signs work on each column separately. 12 is 1100 and 10 is 1010. AND keeps the columns where both have a 1, so the answer is 1000, which is 8.',
        'NOT, written ~, turns every bit around. We look at only four places here, so the code keeps those with & 15, because 15 is 1111.',
      ],
    },
    {
      at: 98,
      title: 'Shifts: double and halve',
      body: [
        'Moving all bits one place to the left makes every place worth twice as much, so the number doubles. n << 1 is n × 2, and n << 2 is n × 4.',
        'Moving right halves the number. A bit that slides off the right end is lost, so 5 >> 1 gives 2 and not two and a half.',
      ],
    },
    {
      at: 126,
      title: 'Swap two values with XOR',
      body: [
        'To swap two cups of juice you normally need a third cup. With XOR you do not. After the first step, a holds the difference between the two numbers. Combining that difference with either number gives the other one.',
        'In daily Python you would simply write a, b = b, a. The trick is still worth knowing, because "combine twice and you are back" returns in many places.',
      ],
      realWorld: 'Many ways to keep messages secret rest on the same fact. Combine a message with a secret key using XOR and it looks like noise. Combine it with the same key again and the message is back.',
    },
    {
      at: 154,
      title: 'Count the lights that are on',
      body: [
        'n & (n - 1) always switches off the rightmost 1. Repeat until nothing is left and count the rounds. A number with three 1s needs three rounds, however long it is.',
      ],
      realWorld: 'Some photo apps find near-identical pictures this way. Each photo gets a short code of bits. XOR shows where two codes differ, and counting the 1s says how different the photos are.',
    },
    {
      at: 176,
      title: 'A colour is three small numbers',
      body: [
        'Screen colours are often written like EBA63A. Each pair of signs is one byte: EB is the red part, A6 the green part, 3A the blue part. This way of writing numbers is called hexadecimal and has 16 different digits, 0 to 9 and A to F.',
        'A shift slides the wanted byte to the right end. & 255 then keeps just that byte, because 255 is eight 1s in a row.',
      ],
      realWorld: 'A picture file can hold millions of such packed colours. Filters, games and video players take them apart and put them back together all the time, using shifts and masks.',
    },
    {
      at: 196,
      title: 'You made it to the end',
      body: [
        'From single boxes in memory to grids of answers: these are the ideas under nearly every app you use. You do not need to remember every line of code. Remember the pictures, and come back whenever you meet a new puzzle.',
      ],
    },
  ],
};

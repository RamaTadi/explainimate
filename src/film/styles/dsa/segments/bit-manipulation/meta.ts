import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'bit-manipulation',
  title: 'Bit manipulation',
  tagline: '8 switches in one number',
  chapterLabel: 'Bit manipulation',
  duration: 194,
  notes: [
    {
      at: 0,
      title: 'One number, eight switches',
      body: [
        'A bit is the smallest piece of information: 0 or 1, off or on. Eight bits sit side by side in one byte, so one small number can hold eight on/off settings.',
        'Each place has a value: 1, 2, 4, 8 and so on, doubling from right to left. Wifi is the 1-place and location the 4-place, so having both on makes 1 + 4 = 5.',
        'Changing single bits inside a number is called bit manipulation.',
      ],
      realWorld: 'Many gadgets and network messages pack their on/off settings like this. A tiny sensor that runs for years on one battery saves energy with every byte it does not have to send.',
    },
    {
      at: 26,
      title: 'Point at one place with a shift',
      body: [
        'To change one switch, we first need a number with a single 1 in the right place. Start with 1 and slide it to the left. Python writes this as 1 << n: move the 1 by n places.',
        'Every step to the left doubles the value: 1, 2, 4, 8, up to 128. We count places from 0, starting on the right.',
        'A number made to pick out certain bits is called a mask.',
      ],
    },
    {
      at: 50,
      title: 'Set, check, clear, flip',
      body: [
        'Set: phone | mask turns the bit on. The sign | means OR: the result is 1 if either number has a 1 there.',
        'Check: phone & mask tells you if it is on. The sign & means AND: 1 only if both have a 1.',
        'Clear: phone & ~mask turns it off. The sign ~ swaps every 0 and 1, so the mask keeps all places except one. Flip: phone ^ mask changes on to off and off to on.',
        'In all four, the 0s of the mask protect the other switches.',
      ],
      realWorld: 'When you tap a tile in your phone\'s quick settings, only that one setting changes. With a mask, a program can do just that to one bit and leave its neighbours alone.',
    },
    {
      at: 98,
      title: 'Is it a power of two?',
      body: [
        'Powers of two are 1, 2, 4, 8, 16 and so on. In bits they have exactly one 1. Subtract 1 and that 1 turns into 0, while every place to its right becomes 1.',
        'So n & (n - 1) has nothing in common and gives 0. For any other number above 0, something is left over. One small sum replaces a whole loop.',
      ],
      realWorld: 'Phones are sold with 128 or 256 gigabytes and not 130 or 250. Memory is chosen with bits, and each extra bit doubles how many boxes can be reached.',
    },
    {
      at: 132,
      title: 'Find the lonely one',
      body: [
        'Every sock has a partner except one. Which one is alone? Combine all the numbers with ^, called XOR ("exclusive or"). It flips bits: a 1 changes the place, a 0 leaves it.',
        'Flipping twice brings you back to where you began. So the two 4s cancel out, the two 7s cancel out, and only 9 is left. No list, no sorting, just one number to remember.',
      ],
      realWorld: 'Storage systems with several disks use the same cancelling trick. One disk keeps the XOR of the others. If a disk breaks, combining all the rest brings back the lost data.',
    },
    {
      at: 164,
      title: 'Who may do what?',
      body: [
        'Three bits describe what someone may do with a file: read is 4, write is 2, run is 1. Add the ones you allow: 7 is everything, 5 is read and run, 4 is read only.',
        'To check a permission, the computer does a single & with the right mask.',
      ],
      realWorld: 'On many web servers you will meet codes like 754 for a file. Now you can read them: 7 for the owner, 5 for the group, 4 for everyone else.',
    },
  ],
};

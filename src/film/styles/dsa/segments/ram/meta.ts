import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'ram',
  title: 'RAM',
  tagline: 'where running apps think',
  chapterLabel: 'RAM',
  duration: 178,
  notes: [
    {
      at: 0,
      title: 'What happens when you open an app',
      body: [
        'Your device has two places to keep things. Storage is the big, slow one: it keeps your photos and apps even when the power is off. RAM (random-access memory) is the small, fast one: it holds whatever is being used right now.',
        'Opening an app copies what it needs from storage into RAM, a bit like taking a folder off a shelf and laying it on your desk.',
        'RAM forgets everything when the power goes. That is why unsaved work can vanish.',
      ],
      realWorld: 'The loading screen of a game is mostly this copy: maps and sounds travelling from storage into RAM so that they are close at hand when you need them.',
    },
    {
      at: 26,
      title: 'A long row of numbered boxes',
      body: [
        'Inside, RAM is very simple. Picture one long row of small boxes. Every box has a number, called its address, and the numbers simply count up: 0, 1, 2, 3 and so on.',
        'In the code, bytearray(12) asks for 12 of these boxes. ram[2] means "the box with number 2".',
      ],
      realWorld: 'It works like lockers at a station. You do not search every locker for your bag: the number on your key takes you straight to it.',
    },
    {
      at: 42.6,
      title: 'Writing, reading, replacing',
      body: [
        'Writing puts a value into a box. Reading looks at the value and leaves it there.',
        'A box holds one value at a time. Writing a new value replaces the old one, and the old one is gone.',
      ],
    },
    {
      at: 64,
      title: 'One box holds 8 bits',
      body: [
        'Look inside a box and you find eight tiny switches. Each switch is off or on, written 0 or 1, and is called a bit. Eight bits together are one byte, so one box holds one byte.',
        'Each place is worth twice as much as the place to its right: 1, 2, 4, 8, up to 128. Add up the places that hold a 1 and you get the number. Here that is 64 + 32 + 1 = 97.',
      ],
    },
    {
      at: 80,
      title: 'The same bits can mean different things',
      body: [
        'The bits for 97 are also the bits for the letter a. The box does not know which one you meant. The program decides how to read it.',
        'With 8 switches there are 256 different patterns, so one byte can count from 0 to 255 and no further.',
      ],
      realWorld: 'Colours on a screen use this too. One byte says how much red, one how much green, one how much blue. That is why colour settings so often stop at 255.',
    },
    {
      at: 104,
      title: 'Bigger values take several boxes',
      body: [
        '1000 does not fit into one byte, so it is spread over several boxes side by side. Whole numbers are often stored in 4 bytes. Here the four boxes hold 0, 0, 3 and 232, and 3 × 256 + 232 makes 1000.',
        'If one number takes 4 boxes, the next number starts 4 addresses later. Remember that +4: arrays are built on it.',
      ],
    },
    {
      at: 128.4,
      title: 'Text is a row of numbers',
      body: [
        'Each letter has an agreed number: h is 104 and i is 105. A plain English word therefore takes one box per letter.',
        'Other letters and emoji need more than one box each.',
      ],
      realWorld: 'A short chat message fits in a few dozen boxes. A single photo needs millions. That is why texts send instantly while photos take a moment.',
    },
    {
      at: 142,
      title: 'Any box, the same tiny time',
      body: [
        'The processor (the part of the computer that carries out instructions) can go straight to any address. Box 3 and box 999,999 take one step each. That is the "random access" in the name: any box, in any order.',
        'We write this as O(1), said "O of one". It means the work stays the same no matter how much memory there is.',
      ],
    },
    {
      at: 158,
      title: 'Billions of boxes, and they still run out',
      body: [
        'One gigabyte (GB) of RAM is about a billion boxes, so 8 GB is more than 8 billion. Every open tab, song and chat claims some of them.',
        'When RAM gets full, the device has to move things out to slow storage and back again.',
      ],
      realWorld: 'That is why a laptop with 40 tabs open starts to crawl, and why closing a few makes it feel quick again.',
    },
  ],
};

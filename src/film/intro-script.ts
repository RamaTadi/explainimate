import type { FilmNote } from './types';

/**
 * The shared 3-minute script. All seven intro styles use these exact beats and times so the
 * styles can be compared on look alone. Times are seconds. Each style animates the SAME story.
 */
export const INTRO_DURATION = 180;

export const INTRO_CHAPTERS = [
  { at: 0, label: 'Why this matters' },
  { at: 15, label: 'Memory: RAM' },
  { at: 40, label: 'Arrays' },
  { at: 65, label: 'Growing arrays' },
  { at: 90, label: 'Linked lists' },
  { at: 115, label: 'Stacks and queues' },
  { at: 135, label: 'Hash maps' },
  { at: 155, label: 'Trees and graphs' },
  { at: 170, label: 'What comes next' },
];

export const INTRO_NOTES: FilmNote[] = [
  {
    at: 0,
    title: 'Every tap on your phone is a data-structure problem',
    body: [
      'A data structure is just a way of arranging information in a computer so that the thing you need next is quick to find or change. An algorithm is the step-by-step recipe that works on it.',
      'You do not need to be a math person. Most of this is boxes, arrows and a few good ideas.',
    ],
    realWorld: 'When you search your contacts, hit undo, or watch a map find a route in under a second, the app is using exactly the ideas in this film.',
  },
  {
    at: 15,
    title: 'RAM: a very long row of numbered boxes',
    body: [
      'RAM (random-access memory) is where a running program keeps its data. Picture a giant row of tiny boxes. Each box holds one byte, and every box has a number called its address.',
      'One byte is 8 bits, and a bit is a single 0 or 1. A whole number usually takes 4 bytes, so it fills 4 boxes in a row.',
    ],
    realWorld: 'Opening 40 browser tabs fills more of those boxes, which is why your laptop slows down when memory runs out.',
  },
  {
    at: 40,
    title: 'Arrays: items side by side',
    body: [
      'An array stores items in neighbouring boxes. Because they are evenly spaced, the computer can jump straight to item number i with one multiplication: start address + i × item size.',
      'That is why reading any array item takes the same tiny time, no matter how long the array is. We write that as O(1), read "constant time".',
    ],
    realWorld: 'A photo is a huge array of pixels. Showing pixel number 1,000,000 costs the same as showing pixel number 3.',
  },
  {
    at: 65,
    title: 'Dynamic arrays: growing without breaking',
    body: [
      'A plain array has a fixed size. A dynamic array (Python list, JavaScript array) starts small. When it fills up, it asks for a new area twice as big and copies everything across.',
      'Copying is slow, but it happens rarely, so adding items is still fast on average. That "fast on average" idea is called amortized O(1).',
    ],
    realWorld: 'Your social feed adds new posts at the end of a list that keeps growing as you scroll.',
  },
  {
    at: 90,
    title: 'Linked lists: a chain of notes pointing onward',
    body: [
      'In a linked list each item lives anywhere in memory and carries a pointer: the address of the next item. You follow the chain one link at a time.',
      'Trade-off: adding or removing at the front is instant, but reaching item number 500 means walking 500 links, which is O(n).',
    ],
    realWorld: 'A music playlist where you drag a song to the next slot, or the back button in a browser, is a chain of pages linked one after another.',
  },
  {
    at: 115,
    title: 'Stacks and queues: two rules for order',
    body: [
      'A stack is last in, first out, like a pile of plates: you only touch the top. A queue is first in, first out, like a line at a shop: the person who arrived first is served first.',
      'Both are simple, and a surprising amount of software is built on them.',
    ],
    realWorld: 'Undo (Ctrl+Z) is a stack of your recent actions. A printer, a music queue and a food-delivery order line are queues.',
  },
  {
    at: 135,
    title: 'Hash maps: jump straight to the answer',
    body: [
      'A hash map stores key and value pairs, for example "alice" and 1. A hash function turns the key into a number that tells the computer which bucket (box) to look in, so it does not search at all.',
      'Looking something up takes about O(1), even with millions of entries.',
    ],
    realWorld: 'When you log in, the site finds your account among millions of users almost instantly. That is a hash lookup.',
  },
  {
    at: 155,
    title: 'Trees and graphs: connections everywhere',
    body: [
      'A tree is a structure that branches, like folders inside folders. A graph is the general version: dots (nodes) joined by lines (edges), with no strict top.',
      'Searching them is a walk: depth-first goes deep before turning back, breadth-first spreads out level by level.',
    ],
    realWorld: 'Your files are a tree. Maps finding the fastest route and a social app suggesting "people you may know" are graph problems.',
  },
  {
    at: 170,
    title: 'What comes next',
    body: [
      'We measure how good an approach is with Big-O: how the work grows as the input grows. O(1) stays flat, O(n) grows in a line, O(n²) explodes.',
      'In the full film we build each idea slowly, from sorting to dynamic programming and bit tricks, one picture at a time.',
    ],
  },
];

import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'stacks',
  title: 'Stacks',
  tagline: 'last in, first out',
  chapterLabel: 'Stacks',
  duration: 188,
  notes: [
    {
      at: 0,
      title: 'The pile behind "undo"',
      body: [
        'Every time you do something in a drawing or writing app, the app puts a small note on a pile: "added a house", "typed a word". When you press undo, it takes the top note and reverses it.',
        'The newest note is always on top, so your latest action is undone first. Nothing has to be searched for.',
      ],
      realWorld: 'Press undo ten times in a text editor and you travel back in time, one step after the other. You are watching a pile being taken apart.',
    },
    {
      at: 25.4,
      title: 'Push, pop and peek',
      body: [
        'Such a pile is called a stack. You may do three things. Push puts an item on top. Pop takes the top item off. Peek looks at the top item and leaves it there.',
        'The item that went on last comes off first. People shorten that to LIFO: last in, first out.',
        'In Python you do not need anything new. A list is a stack, as long as you only use its end: append is push, pop() is pop, and stack[-1] is peek.',
      ],
    },
    {
      at: 60.6,
      title: 'Why it is so quick',
      body: [
        'You cannot take out the bottom pancake without moving the others first. That sounds like a weakness, but it is the trick: because we only touch the top, no other item ever has to move.',
        'So push and pop take O(1), a small fixed amount of work, no matter how high the pile is. One care: pop() on an empty list is an error, so check that something is there.',
      ],
    },
    {
      at: 70.4,
      title: 'Functions wait in a pile',
      body: [
        'When dinner() calls cook(), dinner stops in the middle and waits. When cook() calls boil(), cook waits too. Python puts each started function on top of a pile, the call stack. Only the top one is running.',
        'When it is done, it comes off, and the one below goes on exactly where it stopped.',
      ],
      realWorld: 'You are writing a message, a call comes in, and during the call someone rings the doorbell. You finish with the door, then the call, then the message. That is a call stack.',
    },
    {
      at: 110.2,
      title: 'When the pile gets too high',
      body: [
        'If functions keep calling and never finish, the pile grows until the space reserved for it is used up. This is a stack overflow. Python stops earlier, with a RecursionError. We will meet it again in the part about factorials.',
      ],
    },
    {
      at: 118.4,
      title: 'Matching brackets',
      body: [
        'Walk through the text from left to right. Put every opening bracket on the stack. When a closing bracket comes, the bracket on top must be its partner. If so, take it off and go on. If not, or if the stack is empty, the text is wrong.',
        'At the end the stack must be empty, or else something was opened and never closed. That is what "return not stack" checks: an empty list counts as False, so "not stack" is True.',
      ],
      realWorld: 'Code editors do this to paint a lonely bracket red. Web browsers do something similar with the opening and closing tags of every page you visit.',
    },
    {
      at: 162.4,
      title: 'The back button',
      body: [
        'Each page you leave is pushed on a stack. Back pops the top one and shows it. Real browsers keep a second stack for the forward button: a page that comes off one pile is put on the other.',
      ],
      realWorld: 'Apps on your phone do it as well. Each screen you open lies on top of the last, and a swipe back takes the top one away.',
    },
    {
      at: 179.8,
      title: 'When to reach for a stack',
      body: [
        'Think "stack" when the most recent thing matters first: undoing, going back, finishing what was started last, or checking that things are properly nested inside each other.',
        'Next we look at a chain of items that do not even need to sit side by side.',
      ],
    },
  ],
};

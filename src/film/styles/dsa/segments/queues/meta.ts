import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'queues',
  title: 'Queues',
  tagline: 'first come, first served',
  chapterLabel: 'Queues',
  duration: 184,
  notes: [
    {
      at: 0,
      title: 'A fair line for the printer',
      body: [
        'Three people press print at almost the same moment, but there is only one printer. So the jobs wait in a line. The one that came first is printed first, and new jobs join at the back.',
        'A waiting line like this is called a queue.',
      ],
      realWorld: 'Tickets for a big concert, orders in a kitchen, files you upload: whenever many want something and only a few can be served, there is a queue behind the screen.',
    },
    {
      at: 26.4,
      title: 'Enqueue and dequeue',
      body: [
        'To enqueue means to join at the back. To dequeue means to leave at the front. Nobody can overtake.',
        'What goes in first comes out first. People shorten that to FIFO: first in, first out. In Python, a deque does the job: append joins at the back, popleft leaves at the front, and q[0] looks at the front without taking it.',
      ],
    },
    {
      at: 70.4,
      title: 'Why list.pop(0) is slow',
      body: [
        'A Python list is an array, and an array has no gaps. If the first item leaves, all the others move one place forward. One pop(0) is O(n), where n is the number of items waiting.',
        'Serving a whole line of 8 costs 7 + 6 + 5 + 4 + 3 + 2 + 1 = 28 moves. For 1000 it is already 499,500.',
      ],
      realWorld: 'A program with this mistake feels fine while you test it with ten items. On the busiest day of the year, with a hundred thousand, it suddenly crawls.',
    },
    {
      at: 94.8,
      title: 'A deque leaves everyone in place',
      body: [
        'A deque only moves its "front" mark on. The items themselves stay where they are. Both append and popleft are O(1): one small step, however long the line is.',
        'A linked list with a head and a last pointer works as a queue too: take from the head, add after the last.',
      ],
    },
    {
      at: 112.4,
      title: 'Seats in a circle',
      body: [
        'There is another neat way: a circular queue. Take an array with a fixed number of seats and pretend that after the last seat comes the first one again.',
        'The sign % gives what is left over after dividing. 6 % 6 is 0, so after seat 5 we are back at seat 0. Seats that became free at the front are used again, and nothing ever has to move.',
        'Our short version does not check if the table is full. A real one would refuse the seventh guest, or let the oldest one go.',
      ],
      realWorld: 'In a video call, sound arrives in little pieces and goes into such a ring, while your speaker reads from the other side. That smooths out small hiccups on the line.',
    },
    {
      at: 154.4,
      title: 'Stack or queue?',
      body: [
        'Both let things wait. A stack hands you the newest one first, a queue the oldest one first. Ask yourself: is it about going back (stack), or about taking turns (queue)?',
      ],
    },
    {
      at: 168.8,
      title: 'When to reach for a queue',
      body: [
        'Use a queue when work must be done in the order it arrived, or when one part of a program is quicker than the other and things have to wait in between. Later we will use one to explore maps ring by ring.',
      ],
      realWorld: 'When you send ten messages without a connection, they wait in a queue on your phone. As soon as you are back online they go out, in the right order.',
    },
  ],
};

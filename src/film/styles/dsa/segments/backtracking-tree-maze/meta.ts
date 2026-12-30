import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'backtracking-tree-maze',
  title: 'Escape the maze',
  tagline: 'try, get stuck, step back',
  chapterLabel: 'Backtracking',
  duration: 186,
  notes: [
    {
      at: 0,
      title: 'Lost between the hedges',
      body: [
        'You stand in a hedge maze and see only the next junction. How do you get out without a map? You pick a way, follow it, and if it ends at a hedge you walk back to the last junction and pick the other one.',
        'That simple habit is a powerful programming idea called backtracking.',
      ],
      realWorld: 'Robot vacuum cleaners and characters in games meet this problem all the time: go on until you are stuck, then return to the last place where another way was open.',
    },
    {
      at: 6,
      title: 'The maze as data',
      body: [
        'A program does not need a picture of the maze. It only needs to know, for each room, which doors lead onwards. Here a dictionary holds that: room A has doors to B and C.',
        'Rooms D, E and F have an empty list. They are dead ends.',
      ],
    },
    {
      at: 22,
      title: 'Step in, look around, step back',
      body: [
        'The function escape does three things. It adds the room to the path (step in). It tries every door by calling itself for the next room (go deeper). If no door led out, it removes the room again with path.pop() (step back).',
        'A function that calls itself is called recursive. Each call remembers where it was, so after a dead end the program simply continues in the room before.',
      ],
    },
    {
      at: 46,
      title: 'Undo is the whole trick',
      body: [
        'Watch the crumbs. They always show the way from the entrance to where we are now, and nothing else. When we walk back, the crumbs of the dead end are picked up again.',
        'If we forgot to undo, the answer would contain every wrong turn. With undo, the path that is left at the end is a correct way out: A, C, G, out.',
      ],
      realWorld: 'It is the same as trying on clothes: put it on, look, and if it does not fit, take it off before you try the next thing.',
    },
    {
      at: 74,
      title: 'A maze is a tree lying down',
      body: [
        'Draw each junction as a point and each choice as a branch, and the maze becomes a tree. The entrance is the root, dead ends are leaves. Backtracking explores one branch completely before it starts the next one.',
      ],
    },
    {
      at: 90,
      title: 'Pruning: do not even go there',
      body: [
        'Suppose a sign tells us that room B is closed. Then everything behind B is useless as well, so we never enter that branch. Cutting off a branch early is called pruning, like cutting a branch from a garden tree.',
        'Without pruning we stepped into 8 rooms. With it, only 5. In big problems this is the difference between a second and a lifetime.',
      ],
    },
    {
      at: 108,
      title: 'No maze, same idea: packing a bag',
      body: [
        'Three things weigh 4, 3 and 2 kilos, and the bag may hold 5. Which combinations fit? For each thing there are two choices: take it or leave it. So this is a maze of yes/no doors.',
        'Take it, continue with the next thing, then take it out again and continue without it. As soon as the bag is too heavy we stop: adding more can only make it worse. That is pruning again.',
      ],
      realWorld: 'Suggesting which films fit in a three-hour flight, or which coupons add up to the best price, is the same puzzle with other numbers.',
    },
    {
      at: 148,
      title: 'Why pruning matters: doubling',
      body: [
        'Each extra yes/no question doubles the number of combinations: 3 things give 8, 10 give 1,024 and 20 give more than a million. We write O(2^n), said "two to the power of n". It is one of the fastest-growing costs there is.',
        'Backtracking does not change that worst case. It wins by cutting off hopeless branches early.',
      ],
    },
    {
      at: 164,
      title: 'Puzzles, timetables, routes',
      body: [
        'A sudoku solver writes a number, checks the rules, goes on, and wipes it out again when it gets stuck. A person does it with a pencil and an eraser.',
        'The recipe is always the same: choose, explore, undo.',
      ],
      realWorld: 'School timetables, seating plans and the puzzle generator in your phone\'s game app all use versions of this recipe.',
    },
  ],
};

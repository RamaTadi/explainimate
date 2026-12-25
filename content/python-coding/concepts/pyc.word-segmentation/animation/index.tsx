import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.word-segmentation',
  title: "Can the string be split into dictionary words?",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Can the string be split into dictionary words?", load: () => import('./chapters/01-walkthrough') }],
});

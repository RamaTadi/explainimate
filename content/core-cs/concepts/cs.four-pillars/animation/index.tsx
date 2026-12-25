import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.four-pillars',
  title: 'The four pillars of OOP at a glance',
  assumes: 'Python 3 classes; the ideas are the same in Java, C++ and C#',
  chapters: [{ slug: 'four-tiles', title: 'Four pillars, four mini examples', load: () => import('./chapters/01-four-tiles') }],
});

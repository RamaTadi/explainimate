import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.comments-and-indentation',
  title: "Comments, indentation and code blocks",
  assumes: 'Python 3',
  chapters: [{ slug: 'blocks', title: "Indentation makes blocks", load: () => import('./chapters/01-blocks') }],
});

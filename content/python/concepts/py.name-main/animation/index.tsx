import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.name-main',
  title: 'if __name__ == "__main__"',
  assumes: 'Python 3',
  chapters: [{ slug: 'run-or-imported', title: 'Run directly or imported?', load: () => import('./chapters/01-run-or-imported') }],
});

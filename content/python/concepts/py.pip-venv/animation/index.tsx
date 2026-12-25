import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.pip-venv',
  title: 'pip and virtual environments',
  assumes: 'Python 3',
  chapters: [{ slug: 'a-private-package-folder', title: 'A private package folder per project', load: () => import('./chapters/01-a-private-package-folder') }],
});

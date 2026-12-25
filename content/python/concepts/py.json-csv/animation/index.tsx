import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.json-csv',
  title: 'Working with JSON and CSV',
  assumes: 'Python 3',
  chapters: [{ slug: 'text-to-data-and-back', title: 'Text to data and back', load: () => import('./chapters/01-text-to-data-and-back') }],
});

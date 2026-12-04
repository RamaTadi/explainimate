import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dicts',
  title: "Dictionaries",
  assumes: 'Python 3',
  chapters: [{ slug: 'labelled-drawers', title: "Labelled drawers", load: () => import('./chapters/01-labelled-drawers') }],
});

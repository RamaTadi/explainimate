import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-mart',
  title: 'Data mart',
  assumes: 'general data engineering',
  chapters: [{ slug: 'a-shelf-per-team', title: 'A shelf per team', load: () => import('./chapters/01-a-shelf-per-team') }],
});

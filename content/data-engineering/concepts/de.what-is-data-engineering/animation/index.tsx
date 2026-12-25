import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.what-is-data-engineering',
  title: 'What data engineering is',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'from-raw-to-ready', title: 'From raw data to ready data', load: () => import('./chapters/01-from-raw-to-ready') }],
});

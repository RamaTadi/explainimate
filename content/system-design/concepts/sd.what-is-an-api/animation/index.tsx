import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.what-is-an-api',
  title: 'What an API is',
  assumes: 'the web (HTTP)',
  chapters: [{ slug: 'the-menu', title: 'The menu', load: () => import('./chapters/01-the-menu') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.availability-and-nines',
  title: 'Availability and the nines',
  assumes: 'A service made of a few servers and a database',
  chapters: [{ slug: 'zooming-into-a-year', title: 'Zooming into a year', load: () => import('./chapters/01-zooming-into-a-year') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-volume-velocity-variety',
  title: 'Volume, velocity, variety (the 3 Vs)',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'when-one-laptop-is-not-enough', title: 'When one laptop is not enough', load: () => import('./chapters/01-when-one-laptop-is-not-enough') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.cdc-methods',
  title: 'CDC methods: timestamp, triggers, log-based',
  assumes: 'a relational source database such as PostgreSQL or MySQL',
  chapters: [{ slug: 'three-ways', title: 'Three ways to catch a change', load: () => import('./chapters/01-three-ways') }],
});

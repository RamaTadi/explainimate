import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.medallion-architecture',
  title: 'Medallion layers: bronze, silver, gold',
  assumes: 'a lakehouse with SQL tables',
  chapters: [{ slug: 'raw-to-ready', title: 'From raw to ready', load: () => import('./chapters/01-raw-to-ready') }],
});

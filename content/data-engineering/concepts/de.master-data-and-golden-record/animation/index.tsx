import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.master-data-and-golden-record',
  title: 'Master data and entity resolution',
  assumes: 'customer data from several source systems',
  chapters: [{ slug: 'three-into-one', title: 'Three records, one customer', load: () => import('./chapters/01-three-into-one') }],
});

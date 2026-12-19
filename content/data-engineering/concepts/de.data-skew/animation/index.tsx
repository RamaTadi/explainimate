import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-skew',
  title: 'Data skew and salting',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'one-hot-key', title: 'One hot key, one slow task', load: () => import('./chapters/01-one-hot-key') }],
});

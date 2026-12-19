import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dataframe',
  title: 'DataFrames, Datasets and Spark SQL',
  assumes: 'basic SQL SELECT; Spark driver and executors',
  chapters: [{ slug: 'a-table-split-across-machines', title: 'A table split across machines', load: () => import('./chapters/01-a-table-split-across-machines') }],
});

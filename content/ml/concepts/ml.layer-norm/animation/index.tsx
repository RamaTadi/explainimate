import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.layer-norm',
  title: 'Layer normalization vs batch norm',
  assumes: 'batch normalization',
  chapters: [{ slug: 'columns-vs-rows', title: 'Columns vs rows', load: () => import('./chapters/01-columns-vs-rows') }],
});

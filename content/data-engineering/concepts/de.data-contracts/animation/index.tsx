import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-contracts',
  title: 'Data contracts and schema checks',
  assumes: 'a producer team and consuming data pipelines',
  chapters: [{ slug: 'block-the-break', title: 'Block the breaking change', load: () => import('./chapters/01-block-the-break') }],
});

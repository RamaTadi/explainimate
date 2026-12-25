import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.late-arriving-dimensions',
  title: 'Late-arriving dimensions and unknown members',
  assumes: 'general data engineering; star schemas and SCD Type 2',
  chapters: [{ slug: 'park-then-rekey', title: 'Park it, then re-key it', load: () => import('./chapters/01-park-then-rekey') }],
});

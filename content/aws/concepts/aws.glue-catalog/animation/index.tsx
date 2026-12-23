import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.glue-catalog',
  title: 'Glue Data Catalog and crawlers',
  assumes: 'S3 data lakes',
  chapters: [{ slug: 'crawler-writes-schema', title: 'A crawler writes the schema', load: () => import('./chapters/01-crawler-writes-schema') }],
});

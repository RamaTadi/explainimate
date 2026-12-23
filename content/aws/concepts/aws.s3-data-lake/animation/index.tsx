import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-data-lake',
  title: 'Data lake on S3 (and OLTP vs OLAP services)',
  assumes: 'basic AWS (S3) and data lakes',
  chapters: [{ slug: 'zones-catalog-engines', title: 'Zones, a catalog, many engines', load: () => import('./chapters/01-zones-catalog-engines') }],
});

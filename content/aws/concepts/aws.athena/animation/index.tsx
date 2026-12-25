import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.athena',
  title: 'Athena: SQL on S3 (with Parquet and partitions)',
  assumes: 'S3 data lakes, the Glue Data Catalog and Parquet',
  chapters: [{ slug: 'pay-for-what-you-scan', title: 'Pay for what you scan', load: () => import('./chapters/01-pay-for-what-you-scan') }],
});

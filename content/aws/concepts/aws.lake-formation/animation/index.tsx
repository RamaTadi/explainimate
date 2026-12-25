import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lake-formation',
  title: 'Lake Formation and data governance on AWS',
  assumes: 'A data lake on S3 with tables in the Glue Data Catalog',
  chapters: [{ slug: 'one-table-two-views', title: 'One table, two views', load: () => import('./chapters/01-one-table-two-views') }],
});

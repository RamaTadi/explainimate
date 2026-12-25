import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.glue-etl',
  title: 'Glue ETL jobs',
  assumes: 'S3 data lakes, the Glue Data Catalog and ETL',
  chapters: [{ slug: 'serverless-spark-job', title: 'A serverless Spark job', load: () => import('./chapters/01-serverless-spark-job') }],
});

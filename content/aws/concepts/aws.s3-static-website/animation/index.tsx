import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-static-website',
  title: 'S3 static website hosting',
  assumes: 'S3 buckets and bucket policies',
  chapters: [{ slug: 'a-bucket-as-a-website', title: 'A bucket as a website', load: () => import('./chapters/01-a-bucket-as-a-website') }],
});

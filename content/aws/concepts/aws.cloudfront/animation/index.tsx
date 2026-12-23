import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudfront',
  title: "CloudFront CDN",
  assumes: "An S3 bucket or web server holding your files; AWS regions and edge locations",
  chapters: [{ slug: 'nearest-edge-first', title: "Nearest edge first", load: () => import('./chapters/01-nearest-edge-first') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.static-site-design',
  title: 'Reference design: global static site on S3 + CloudFront + Route 53',
  assumes: 'Basic AWS: S3 bucket policies, CloudFront, Route 53',
  chapters: [{ slug: 'request-path', title: 'Following one request', load: () => import('./chapters/01-request-path') }],
});

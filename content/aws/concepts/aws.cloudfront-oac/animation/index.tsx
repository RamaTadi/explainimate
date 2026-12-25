import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudfront-oac',
  title: "Securing S3 behind CloudFront (OAC), HTTPS, WAF",
  assumes: "CloudFront distributions in front of S3; S3 bucket policies and Block Public Access",
  chapters: [{ slug: 'only-through-the-front-door', title: "Only through the front door", load: () => import('./chapters/01-only-through-the-front-door') }],
});

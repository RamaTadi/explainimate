import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.route53',
  title: "Route 53 hosted zones and records",
  assumes: "DNS turns names into IP addresses",
  chapters: [{ slug: 'name-to-answer', title: "Name to answer", load: () => import('./chapters/01-name-to-answer') }],
});

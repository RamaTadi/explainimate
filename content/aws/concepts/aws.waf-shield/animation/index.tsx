import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.waf-shield',
  title: "WAF and Shield",
  assumes: "CloudFront edges in front of your app; HTTP requests and basic network traffic",
  chapters: [{ slug: 'filter-and-absorb', title: "Filter and absorb", load: () => import('./chapters/01-filter-and-absorb') }],
});

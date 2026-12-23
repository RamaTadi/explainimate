import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudfront-caching',
  title: "TTL, invalidation and cache keys",
  assumes: "CloudFront edges cache files from an origin; HTTP Cache-Control and max-age",
  chapters: [{ slug: 'stale-until-told', title: "Stale until told", load: () => import('./chapters/01-stale-until-told') }],
});

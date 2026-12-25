import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.route53-routing',
  title: "Routing policies (simple, weighted, latency, failover, geo)",
  assumes: "Route 53 hosted zones and records; an app running in several AWS regions",
  chapters: [{ slug: 'one-question-many-answers', title: "One question, many answers", load: () => import('./chapters/01-one-question-many-answers') }],
});

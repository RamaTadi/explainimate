import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cost-levers',
  title: 'Cost levers: rightsizing, pricing models, storage tiers',
  assumes: 'Basic AWS: EC2 instance sizes and pricing models, S3',
  chapters: [{ slug: 'three-levers', title: 'Three levers', load: () => import('./chapters/01-three-levers') }],
});

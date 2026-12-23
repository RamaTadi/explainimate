import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.instance-types',
  title: "Instance families and sizing",
  assumes: "EC2 instances",
  chapters: [{ slug: 'families-and-sizes', title: "Families and sizes", load: () => import('./chapters/01-families-and-sizes') }],
});

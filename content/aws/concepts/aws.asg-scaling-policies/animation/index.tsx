import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.asg-scaling-policies',
  title: 'Target tracking, step and scheduled scaling',
  assumes: 'an Auto Scaling group with min, desired and max capacity',
  chapters: [{ slug: 'one-day-three-policies', title: 'One day, three policies', load: () => import('./chapters/01-one-day-three-policies') }],
});

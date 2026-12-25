import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.rds',
  title: 'RDS: managed relational databases (vs DB on EC2)',
  assumes: 'EC2 instances, subnets and what a relational database is',
  chapters: [{ slug: 'who-does-the-chores', title: 'Who does the chores?', load: () => import('./chapters/01-who-does-the-chores') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.high-availability',
  title: 'High availability across AZs',
  assumes: 'Availability Zones, Auto Scaling groups and RDS Multi-AZ',
  chapters: [{ slug: 'lose-a-zone-keep-the-app', title: 'Lose a zone, keep the app', load: () => import('./chapters/01-lose-a-zone-keep-the-app') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.global-accelerator',
  title: "Global Accelerator vs CloudFront",
  assumes: "CloudFront edge locations; apps running in more than one AWS region",
  chapters: [{ slug: 'enter-early-ride-the-backbone', title: "Enter early, ride the backbone", load: () => import('./chapters/01-enter-early-ride-the-backbone') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ami',
  title: "AMIs (machine images)",
  assumes: "EC2 instances",
  chapters: [{ slug: 'image-and-copy', title: "Image once, launch many", load: () => import('./chapters/01-image-and-copy') }],
});

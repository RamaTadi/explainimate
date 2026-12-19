import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-offsets',
  title: 'Offsets',
  assumes: 'Apache Kafka',
  chapters: [{ slug: 'resume-from-commit', title: 'Resume from the commit', load: () => import('./chapters/01-resume-from-commit') }],
});

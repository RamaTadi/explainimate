import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.opensearch',
  title: 'OpenSearch Service',
  assumes: 'A relational database such as RDS',
  chapters: [{ slug: 'words-to-documents', title: 'Words point to documents', load: () => import('./chapters/01-words-to-documents') }],
});

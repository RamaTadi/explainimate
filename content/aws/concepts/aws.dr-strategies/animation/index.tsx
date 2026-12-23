import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dr-strategies',
  title: 'Backup-restore, pilot light, warm standby, multi-site',
  assumes: 'Basic AWS: regions, RTO and RPO',
  chapters: [{ slug: 'four-rungs', title: 'Four rungs', load: () => import('./chapters/01-four-rungs') }],
});

import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.rds-proxy',
  title: 'RDS Proxy and connection pooling',
  assumes: 'Lambda concurrency and a relational database on RDS',
  chapters: [{ slug: 'many-callers-few-connections', title: 'Many callers, few connections', load: () => import('./chapters/01-many-callers-few-connections') }],
});

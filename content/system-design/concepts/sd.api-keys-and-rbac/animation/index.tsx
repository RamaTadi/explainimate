import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.api-keys-and-rbac',
  title: 'API keys and role-based access',
  assumes: 'HTTP APIs, authentication and authorization',
  chapters: [{ slug: 'key-role-permission', title: 'Key, role, permission', load: () => import('./chapters/01-key-role-permission') }],
});

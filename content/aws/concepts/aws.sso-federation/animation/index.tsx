import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sso-federation',
  title: "Federation, IAM Identity Center and Cognito",
  assumes: "IAM users, roles and temporary credentials",
  chapters: [{ slug: 'sign-in-elsewhere', title: "Sign in somewhere else", load: () => import('./chapters/01-sign-in-elsewhere') }],
});

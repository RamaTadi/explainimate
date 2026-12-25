import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.mse-mae-rmse',
  title: 'MAE, MSE, RMSE',
  assumes: 'school arithmetic; Python 3 with NumPy for the code',
  chapters: [{ slug: 'sticks-and-squares', title: 'Sticks and squares', load: () => import('./chapters/01-sticks-and-squares') }],
});

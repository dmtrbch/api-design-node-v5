import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.ts';
import { createHabit, getUserHabits, updateHabit } from '../controllers/habitController.ts';
import { validateBody } from '../middleware/validation.ts';
import z from 'zod';

const createHabitSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  frequency: z.string(),
  targetCount: z.number(),
  tagIds: z.array(z.string()).optional(),
})

const router = Router();

router.use(authenticateToken); // enforce token authentication middleware on all the habit routes

router.get('/', getUserHabits);

router.patch('/:id', updateHabit);

router.get('/:id', (req, res) => {
  res.json({ message: 'got one habit' });
});

router.post('/', validateBody(createHabitSchema), createHabit);

router.delete('/:id', (req, res) => {
  res.json({ message: 'deleted habit' });
});

router.post('/:id/complete', (req, res) => {
  res.json({ message: 'completed habit' }).status(201);
});

export default router;
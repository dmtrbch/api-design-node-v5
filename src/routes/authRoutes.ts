import { Router } from 'express';
import { login, register } from '../controllers/authController.ts';
import { validateBody } from '../middleware/validation.ts';
import { insertUserSchema } from '../db/schema.ts';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

const router = Router();

router.post('/register', validateBody(insertUserSchema), register);

router.post('/login', validateBody(loginSchema), login);

export default router; // if you want to import a module you have to export it first, a module is just a closure, a closure is just a function
// functions can't reach inside a function unless the function returns something in the first placec
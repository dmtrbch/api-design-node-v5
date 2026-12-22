import express from 'express';
import authRoutes from './routes/authRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import habitRoutes from './routes/habitRoutes.ts';

import cors from 'cors';
import morgan from 'morgan'; // most middleware are higher order functions so there is the potential to pass an options
import helmet from 'helmet';
import { isTest } from '../env.ts';
import { errorHandler } from './middleware/errorHandler.ts';

const app = express();
// MIDDELWARES
app.use(helmet());
app.use(cors()); // if you don't have cors policy the browser will block everything
app.use(express.json()); // if we don't use it if we try to post json up to the server without this middleware, 
// we won't be able to access it as an object on the request body, 
// we will just get the buffer implementation
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', {
  skip: () => isTest(),
}));


app.get('/health', (req, res) => {
  res.json({
    message: 'hello',
  }).status(200);
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/habits', habitRoutes);

app.use(errorHandler);

export { app };

export default app;


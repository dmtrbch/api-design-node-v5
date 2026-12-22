import { app } from './server.ts';
import { env } from '../env.ts';

app.listen(env.PORT, () => {
  console.log(`server running on port: ${env.PORT}`);
});

// cors is browser thing

// if you are gonna respond in a middleware don't run next()

// helmet security
// morgan logger
// cors middleware
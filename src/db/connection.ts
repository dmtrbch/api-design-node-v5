import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';
import { env, isProd } from '../../env.ts';
import { remember } from '@epic-web/remember'; // is creating a singleton, cached version of some value

const createPool = () => {
  return new Pool({
    connectionString: env.DATABASE_URL,
  });
}

let client;

if (isProd()) {
  client = createPool();
} else {
  client = remember('dbPool', () => createPool()); //  we are doing this because od development and the node js server wathcing
  // and not to open moer db connections and it can cause memory leaks from unclosed connections
}

export const db = drizzle({ client, schema });

export default db;
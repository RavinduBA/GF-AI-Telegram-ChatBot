import * as schema from '#root/db/schema.js'
import { env } from '#root/env.js'
import { drizzle } from 'drizzle-orm/node-postgres'

const db = drizzle(env.DATABASE_URL!, { schema })

export { db }

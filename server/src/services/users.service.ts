import { asc } from 'drizzle-orm'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'

export async function listUsers() {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .orderBy(asc(users.name))
}

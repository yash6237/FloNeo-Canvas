import { PrismaClient } from '@prisma/client'

// Prisma singleton — avoids exhausting connections during dev hot reloads.
const globalForPrisma = globalThis
export const prisma =
  globalForPrisma.__canvasPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['error', 'warn'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.__canvasPrisma = prisma

/** Parse a schema that may be stored as a JSON string or object. */
export function parseSchema(value) {
  if (!value) return null
  if (typeof value === 'object') return value
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function stringifySchema(schema) {
  return JSON.stringify(schema ?? {})
}

/** Build the compact DTO the client uses. */
export function projectDTO(project) {
  return {
    id: project.id,
    name: project.name,
    idea: project.idea,
    schema: parseSchema(project.schema),
    provider: project.provider,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    publish: project.publish
      ? { slug: project.publish.slug, views: project.publish.views, publishedAt: project.publish.publishedAt }
      : null,
  }
}

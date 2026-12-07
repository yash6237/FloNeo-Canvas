/**
 * Switch Prisma between SQLite (zero-setup local demo) and PostgreSQL
 * (the exact stack FloNeo uses).
 *
 *   node scripts/use-postgres.mjs     # switch schema.prisma to postgres
 *   node scripts/use-postgres.mjs --sqlite
 *
 * The SQLite schema is kept at prisma/schema.sqlite.prisma so switching back
 * is always possible. DATABASE_URL still lives in .env and is never touched.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const schemaDir = path.join(root, 'prisma')
const target = path.join(schemaDir, 'schema.prisma')
const postgres = path.join(schemaDir, 'schema.postgres.prisma')
const sqlite = path.join(schemaDir, 'schema.sqlite.prisma')

const toPostgres = !process.argv.includes('--sqlite')

// Keep a pristine copy of whichever variant is currently active.
const current = fs.readFileSync(target, 'utf8')
if (current.includes('provider = "sqlite"') && !fs.existsSync(sqlite)) {
  fs.writeFileSync(sqlite, current)
}
if (current.includes('provider = "postgresql"') && !fs.existsSync(postgres)) {
  fs.writeFileSync(postgres, current)
}

const source = toPostgres ? postgres : sqlite
if (!fs.existsSync(source)) {
  console.error(`Missing ${path.basename(source)} — cannot switch.`)
  process.exit(1)
}

fs.copyFileSync(source, target)

console.log(`Prisma schema is now ${toPostgres ? 'PostgreSQL' : 'SQLite'} (${path.relative(root, target)}).`)
console.log('\nNext:')
if (toPostgres) {
  console.log('  1. Start Postgres, e.g. docker compose -f docker-compose.postgres.yml up -d db')
  console.log('  2. Put this in .env:')
  console.log('     DATABASE_URL="postgresql://canvas:canvas@localhost:5432/canvas?schema=public"')
} else {
  console.log('  1. Put this in .env:')
  console.log('     DATABASE_URL="file:./dev.db"')
}
console.log('  2. npx prisma generate')
console.log('  3. npx prisma db push')

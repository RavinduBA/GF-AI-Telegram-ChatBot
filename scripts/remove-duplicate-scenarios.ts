#!/usr/bin/env tsx
import process from 'node:process'
import { sql } from 'drizzle-orm'
import { db } from '../src/db/index.js'

async function removeDuplicates() {
  console.log('🔍 Finding duplicate scenarios...')

  // Delete duplicate scenarios, keeping only the lowest ID for each title
  const result = await db.execute(sql`
    DELETE FROM scenarios a
    USING scenarios b
    WHERE a.id > b.id 
    AND a.title = b.title
  `)

  console.log('✅ Removed duplicates!')
  console.log(`Deleted ${result.rowCount} duplicate scenarios`)

  // Show remaining scenarios
  const remaining = await db.query.scenariosTable.findMany({
    columns: {
      id: true,
      title: true,
      isPremium: true,
    },
    orderBy: (scenarios, { asc }) => [asc(scenarios.id)],
  })

  console.log('\n📊 Remaining scenarios:')
  remaining.forEach((s) => {
    console.log(`  ${s.id}. ${s.title} ${s.isPremium ? '⭐ (Premium)' : '🆓 (Free)'}`)
  })

  process.exit(0)
}

removeDuplicates().catch(console.error)

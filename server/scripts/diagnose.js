// server/scripts/diagnose.js

import 'dotenv/config'
import mongoose from 'mongoose'
import Center from '../modules/center/center.model.js'
import Subscription from '../modules/subscription/subscription.model.js'

async function run() {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('✅ Connected to MongoDB\n')

  const centers       = await Center.find().select('_id name ownerUserId')
  const subscriptions = await Subscription.find()

  console.log(`📊 Total Centers:       ${centers.length}`)
  console.log(`📊 Total Subscriptions: ${subscriptions.length}\n`)

  console.log('--- CENTERS ---')
  centers.forEach((c) => {
    console.log(`  ${c._id} | ${c.name} | owner: ${c.ownerUserId?.toString() || 'none'}`)
  })

  console.log('\n--- SUBSCRIPTIONS ---')
  subscriptions.forEach((s) => {
    console.log(`  center: ${s.centerId} | plan: ${s.plan} | status: ${s.status}`)
  })

  // Find centers without subscriptions
  const subCenterIds = new Set(subscriptions.map((s) => s.centerId.toString()))
  const missing      = centers.filter((c) => !subCenterIds.has(c._id.toString()))

  console.log(`\n⚠️  Centers WITHOUT subscription: ${missing.length}`)
  missing.forEach((c) => console.log(`     ${c._id} | ${c.name}`))

  await mongoose.disconnect()
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error:', err)
  process.exit(1)
})
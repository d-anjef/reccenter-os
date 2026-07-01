import Broadcast from './broadcast.model.js'
import User      from '../user/user.model.js'
import Center    from '../center/center.model.js'
import ApiError  from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { sendBroadcastEmail } from '../../shared/email/email.service.js'
import { sendPushToUser }     from '../push/push.service.js'

const BATCH_SIZE  = 2
const BATCH_DELAY = 1100

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const buildAudienceFilter = (centerId, audienceFilter, facilityTypes) => {
  const base = {
    centerId,
    role          : 'member',
    isActive      : true,
    approvalStatus: 'approved',
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  switch (audienceFilter) {
    case 'trusted':
      return { ...base, 'reliability.tier': 'trusted' }
    case 'active':
      return {
        ...base,
        $or: [
          { 'reliability.lastUpdatedAt': { $gte: thirtyDaysAgo } },
          { updatedAt: { $gte: thirtyDaysAgo } },
        ],
      }
    case 'inactive_30d':
      return {
        ...base,
        $and: [
          { $or: [
            { 'reliability.lastUpdatedAt': { $lt: thirtyDaysAgo } },
            { 'reliability.lastUpdatedAt': null },
          ]},
          { updatedAt: { $lt: thirtyDaysAgo } },
        ],
      }
    case 'facility':
      return base
    case 'all':
    default:
      return base
  }
}

export const previewAudience = async ({ centerId, audienceFilter, facilityTypes }) => {
  const filter = buildAudienceFilter(centerId, audienceFilter, facilityTypes)

  const emailCount = await User.countDocuments({
    ...filter,
    email                   : { $exists: true, $ne: null, $ne: '' },
    'notificationPrefs.email': { $ne: false },
  })

  const pushCount = await User.countDocuments({
    ...filter,
    'notificationPrefs.inApp': { $ne: false },
  })

  const totalCount = await User.countDocuments(filter)

  return {
    total : totalCount,
    email : emailCount,
    push  : pushCount,
  }
}

export const createBroadcast = async ({ centerId, sentBy, subject, message, audienceFilter, facilityTypes, channels }) => {
  if (!subject?.trim() || subject.trim().length < 3) {
    throw new ApiError(400, 'Subject must be at least 3 characters')
  }
  if (!message?.trim() || message.trim().length < 10) {
    throw new ApiError(400, 'Message must be at least 10 characters')
  }
  if (!channels?.email && !channels?.push) {
    throw new ApiError(400, 'Select at least one channel (email or push)')
  }

  const broadcast = await Broadcast.create({
    centerId,
    sentBy,
    subject : subject.trim(),
    message : message.trim(),
    audienceFilter: audienceFilter ?? 'all',
    facilityTypes : facilityTypes ?? [],
    channels,
    status  : 'draft',
  })

  return broadcast
}

const runBroadcast = async (broadcastId) => {
  const broadcast = await Broadcast.findById(broadcastId)
  if (!broadcast) return

  broadcast.status    = 'sending'
  broadcast.startedAt = new Date()
  await broadcast.save()

  try {
    const [center, sender] = await Promise.all([
      Center.findById(broadcast.centerId).lean(),
      User.findById(broadcast.sentBy).select('name').lean(),
    ])

    const filter = buildAudienceFilter(
      broadcast.centerId,
      broadcast.audienceFilter,
      broadcast.facilityTypes
    )

    const members = await User.find(filter)
      .select('name email notificationPrefs')
      .lean()

    broadcast.stats.total = members.length
    await broadcast.save()

    let sent     = 0
    let failed   = 0
    let pushSent = 0

    for (let i = 0; i < members.length; i += BATCH_SIZE) {
      const batch = members.slice(i, i + BATCH_SIZE)

      await Promise.all(batch.map(async (member) => {
        const promises = []

        if (broadcast.channels.email && member.email && member.notificationPrefs?.email !== false) {
          promises.push(
            sendBroadcastEmail({
              to        : member.email,
              memberName: member.name,
              subject   : broadcast.subject,
              message   : broadcast.message,
              senderName: sender?.name,
              tenant    : center,
            })
            .then(() => { sent++ })
            .catch((err) => {
              failed++
              console.warn(`[Broadcast] Email failed for ${member.email}:`, err.message)
            })
          )
        }

        if (broadcast.channels.push && member.notificationPrefs?.inApp !== false) {
          promises.push(
            sendPushToUser(member._id, {
              title: broadcast.subject,
              body : broadcast.message.slice(0, 150),
              url  : '/member/dashboard',
              tag  : `broadcast-${broadcastId}`,
            })
            .then(() => { pushSent++ })
            .catch(() => {})
          )
        }

        await Promise.all(promises)
      }))

      if (i + BATCH_SIZE < members.length) {
        await sleep(BATCH_DELAY)
      }
    }

    broadcast.stats.sent      = sent
    broadcast.stats.failed    = failed
    broadcast.stats.pushSent  = pushSent
    broadcast.status          = 'completed'
    broadcast.completedAt     = new Date()
    await broadcast.save()

    console.log(`[Broadcast] ${broadcastId} complete — ${sent} sent, ${failed} failed, ${pushSent} push`)
  } catch (err) {
    broadcast.status      = 'failed'
    broadcast.completedAt = new Date()
    await broadcast.save()
    console.error(`[Broadcast] ${broadcastId} failed:`, err.message)
  }
}

export const sendBroadcast = async ({ centerId, sentBy, subject, message, audienceFilter, facilityTypes, channels }) => {
  const broadcast = await createBroadcast({
    centerId, sentBy, subject, message, audienceFilter, facilityTypes, channels,
  })

  runBroadcast(broadcast._id).catch((err) =>
    console.error('[Broadcast] Background run failed:', err.message)
  )

  return broadcast
}

export const getBroadcastHistory = async (centerId, query) => {
  const filter = { centerId }

  const totalCount = await Broadcast.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const broadcasts = await Broadcast.find(filter)
    .populate('sentBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean()

  return { broadcasts, meta }
}

export const getBroadcastById = async (id, centerId) => {
  const broadcast = await Broadcast.findOne({ _id: id, centerId })
    .populate('sentBy', 'name email')
    .lean()

  if (!broadcast) throw new ApiError(404, 'Broadcast not found')
  return broadcast
}
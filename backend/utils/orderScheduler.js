import cron from 'node-cron'
import Order from '../models/Order.js'

// ⚠️ TEST TIMERS: Change these for production
// Production: shipped after 2 hours, delivered after 5 hours
// Testing: shipped after 30 seconds, delivered after 1 minute
const SHIPPED_DELAY = 2 * 60 * 60 * 1000 // 2 hours
const DELIVERED_DELAY = 5 * 60 * 60 * 1000 // 5 hours

export async function startOrderStatusScheduler() {
  console.log('🔄 Starting Order Status Scheduler...')
  console.log(`⏱️  TEST MODE: Shipped after ${SHIPPED_DELAY / 1000}s, Delivered after ${DELIVERED_DELAY / 1000}s`)

  // Run every 10 seconds to check for orders that need status updates
  cron.schedule('*/10 * * * * *', async () => {
    try {
      const now = new Date()

      // Check for orders that should move from confirmed → shipped
      const confirmedOrders = await Order.find({
        status: 'confirmed',
        createdAt: {
          $lt: new Date(now.getTime() - SHIPPED_DELAY),
        },
      })

      if (confirmedOrders.length > 0) {
        await Order.updateMany(
          {
            status: 'confirmed',
            createdAt: {
              $lt: new Date(now.getTime() - SHIPPED_DELAY),
            },
          },
          { status: 'shipped' }
        )
        console.log(`📦 Updated ${confirmedOrders.length} orders to "shipped"`)
      }

      // Check for orders that should move from shipped → delivered
      const shippedOrders = await Order.find({
        status: 'shipped',
        createdAt: {
          $lt: new Date(now.getTime() - DELIVERED_DELAY),
        },
      })

      if (shippedOrders.length > 0) {
        await Order.updateMany(
          {
            status: 'shipped',
            createdAt: {
              $lt: new Date(now.getTime() - DELIVERED_DELAY),
            },
          },
          { status: 'delivered' }
        )
        console.log(`✅ Updated ${shippedOrders.length} orders to "delivered"`)
      }
    } catch (error) {
      console.error('Error in order status scheduler:', error)
    }
  })
}

export function getEstimatedDeliveryTimes(createdAt) {
  const orderTime = new Date(createdAt)
  const shippedTime = new Date(orderTime.getTime() + SHIPPED_DELAY)
  const deliveredTime = new Date(orderTime.getTime() + DELIVERED_DELAY)

  return {
    shippedTime: shippedTime.toISOString(),
    deliveredTime: deliveredTime.toISOString(),
  }
}

export function getOrderTimeline(order) {
  const now = new Date()
  const orderTime = new Date(order.createdAt)
  const timeElapsed = now.getTime() - orderTime.getTime()

  return {
    status: order.status,
    confirmedTime: orderTime,
    estimatedShippedTime: new Date(orderTime.getTime() + SHIPPED_DELAY),
    estimatedDeliveredTime: new Date(orderTime.getTime() + DELIVERED_DELAY),
    timeElapsed,
    progressPercentage: Math.min((timeElapsed / DELIVERED_DELAY) * 100, 100),
  }
}

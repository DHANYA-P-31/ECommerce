import express from 'express'
import Order from '../models/Order.js'
import User from '../models/User.js'
import { sendOrderConfirmationEmail } from '../utils/emailService.js'

const router = express.Router()

// Create a new order
router.post('/', async (req, res) => {
  try {
    const { userId, items, subtotal, gstAmount, total, paymentMethod, shippingAddress, orderId } = req.body

    if (!userId || !items || !orderId || !shippingAddress) {
      return res.status(400).json({ message: 'Missing required fields' })
    }

    const newOrder = new Order({
      orderId,
      userId,
      items,
      subtotal,
      gstAmount,
      total,
      paymentMethod,
      shippingAddress,
      status: 'confirmed',
    })

    await newOrder.save()

    // Fetch user email and send confirmation email
    try {
      const user = await User.findById(userId).select('email username')
      if (user && user.email) {
        console.log(`Sending confirmation email to ${user.email} for order ${orderId}`)
        const emailSent = await sendOrderConfirmationEmail(user.email, user.username, newOrder)
        if (emailSent) {
          console.log(`Confirmation email sent successfully to ${user.email}`)
        } else {
          console.warn(`Failed to send confirmation email to ${user.email}`)
        }
      } else {
        console.warn(`User ${userId} has no email configured. Email not sent.`)
      }
    } catch (emailError) {
      console.error('Error sending confirmation email:', emailError)
      // Don't fail the order creation if email fails
    }

    res.status(201).json({
      message: 'Order created successfully',
      data: newOrder,
    })
  } catch (error) {
    console.error('Error creating order:', error)
    res.status(500).json({ message: 'Error creating order', error: error.message })
  }
})

// Get orders for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const orders = await Order.find({ userId }).sort({ createdAt: -1 })

    res.status(200).json({
      message: 'Orders fetched successfully',
      data: orders,
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    res.status(500).json({ message: 'Error fetching orders', error: error.message })
  }
})

// Get single order
router.get('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params

    const order = await Order.findById(orderId)

    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    res.status(200).json({
      message: 'Order fetched successfully',
      data: order,
    })
  } catch (error) {
    console.error('Error fetching order:', error)
    res.status(500).json({ message: 'Error fetching order', error: error.message })
  }
})

// Update order status
router.put('/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params
    const { status } = req.body

    if (!status) {
      return res.status(400).json({ message: 'Status is required' })
    }

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` })
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    )

    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    console.log(`📝 Order ${order.orderId} status updated to: ${status}`)

    res.status(200).json({
      message: 'Order status updated successfully',
      data: order,
    })
  } catch (error) {
    console.error('Error updating order status:', error)
    res.status(500).json({ message: 'Error updating order status', error: error.message })
  }
})

export default router

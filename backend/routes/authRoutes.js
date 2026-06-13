import bcrypt from 'bcryptjs'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const authRouter = Router()

function createToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'dev_secret', {
    expiresIn: '7d',
  })
}

authRouter.post('/signup', async (request, response) => {
  try {
    const { username, password } = request.body

    if (!username || !password) {
      return response.status(400).json({ message: 'Username and password are required.' })
    }

    const existing = await User.findOne({ username })

    if (existing) {
      return response.status(409).json({ message: 'Username already exists.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
      username,
      password: hashedPassword,
    })

    return response.status(201).json({
      message: 'Account created successfully.',
      user: { 
        id: user._id, 
        username: user.username,
        email: user.email || '',
        phone: user.phone || '',
        shippingAddress: user.shippingAddress || '',
        isAdmin: user.isAdmin,
      },
    })
  } catch (error) {
    return response.status(500).json({ message: 'Failed to create account.' })
  }
})

authRouter.post('/login', async (request, response) => {
  try {
    const { username, password } = request.body

    if (!username || !password) {
      return response.status(400).json({ message: 'Username and password are required.' })
    }

    const user = await User.findOne({ username })

    if (!user) {
      return response.status(401).json({ message: 'Invalid credentials.' })
    }

    const passwordMatched = await bcrypt.compare(password, user.password)

    if (!passwordMatched) {
      return response.status(401).json({ message: 'Invalid credentials.' })
    }

    const token = createToken(user._id)

    return response.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email || '',
        phone: user.phone || '',
        shippingAddress: user.shippingAddress || '',
        isAdmin: user.isAdmin,
      },
    })
  } catch (error) {
    return response.status(500).json({ message: 'Login failed.' })
  }
})

// Update user profile
authRouter.put('/profile/:userId', async (request, response) => {
  try {
    const { userId } = request.params
    const { email, phone, shippingAddress } = request.body

    if (!userId) {
      return response.status(400).json({ message: 'User ID is required.' })
    }

    const user = await User.findById(userId)

    if (!user) {
      return response.status(404).json({ message: 'User not found.' })
    }

    // Validate email if provided
    if (email) {
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
      if (!emailRegex.test(email)) {
        return response.status(400).json({ message: 'Invalid email format.' })
      }
      user.email = email.trim()
    }

    // Validate phone if provided (must be 10 digits)
    if (phone) {
      const phoneRegex = /^[0-9]{10}$/
      if (!phoneRegex.test(phone)) {
        return response.status(400).json({ message: 'Phone must be 10 digits.' })
      }
      user.phone = phone.trim()
    }

    // Update shipping address if provided
    if (shippingAddress) {
      user.shippingAddress = shippingAddress.trim()
    }

    await user.save()

    return response.status(200).json({
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        username: user.username,
        email: user.email || '',
        phone: user.phone || '',
        shippingAddress: user.shippingAddress || '',
        isAdmin: user.isAdmin,
      },
    })
  } catch (error) {
    return response.status(500).json({ message: 'Failed to update profile.' })
  }
})

export default authRouter

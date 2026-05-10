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
      user: { id: user._id, username: user.username },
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
      },
    })
  } catch (error) {
    return response.status(500).json({ message: 'Login failed.' })
  }
})

export default authRouter

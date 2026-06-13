import express from 'express'
import Product from '../models/Product.js'

const router = express.Router()

function parseGST(inputGst) {
  const numericValue = Number(inputGst)
  if (!Number.isFinite(numericValue)) {
    return 18
  }

  if (numericValue < 0 || numericValue > 99) {
    return 18
  }

  return Math.round(numericValue)
}

function parsePositivePrice(inputPrice) {
  if (typeof inputPrice === 'number' && Number.isFinite(inputPrice) && inputPrice > 0) {
    return Math.round(inputPrice)
  }

  if (typeof inputPrice === 'string') {
    const numericValue = Number(inputPrice.trim().replace(/[^\d.]/g, ''))
    if (Number.isFinite(numericValue) && numericValue > 0) {
      return Math.round(numericValue)
    }
  }

  return null
}

function parseDiscountPercentage(inputDiscount) {
  const numericValue = Number(inputDiscount)
  if (!Number.isFinite(numericValue)) {
    return null
  }

  if (numericValue < 0 || numericValue > 99) {
    return null
  }

  return Math.round(numericValue)
}

function normalizeImages({ image, images }) {
  const normalized = []

  if (typeof image === 'string' && image.trim()) {
    normalized.push(image.trim())
  }

  if (Array.isArray(images)) {
    for (const candidate of images) {
      if (typeof candidate === 'string' && candidate.trim()) {
        normalized.push(candidate.trim())
      }
    }
  }

  return [...new Set(normalized)]
}

// Get all products
router.get('/', async (request, response) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 })
    response.status(200).json({
      success: true,
      data: products,
      count: products.length,
    })
  } catch (error) {
    response.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message,
    })
  }
})

// Get products by gender
router.get('/gender/:gender', async (request, response) => {
  try {
    const { gender } = request.params

    if (!['male', 'female'].includes(gender)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid gender. Must be male or female.',
      })
    }

    const products = await Product.find({ gender }).sort({ createdAt: -1 })
    response.status(200).json({
      success: true,
      data: products,
      count: products.length,
    })
  } catch (error) {
    response.status(500).json({
      success: false,
      message: 'Failed to fetch products by gender',
      error: error.message,
    })
  }
})

// Create product
router.post('/', async (request, response) => {
  try {
    const {
      name,
      price,
      discountPercentage,
      gender,
      image,
      images,
      description,
      category,
      gst,
      largeSizesPrice,
      inStock,
    } = request.body

    if (!name || !price || discountPercentage === undefined || !gender || !image) {
      return response.status(400).json({
        success: false,
        message: 'Name, price, discount percentage, gender, and at least one image are required.',
      })
    }

    const normalizedGender = String(gender).toLowerCase().trim()
    if (!['male', 'female'].includes(normalizedGender)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid gender. Must be male or female.',
      })
    }

    const parsedPrice = parsePositivePrice(price)
    if (!parsedPrice) {
      return response.status(400).json({
        success: false,
        message: 'Price must be a valid positive value in rupees.',
      })
    }

    const parsedDiscount = parseDiscountPercentage(discountPercentage)
    if (parsedDiscount === null) {
      return response.status(400).json({
        success: false,
        message: 'Discount percentage must be a valid number between 0 and 99.',
      })
    }

    const discountedPrice = Math.round(parsedPrice * (1 - parsedDiscount / 100))
    const normalizedImages = normalizeImages({ image, images })
    const parsedGst = parseGST(gst)

    // Parse large sizes price if provided
    let parsedLargeSizesPrice = null
    if (largeSizesPrice) {
      parsedLargeSizesPrice = parsePositivePrice(largeSizesPrice)
    }

    if (normalizedImages.length === 0) {
      return response.status(400).json({
        success: false,
        message: 'At least one valid image is required.',
      })
    }

    const product = await Product.create({
      name: String(name).trim(),
      price: parsedPrice,
      discountPercentage: parsedDiscount,
      discountedPrice,
      gender: normalizedGender,
      image: normalizedImages[0],
      images: normalizedImages,
      description: description ? String(description).trim() : undefined,
      category: category ? String(category).trim() : 'dresses',
      gst: parsedGst,
      largeSizesPrice: parsedLargeSizesPrice,
      inStock: typeof inStock === 'boolean' ? inStock : undefined,
    })

    response.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    })
  } catch (error) {
    response.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message,
    })
  }
})

// Get single product by ID
router.get('/:id', async (request, response) => {
  try {
    const { id } = request.params

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      })
    }

    const product = await Product.findById(id)

    if (!product) {
      return response.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    response.status(200).json({
      success: true,
      data: product,
    })
  } catch (error) {
    response.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message,
    })
  }
})

// Update product by ID
router.put('/:id', async (request, response) => {
  try {
    const { id } = request.params
    const {
      name,
      price,
      discountPercentage,
      gender,
      image,
      images,
      description,
      category,
      gst,
      largeSizesPrice,
      inStock,
    } = request.body

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      })
    }

    const product = await Product.findById(id)
    if (!product) {
      return response.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    // Update fields if provided
    if (name !== undefined) product.name = String(name).trim()
    if (description !== undefined) product.description = String(description).trim()
    if (category !== undefined) product.category = String(category).trim()

    if (gender !== undefined) {
      const normalizedGender = String(gender).toLowerCase().trim()
      if (!['male', 'female'].includes(normalizedGender)) {
        return response.status(400).json({
          success: false,
          message: 'Invalid gender. Must be male or female.',
        })
      }
      product.gender = normalizedGender
    }

    if (price !== undefined) {
      const parsedPrice = parsePositivePrice(price)
      if (!parsedPrice) {
        return response.status(400).json({
          success: false,
          message: 'Price must be a valid positive value in rupees.',
        })
      }
      product.price = parsedPrice
    }

    if (discountPercentage !== undefined) {
      const parsedDiscount = parseDiscountPercentage(discountPercentage)
      if (parsedDiscount === null) {
        return response.status(400).json({
          success: false,
          message: 'Discount percentage must be a valid number between 0 and 99.',
        })
      }
      product.discountPercentage = parsedDiscount
    }

    // Recalculate discounted price if price or discount changed
    if (price !== undefined || discountPercentage !== undefined) {
      product.discountedPrice = Math.round(
        product.price * (1 - product.discountPercentage / 100),
      )
    }

    if (gst !== undefined) {
      product.gst = parseGST(gst)
    }

    if (largeSizesPrice !== undefined) {
      if (largeSizesPrice) {
        const parsedLargeSizesPrice = parsePositivePrice(largeSizesPrice)
        product.largeSizesPrice = parsedLargeSizesPrice
      } else {
        product.largeSizesPrice = null
      }
    }

    if (image !== undefined || images !== undefined) {
      const normalizedImages = normalizeImages({ image, images })
      if (normalizedImages.length === 0) {
        return response.status(400).json({
          success: false,
          message: 'At least one valid image is required.',
        })
      }
      product.image = normalizedImages[0]
      product.images = normalizedImages
    }

    if (typeof inStock === 'boolean') {
      product.inStock = inStock
    }

    await product.save()

    response.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    })
  } catch (error) {
    response.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message,
    })
  }
})

// Delete product by ID
router.delete('/:id', async (request, response) => {
  try {
    const { id } = request.params

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      })
    }

    const product = await Product.findByIdAndDelete(id)

    if (!product) {
      return response.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    response.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: product,
    })
  } catch (error) {
    response.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message,
    })
  }
})

export default router

import { motion } from 'framer-motion'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getProductById } from '../utils/api'

function formatPriceINR(price) {
  const raw = String(price ?? '').trim()
  if (!raw) return '₹0'
  if (raw.startsWith('₹')) return raw

  const numericValue = Number(raw.replace(/[^\d.]/g, ''))
  if (Number.isFinite(numericValue) && numericValue > 0) {
    return `₹${numericValue.toLocaleString('en-IN')}`
  }

  return raw.replace('$', '₹')
}

function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState('')

  const productImages = product?.images?.filter(Boolean)?.length
    ? product.images.filter(Boolean)
    : product?.image
      ? [product.image]
      : []

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await getProductById(id)
        setProduct(response.data)
        setError(null)
      } catch (err) {
        setError(err.message || 'Failed to load product')
        setProduct(null)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchProduct()
    }
  }, [id])

  useEffect(() => {
    setActiveImage(productImages[0] || '')
  }, [productImages])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 20 },
    },
  }

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { type: 'spring', stiffness: 200, damping: 20 },
    },
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="mb-4 h-12 w-12 rounded-full border-4 border-[#d7c7b9] border-t-[#1f1e1d]"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-[#534f4d]">Loading product details...</p>
        </motion.div>
      </div>
    )
  }

  if (error) {
    return (
      <motion.div
        className="rounded-lg border border-red-300 bg-red-50 p-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-red-600">❌ {error}</p>
      </motion.div>
    )
  }

  if (!product) {
    return (
      <motion.div
        className="text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <p className="text-[#534f4d]">Product not found</p>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="flex flex-col gap-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Back Button */}
      <motion.button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#d7c7b9] px-4 py-2 text-sm font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
        variants={itemVariants}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <ArrowLeft size={16} />
        Back
      </motion.button>

      {/* Product Details Container */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Section */}
        <motion.div
          className="flex items-center justify-center"
          variants={imageVariants}
        >
          <motion.img
            src={activeImage || productImages[0]}
            alt={product.name}
            className="h-auto w-full rounded-[20px] border border-[#d7c7b9] object-cover"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            whileHover={{ scale: 1.02 }}
          />
        </motion.div>

        {/* Details Section */}
        <motion.div className="flex flex-col gap-6" variants={itemVariants}>
          {/* Category Badge */}
          <motion.div
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#ead8c8] px-3 py-1 text-xs uppercase tracking-[0.1em] text-[#1f1e1d]"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            {product.category || 'dress'}
          </motion.div>

          {/* Title */}
          <motion.div variants={itemVariants}>
            <h1 className="font-['Playfair_Display'] text-[2.5rem] font-bold tracking-[-0.02em] text-[#1f1e1d]">
              {product.name}
            </h1>
          </motion.div>

          {/* Price */}
          <motion.div
            className="border-y border-[#d7c7b9] py-4"
            variants={itemVariants}
          >
            <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">
              Price
            </p>
            <p className="mt-2 text-sm text-[#8b8683] line-through">
              {formatPriceINR(product.price)}
            </p>
            <motion.p
              className="mt-1 text-4xl font-bold text-[#1f1e1d]"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
            >
              {formatPriceINR(product.discountedPrice ?? product.price)}
            </motion.p>
            <p className="mt-1 text-sm font-semibold text-[#534f4d]">{product.discountPercentage ?? 0}% OFF</p>
          </motion.div>

          {/* Description */}
          <motion.div variants={itemVariants}>
            <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">
              Description
            </p>
            <p className="mt-2 leading-relaxed text-[#1f1e1d]">
              {product.description}
            </p>
          </motion.div>

          {/* Stock Status */}
          <motion.div variants={itemVariants}>
            <motion.div
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold ${
                product.inStock
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div
                className={`h-2 w-2 rounded-full ${
                  product.inStock ? 'bg-green-600' : 'bg-red-600'
                }`}
              />
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </motion.div>
          </motion.div>

          {/* Quantity & Add to Cart */}
          <motion.div
            className="flex gap-4"
            variants={itemVariants}
          >
            <div className="flex items-center rounded-lg border border-[#d7c7b9] bg-[#f8f4ef]">
              <motion.button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 text-[#1f1e1d] font-semibold hover:bg-[#ead8c8]"
                whileTap={{ scale: 0.9 }}
              >
                −
              </motion.button>
              <span className="flex-1 px-2 text-center font-semibold text-[#1f1e1d]">
                {quantity}
              </span>
              <motion.button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-2 text-[#1f1e1d] font-semibold hover:bg-[#ead8c8]"
                whileTap={{ scale: 0.9 }}
              >
                +
              </motion.button>
            </div>

            <motion.button
              type="button"
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#1f1e1d] py-3 font-semibold text-[#f8f4ef] transition-colors hover:bg-[#34302e]"
              disabled={!product.inStock}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ShoppingCart size={20} />
              Add to Cart
            </motion.button>
          </motion.div>

          {/* Image Gallery */}
          {productImages.length > 1 && (
            <motion.div
              className="grid grid-cols-4 gap-2 border-t border-[#d7c7b9] pt-6"
              variants={itemVariants}
            >
              {productImages.map((image, index) => (
                <motion.button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(image)}
                  className={`overflow-hidden rounded-lg border transition ${
                    activeImage === image ? 'border-[#1f1e1d] ring-2 ring-[#1f1e1d]' : 'border-[#d7c7b9]'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="h-20 w-full object-cover"
                  />
                </motion.button>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  )
}

export default ProductDetailPage

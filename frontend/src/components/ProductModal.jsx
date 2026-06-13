import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Minus, Plus, ShoppingCart, X } from 'lucide-react'
import { useCart } from '../context/cart-context'
import { SIZES, getPriceForSize, getPriceIncrementPercentage } from '../utils/api'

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

function ProductModal({ product, onClose, offer = null, offerPrice = null }) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState('')
  const images = useMemo(() => {
    const gallery = Array.isArray(product.images) ? product.images.filter(Boolean) : []
    if (gallery.length > 0) {
      return gallery
    }

    return product.image ? [product.image] : []
  }, [product])
  const [activeImage, setActiveImage] = useState(images[0] || product?.image || '')
  const displayedImage = images.includes(activeImage) ? activeImage : images[0] || product?.image || ''

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }
    addItem(product, quantity, selectedSize, offer, offerPrice)
  }

  const handleBuyNow = () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }
    // Add to cart first with offer data, then navigate to checkout
    addItem(product, quantity, selectedSize, offer, offerPrice)
    navigate('/checkout')
  }

  const incrementQuantity = () => {
    setQuantity((prev) => prev + 1)
  }

  const decrementQuantity = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1))
  }

  if (!product) return null

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
      />

      {/* modal card */}
      <motion.div
        className="relative z-10 mx-4 w-[min(900px,96vw)] rounded-[20px] bg-[#f8f4ef] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.25)]"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-center">
                  <img
                    src={displayedImage}
                    alt={product.name}
                    className="h-auto w-full rounded-[12px] border border-[#d7c7b9] object-cover"
                  />
                </div>

                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {images.map((image, index) => (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => setActiveImage(image)}
                        className={`overflow-hidden rounded-lg border transition ${
                          activeImage === image ? 'border-[#1f1e1d]' : 'border-[#d7c7b9]'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`${product.name} ${index + 1}`}
                          className="h-20 w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-6">
                <div>
                  <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#ead8c8] px-3 py-1 text-xs uppercase tracking-[0.1em] text-[#1f1e1d]">
                    {product.category || 'dress'}
                  </div>

                  <h2 className="mt-4 text-2xl font-bold text-[#1f1e1d]">{product.name}</h2>
                </div>

                <div className="border-y border-[#d7c7b9] py-4">
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Price</p>
                  <p className="mt-2 text-sm text-[#8b8683] line-through">{formatPriceINR(product.price)}</p>
                  {offer && offerPrice !== null ? (
                    <>
                      <div className="mt-2 flex items-center gap-3">
                        <p className="text-3xl font-bold text-[#1f1e1d]">
                          {formatPriceINR(offerPrice)}
                        </p>
                        <div className="rounded-[8px] px-3 py-1.5 bg-orange-100 font-bold text-orange-700 text-sm">
                          {offer.type === 'percentage' ? `${offer.value}% OFF` : `₹${offer.value} OFF`}
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-[#8b8683] line-through">
                        {formatPriceINR(product.discountedPrice ?? product.price)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-1 text-3xl font-bold text-[#1f1e1d]">
                        {selectedSize ? formatPriceINR(getPriceForSize(product, selectedSize)) : formatPriceINR(product.discountedPrice ?? product.price)}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#534f4d]">{product.discountPercentage ?? 0}% OFF</p>
                    </>
                  )}
                  {product?.largeSizesPrice && (
                    <p className="mt-2 text-xs text-[#534f4d]">
                      Large sizes have +{getPriceIncrementPercentage(product)}% price
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Description</p>
                  <p className="mt-2 text-[#1f1e1d]">{product.description}</p>
                </div>

                {/* Size Selector */}
                <div className="flex flex-col gap-2">
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Size</p>
                  <div className="flex flex-wrap gap-2">
                    {SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-lg border-2 px-3 py-1 text-sm font-semibold transition ${
                          selectedSize === size
                            ? 'border-[#1f1e1d] bg-[#1f1e1d] text-[#f8f4ef]'
                            : 'border-[#d7c7b9] bg-white text-[#1f1e1d] hover:border-[#1f1e1d]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row">
                  {/* Quantity Selector */}
                  <div className="inline-flex items-center gap-2 rounded-lg border border-[#d7c7b9] bg-white px-2 py-2">
                    <button
                      type="button"
                      onClick={decrementQuantity}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#1f1e1d] hover:bg-[#f1e8df] transition"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="min-w-8 text-center font-semibold text-[#1f1e1d]">{quantity}</span>
                    <button
                      type="button"
                      onClick={incrementQuantity}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#1f1e1d] hover:bg-[#f1e8df] transition"
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-[#f8f4ef]"
                  >
                    <ShoppingCart size={16} /> Add to Cart
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="flex items-center justify-center rounded-lg border border-[#1f1e1d] bg-[#ead8c8] px-4 py-2 font-semibold text-[#1f1e1d]"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 inline-flex items-center justify-center rounded-full bg-white p-2 text-[#1f1e1d]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default ProductModal

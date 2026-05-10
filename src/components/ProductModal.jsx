import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ShoppingCart, X } from 'lucide-react'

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

function ProductModal({ product, onClose }) {
  const images = useMemo(() => {
    const gallery = Array.isArray(product.images) ? product.images.filter(Boolean) : []
    if (gallery.length > 0) {
      return gallery
    }

    return product.image ? [product.image] : []
  }, [product])
  const [activeImage, setActiveImage] = useState(images[0] || product?.image || '')

  useEffect(() => {
    setActiveImage(images[0] || product?.image || '')
  }, [images, product?.image])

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
                    src={activeImage}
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
                  <p className="mt-1 text-3xl font-bold text-[#1f1e1d]">{formatPriceINR(product.discountedPrice ?? product.price)}</p>
                  <p className="mt-1 text-sm font-semibold text-[#534f4d]">{product.discountPercentage ?? 0}% OFF</p>
                </div>

                <div>
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Description</p>
                  <p className="mt-2 text-[#1f1e1d]">{product.description}</p>
                </div>

                <div className="flex gap-4">
                  <button className="rounded-lg border border-[#d7c7b9] px-4 py-2 font-semibold" onClick={onClose}>
                    <ArrowLeft size={16} /> Back
                  </button>

                  <button className="ml-auto flex items-center gap-2 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-[#f8f4ef]">
                    <ShoppingCart size={16} /> Add to Cart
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

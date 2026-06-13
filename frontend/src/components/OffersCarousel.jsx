import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

function OffersCarousel({ offers, products = [], gender, onProductClick }) {
  const [currentOfferIndex, setCurrentOfferIndex] = useState(0)

  // Helper function to calculate price with offer applied
  const calculateOfferPrice = (product, offer) => {
    const price = product.discountedPrice || product.price
    if (offer.type === 'percentage') {
      return Math.max(0, price - price * (offer.value / 100))
    } else {
      return Math.max(0, price - offer.value)
    }
  }

  // Create display items: products with their offers
  const displayItems = useMemo(() => {
    const items = []

    offers
      .filter((offer) => !offer.isDeleted)
      .forEach((offer) => {
        const applicableProducts = products.filter((product) => {
          const applicableIds = offer.applicableProductIds || []
          const isProductApplicable = applicableIds.length === 0 || applicableIds.includes(product._id)

          let isGenderMatching = true
          if (gender && gender !== 'all') {
            isGenderMatching = !offer.gender || offer.gender === gender || offer.gender === 'both'
          }

          return isProductApplicable && isGenderMatching
        })

        applicableProducts.forEach((product) => {
          items.push({
            id: `${offer.id}-${product._id}`,
            product,
            offer,
            offerPrice: calculateOfferPrice(product, offer),
          })
        })
      })

    return items
  }, [offers, products, gender])

  // Auto-advance to next offer every 5 seconds
  useEffect(() => {
    if (displayItems.length === 0) return
    
    const timer = setTimeout(() => {
      setCurrentOfferIndex((prev) => (prev + 1) % displayItems.length)
    }, 5000)

    return () => clearTimeout(timer)
  }, [currentOfferIndex, displayItems.length])

  // Prepare visible items (left, center, right) as a memoized value.
  // Keep this hook above any early returns so React hooks order remains stable.
  const visibleItems = useMemo(() => {
    if (!displayItems || displayItems.length === 0) return []

    return [
      {
        item: displayItems[(currentOfferIndex - 1 + displayItems.length) % displayItems.length],
        position: 'left',
      },
      {
        item: displayItems[currentOfferIndex],
        position: 'center',
      },
      {
        item: displayItems[(currentOfferIndex + 1) % displayItems.length],
        position: 'right',
      },
    ]
  }, [currentOfferIndex, displayItems])

  if (!displayItems || displayItems.length === 0) {
    return null
  }

  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString('en-IN')}`
  }

  const handleItemClick = (item) => {
    if (onProductClick) {
      onProductClick(item.product, item.offer, item.offerPrice)
    }
  }

  const handlePrev = () => {
    setCurrentOfferIndex((prev) => (prev === 0 ? displayItems.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setCurrentOfferIndex((prev) => (prev === displayItems.length - 1 ? 0 : prev + 1))
  }

  const currentItem = displayItems[currentOfferIndex]

  return (
    <motion.div
      className="w-full py-8 px-0"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Offer Name Header */}
      <div className="mb-8 text-center">
        <motion.div
          key={`title-${currentOfferIndex}`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h2 className="text-3xl font-bold text-[#1f1e1d]">
            {currentItem.offer.title || 'Exclusive Deal'}
          </h2>
        </motion.div>
      </div>

      {/* Carousel Container with Side Items */}
      <div className="flex items-center justify-center gap-4">
        {/* Left Arrow */}
        <motion.button
          onClick={handlePrev}
          className="p-2 rounded-full hover:bg-[#f1e8df] transition-colors flex-shrink-0 z-10"
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
        >
          <ChevronLeft size={28} className="text-[#1f1e1d]" />
        </motion.button>

        <AnimatePresence initial={false} mode="popLayout">
          {visibleItems.map(({ item, position }) => {
            const isCenter = position === 'center'

            return (
              <motion.div
                key={item.id}
                layout
                onClick={() => isCenter && handleItemClick(item)}
                className={`flex-shrink-0 overflow-hidden rounded-[18px] border border-[#d7c7b9] bg-[#f8f4ef] ${
                  isCenter ? 'z-20 w-full max-w-md cursor-pointer' : 'w-56 opacity-50'
                }`}
                initial={{ opacity: 0, scale: isCenter ? 0.92 : 0.82, y: 12 }}
                animate={{
                  opacity: isCenter ? 1 : 0.5,
                  scale: isCenter ? 1 : 0.75,
                  y: 0,
                }}
                exit={{ opacity: 0, scale: 0.72, y: -8 }}
                transition={{
                  layout: { type: 'spring', stiffness: 260, damping: 28 },
                  opacity: { duration: 0.35 },
                  scale: { duration: 0.35 },
                }}
                whileHover={isCenter ? { scale: 1.02, boxShadow: '0 20px 40px rgba(31, 30, 29, 0.12)' } : undefined}
              >
                <div className={isCenter ? 'relative h-80 overflow-hidden bg-[#f8f4ef]' : 'relative h-48 overflow-hidden bg-[#f8f4ef]'}>
                  <img
                    src={item.product.image || item.product.images?.[0]}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />

                  {isCenter && (
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 via-black/20 to-transparent p-6">
                      <div className="mb-4 w-fit rounded-[10px] bg-[#e08959] px-4 py-2 text-lg font-bold text-white shadow-lg">
                        {item.offer.type === 'percentage' ? `${item.offer.value}% OFF` : `₹${item.offer.value} OFF`}
                      </div>

                      <p className="mb-3 line-clamp-2 text-2xl font-semibold text-white">
                        {item.product.name}
                      </p>

                      <div className="flex items-baseline gap-3">
                        <p className="text-lg text-white/70 line-through">
                          {formatPrice(item.product.discountedPrice || item.product.price)}
                        </p>
                        <p className="text-3xl font-bold text-white">
                          {formatPrice(item.offerPrice)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {isCenter && (
                  <motion.div
                    className="bg-[#e08959] py-4 text-center text-lg font-semibold text-white"
                    whileHover={{ backgroundColor: '#d47549' }}
                  >
                    View Offer
                  </motion.div>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>

        {/* Right Arrow */}
        <motion.button
          onClick={handleNext}
          className="p-2 rounded-full hover:bg-[#f1e8df] transition-colors flex-shrink-0 z-10"
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
        >
          <ChevronRight size={28} className="text-[#1f1e1d]" />
        </motion.button>
      </div>

      {/* Progress Indicators */}
      <div className="flex gap-2 justify-center mt-8">
        {displayItems.map((_, idx) => (
          <motion.button
            key={idx}
            onClick={() => setCurrentOfferIndex(idx)}
            className={`h-2 rounded-full transition-all ${
              idx === currentOfferIndex ? 'bg-[#e08959] w-8' : 'bg-[#d7c7b9] w-2'
            }`}
            whileHover={{ scale: 1.3 }}
          />
        ))}
      </div>
    </motion.div>
  )
}

export default OffersCarousel

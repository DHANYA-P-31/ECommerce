import { motion } from 'framer-motion'
import { useEffect, useState, useMemo } from 'react'

function OffersScroll({ offers, products = [], gender, onProductClick }) {
  const [displayItems, setDisplayItems] = useState([])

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
  useMemo(() => {
    const items = []

    offers
      .filter((offer) => !offer.isDeleted) // Filter out deleted offers
      .forEach((offer) => {
        // Get products applicable to this offer
        const applicableProducts = products.filter((product) => {
          const applicableIds = offer.applicableProductIds || []
          const isProductApplicable = applicableIds.length === 0 || applicableIds.includes(product._id)
          
          // Check gender filter
          let isGenderMatching = true
          if (gender && gender !== 'all') {
            isGenderMatching = !offer.gender || offer.gender === gender || offer.gender === 'both'
          }

          return isProductApplicable && isGenderMatching
        })

        // Add each applicable product to display items with offer info
        applicableProducts.forEach((product) => {
          items.push({
            id: `${offer.id}-${product._id}`,
            product,
            offer,
            offerPrice: calculateOfferPrice(product, offer),
          })
        })
      })

    // Duplicate for seamless scrolling
    if (items.length > 0) {
      setDisplayItems([...items, ...items])
    } else {
      setDisplayItems([])
    }
  }, [offers, products, gender])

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

  return (
    <motion.div
      className="w-full overflow-hidden rounded-[18px] border border-[#d7c7b9] bg-gradient-to-r from-[#f8f4ef] via-white to-[#f8f4ef] py-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="flex gap-4 px-4"
        animate={{ x: [0, -1000] }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {displayItems.map((item) => (
          <motion.div
            key={item.id}
            onClick={() => handleItemClick(item)}
            className="flex min-w-max items-center gap-3 rounded-[12px] bg-white px-4 py-3 shadow-sm border border-[#e8dfd7] cursor-pointer"
            whileHover={{ scale: 1.05, boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            {/* Product Image */}
            <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={item.product.image || item.product.images?.[0]}
                alt={item.product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Info */}
            <div className="flex flex-col gap-2 min-w-[180px]">
              {/* Product Name */}
              <p className="font-semibold text-[#1f1e1d] text-sm line-clamp-1">
                {item.product.name}
              </p>

              {/* Original Price */}
              <p className="text-xs text-[#8b8683] line-through">
                {formatPrice(item.product.discountedPrice || item.product.price)}
              </p>

              {/* Offer Price with Badge */}
              <div className="flex items-center gap-2">
                <p className="font-bold text-[#1f1e1d] text-sm">
                  {formatPrice(item.offerPrice)}
                </p>
                <div className="rounded-[6px] px-2 py-1 bg-orange-100 font-bold text-orange-700 text-xs">
                  {item.offer.type === 'percentage' ? `${item.offer.value}% OFF` : `₹${item.offer.value} OFF`}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}

export default OffersScroll

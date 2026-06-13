import { motion } from 'framer-motion'

function OfferBadges({ productId, offers, gender }) {
  // Filter offers applicable to this product
  const applicableOffers = offers
    .filter((offer) => !offer.isDeleted) // Filter out deleted offers
    .filter((offer) => {
      // Check if offer applies to this product
      const applicableIds = offer.applicableProductIds || []
      if (applicableIds.length > 0 && !applicableIds.includes(productId)) {
        return false
      }

      // Check if offer applies to the gender
      if (gender) {
        return !offer.gender || offer.gender === gender || offer.gender === 'both'
      }
      return true
    })
    .slice(0, 2) // Show max 2 offers on product card

  if (applicableOffers.length === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2">
      {applicableOffers.map((offer) => (
        <motion.div
          key={offer.id}
          className="relative"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
        >
          <div
            className="rounded-full px-3 py-1.5 text-white text-xs font-bold text-center shadow-md"
            style={{ backgroundColor: '#e08959' }}
            title={offer.title}
          >
            {offer.type === 'percentage' ? `${offer.value}% OFF` : `₹${offer.value}`}
          </div>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
            {offer.title}
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export default OfferBadges

import { motion } from 'framer-motion'
import OfferBadges from './OfferBadges'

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

function ProductCard({ product, onSelect, offers = [], selectedGender = 'all' }) {
  const productImage = product.images?.[0] || product.image

  const handleClick = () => {
    if (typeof onSelect === 'function') {
      onSelect(product)
    }
  }

  return (
    <motion.article
      className="group overflow-hidden rounded-[18px] border border-[#d7c7b9] bg-[#f8f4ef] cursor-pointer"
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={handleClick}
    >
      <motion.div
        className="relative h-[260px] overflow-hidden sm:h-[300px] lg:h-[260px]"
        whileHover={{ scale: 1.08 }}
        transition={{ duration: 0.4 }}
      >
        <img
          src={productImage}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        {/* Offer Badges */}
        {offers.length > 0 && (
          <div className="absolute top-2 right-2 z-10">
            <OfferBadges productId={product._id} offers={offers} gender={product.gender} />
          </div>
        )}

        {!product.inStock && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <span className="text-lg font-bold text-white">Out of Stock</span>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        className="p-3.5 text-left"
        initial={{ opacity: 0.9 }}
        whileHover={{ opacity: 1 }}
      >
        <p className="m-0 text-xs uppercase tracking-[0.1em] text-[#534f4d]">{product.category || 'dress'}</p>

        <h3 className="mb-1 mt-1 line-clamp-2 text-[1.1rem] text-[#1f1e1d]">{product.name}</h3>
        <p className="mb-2 text-sm text-[#534f4d] line-clamp-2">
          {product.description || 'Premium quality clothing for every occasion.'}
        </p>

        <div className="mb-2 flex items-center justify-between">
          <div className="flex flex-col">
            <p className="m-0 text-sm text-[#8b8683] line-through">{formatPriceINR(product.price)}</p>
            <p className="m-0 font-bold text-[#1f1e1d]">{formatPriceINR(product.discountedPrice ?? product.price)}</p>
          </div>
          <span className="rounded-full bg-[#ead8c8] px-2 py-1 text-xs font-semibold text-[#1f1e1d]">
            {product.discountPercentage ?? 0}% OFF
          </span>
        </div>

        <motion.button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            handleClick()
          }}
          className="w-full rounded-lg bg-[#1f1e1d] py-2 text-sm font-semibold text-[#f8f4ef] transition-colors hover:bg-[#34302e]"
          whileTap={{ scale: 0.95 }}
          whileHover={{ backgroundColor: '#34302e' }}
        >
          View Details
        </motion.button>
      </motion.div>
    </motion.article>
  )
}

export default ProductCard

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ChevronRight, Sparkles } from 'lucide-react'
import { getActiveSale } from '../data/seasonalSales'

function SeasonalSalesBanner({ onSaleSelect }) {
  const [activeSale, setActiveSale] = useState(null)
  const [isClicked, setIsClicked] = useState(false)
  const [imageSrc, setImageSrc] = useState(null)

  useEffect(() => {
    const sale = getActiveSale()
    setActiveSale(sale)
  }, [])

  // preload image and fallback to remote if local file missing
  useEffect(() => {
    if (!activeSale) return
    const fallback = "https://images.unsplash.com/photo-1515221267535-fbd45864b1f8?w=600&h=400&fit=crop"
    // append version to bust cache when admin updates local image
    const version = localStorage.getItem('summer_sale_image_version') || '0'
    // If admin uploaded imageData for this sale, prefer that (data URL stored in mapping)
    const srcBase = activeSale.imageData || activeSale.image || fallback
    const src = (activeSale.imageData ? srcBase : srcBase + (srcBase.includes('?') ? '&' : '?') + `v=${version}`)
    let mounted = true
    const img = new Image()
    img.onload = () => {
      if (mounted) setImageSrc(src)
    }
    img.onerror = () => {
      if (mounted) setImageSrc(fallback)
    }
    img.src = src
    return () => {
      mounted = false
    }
  }, [activeSale])

  useEffect(() => {
    const onUpdate = () => setActiveSale(getActiveSale())
    window.addEventListener('seasonal-sales-updated', onUpdate)
    return () => window.removeEventListener('seasonal-sales-updated', onUpdate)
  }, [])

  if (!activeSale) {
    return null
  }

  const handleBannerClick = () => {
    setIsClicked(true)
    if (onSaleSelect) {
      onSaleSelect(activeSale)
    }
  }


  const handleReset = () => {
    setIsClicked(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="w-full"
    >
      {/* Merged Banner */}
      <div
        className="relative w-full rounded-[26px] overflow-hidden shadow-xl cursor-pointer group border border-[#d7c7b9]"
        onClick={handleBannerClick}
      >
        <div className="flex flex-col md:flex-row min-h-[280px]">
          {/* Left Side - Image */}
          <motion.div
            className="w-full md:w-1/3 relative overflow-hidden"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url('${imageSrc || ''}')`,
              }}
            >
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
            </div>
          </motion.div>

          {/* Right Side - Content */}
          <div className="w-full md:w-2/3 bg-gradient-to-r from-[#f8f4ef] to-white p-8 md:p-10 flex flex-col justify-center relative">
            {/* Edit Button removed from banner - management moved to Admin Panel */}

            {/* Top Badge */}
            <motion.div
              className="flex items-center gap-2 mb-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles className="w-5 h-5 text-orange-500" />
              <span className="bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold">
                {activeSale.discount}
              </span>
              <Sparkles className="w-5 h-5 text-orange-500" />
            </motion.div>

            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <p className="text-[0.9rem] uppercase tracking-[0.14em] text-[#534f4d] mb-2">
                Seasonal Offer
              </p>
              <h2 className="font-['Playfair_Display'] text-3xl md:text-4xl font-bold text-[#1f1e1d] mb-3">
                {activeSale.name}
              </h2>
              <p className="text-gray-600 mb-6 max-w-xl">
                {activeSale.description}
              </p>
            </motion.div>

            {/* CTA */}
            <motion.div
              className="flex items-center gap-2 text-orange-600 font-bold text-lg w-fit"
              whileHover={{ x: 5 }}
            >
              <span>Explore Deals</span>
              <ChevronRight className="w-5 h-5" />
            </motion.div>
          </div>

          {/* Selected Border Animation */}
          {isClicked && (
            <motion.div
              layoutId="bannerBorder"
              className="absolute inset-0 border-2 border-orange-400 rounded-[26px] pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </div>
      </div>

      {/* Info Banner Below */}
      {isClicked && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-[16px] border border-orange-300 bg-gradient-to-r from-orange-50 to-yellow-50 px-6 py-4 flex items-center justify-between"
        >
          <div>
            <p className="text-gray-700 font-semibold">
              🎉 Showing all products - Check which ones have{' '}
              <span className="text-orange-600">{activeSale.name}</span> offers!
            </p>
          </div>
          <motion.button
            onClick={handleReset}
            className="text-orange-600 hover:text-orange-700 underline font-semibold whitespace-nowrap ml-4"
            whileHover={{ scale: 1.05 }}
          >
            Clear
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  )
}

export default SeasonalSalesBanner

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import ProductCard from './ProductCard'
import ProductModal from './ProductModal'

function ProductGrid({ products, isLoading = false, offers = [], selectedGender = 'all' }) {
  const [selectedProduct, setSelectedProduct] = useState(null)

  const handleSelect = (product) => {
    setSelectedProduct(product)
  }

  const handleClose = () => setSelectedProduct(null)
  if (isLoading) {
    return (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, index) => (
          <motion.div
            key={index}
            className="animate-pulse rounded-[18px] border border-[#d7c7b9] bg-[#f8f4ef]"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <div className="h-[260px] bg-[#e8d4c8] sm:h-[300px] lg:h-[260px]" />
            <div className="space-y-3 p-3.5">
              <div className="h-4 w-12 rounded bg-[#e8d4c8]" />
              <div className="h-5 rounded bg-[#e8d4c8]" />
              <div className="h-4 w-16 rounded bg-[#e8d4c8]" />
            </div>
          </motion.div>
        ))}
      </section>
    )
  }

  if (!products || products.length === 0) {
    return (
      <motion.p
        className="mt-6 text-center text-[#534f4d]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        No products found for this category.
      </motion.p>
    )
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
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

  return (
    <>
      <motion.section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {products.map((product) => (
          <motion.div key={product._id} variants={itemVariants}>
            <ProductCard
              product={product}
              onSelect={handleSelect}
              offers={offers}
              selectedGender={selectedGender}
            />
          </motion.div>
        ))}
      </motion.section>

      <AnimatePresence>
        {selectedProduct && (
          <ProductModal product={selectedProduct} onClose={handleClose} />
        )}
      </AnimatePresence>
    </>
  )
}

export default ProductGrid

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import ProductGrid from '../components/ProductGrid'
import OffersCarousel from '../components/OffersCarousel'
import ProductModal from '../components/ProductModal'
import SeasonalSalesBanner from '../components/SeasonalSalesBanner'
import { getAllProducts, getProductsByGender, getOffersFromLocalStorage } from '../utils/api'

function HomePage() {
  const [selectedGender, setSelectedGender] = useState(
    () => localStorage.getItem('selected_gender') || 'all',
  )
  const [products, setProducts] = useState([])
  const [offers, setOffers] = useState(() => getOffersFromLocalStorage())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOfferProduct, setSelectedOfferProduct] = useState(null)
  const [selectedOfferData, setSelectedOfferData] = useState(null)
  const [selectedSale, setSelectedSale] = useState(null)

  useEffect(() => {
    const onGenderChange = (event) => {
      setSelectedGender(event.detail)
    }

    window.addEventListener('gender-change', onGenderChange)
    return () => window.removeEventListener('gender-change', onGenderChange)
  }, [])

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError(null)

        let response
        if (selectedGender === 'all') {
          response = await getAllProducts()
        } else {
          response = await getProductsByGender(selectedGender)
        }

        setProducts(response.data || [])
      } catch (err) {
        setError(err.message || 'Failed to load products')
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [selectedGender])

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) {
      return products
    }

    const query = searchQuery.toLowerCase()
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query),
    )
  }, [products, searchQuery])

  const handleOfferProductClick = (product, offer, offerPrice) => {
    setSelectedOfferProduct(product)
    setSelectedOfferData({ offer, offerPrice })
  }

  const handleCloseOfferModal = () => {
    setSelectedOfferProduct(null)
    setSelectedOfferData(null)
  }

  const handleSaleSelect = (sale) => {
    setSelectedSale(sale)
    // Scroll to products section
    setTimeout(() => {
      const productsSection = document.getElementById('products-section')
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 100)
  }

  // If a seasonal sale is selected, show only products assigned to that sale
  const saleFilteredProducts = selectedSale && selectedSale.applicableProductIds && selectedSale.applicableProductIds.length > 0
    ? filteredProducts.filter((p) => selectedSale.applicableProductIds.includes(p._id))
    : filteredProducts

  // Split products: first 6 products (2 rows of 3 columns) then offers, then rest
  const firstRowProducts = saleFilteredProducts.slice(0, 6)
  const remainingProducts = saleFilteredProducts.slice(6)

  return (
    <div className="flex flex-col gap-7">
      {/* Seasonal Sales Banner (below search bar) */}

      {/* Filter Info & Error Messages */}
      {(error || selectedGender !== 'all') && (
        <motion.div
          className="rounded-[18px] border border-[#d7c7b9] bg-white px-6 py-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {error && (
            <motion.p
              className="text-sm text-red-600 mb-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              ⚠️ {error}
            </motion.p>
          )}
          {selectedGender !== 'all' && (
            <p className="text-sm text-[#534f4d]">
              Current filter: <strong>{selectedGender}</strong>
              {' '}(Choose a gender from the header dropdown to change)
            </p>
          )}
        </motion.div>
      )}

      {/* Search Bar */}
      <motion.div
        className="rounded-[18px] border border-[#d7c7b9] bg-white px-4 py-3 flex items-center gap-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Search size={20} className="text-[#534f4d]" />
        <input
          type="text"
          placeholder="Search products by name, category, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 outline-none text-[#1f1e1d] placeholder-[#a8a8a8]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-sm font-semibold text-[#1f1e1d] px-2 py-1 rounded hover:bg-[#f1e8df]"
          >
            Clear
          </button>
        )}
      </motion.div>

      <SeasonalSalesBanner onSaleSelect={handleSaleSelect} />

      {/* Results Info */}
      {searchQuery && (
        <motion.p
          className="text-sm text-[#534f4d] text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Found {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} matching "{searchQuery}"
        </motion.p>
      )}

      {/* First Two Rows of Products */}
      <div id="products-section">
        <ProductGrid products={firstRowProducts} isLoading={loading} offers={offers} selectedGender={selectedGender} />
      </div>

      {/* Offers Carousel Between Products */}
      {offers.length > 0 && (
        <OffersCarousel
          offers={offers}
          products={products}
          gender={selectedGender}
          onProductClick={handleOfferProductClick}
        />
      )}

      {/* Remaining Products */}
      {remainingProducts.length > 0 && (
        <ProductGrid products={remainingProducts} isLoading={false} offers={offers} selectedGender={selectedGender} />
      )}

      <AnimatePresence>
        {selectedOfferProduct && selectedOfferData && (
          <ProductModal
            product={selectedOfferProduct}
            onClose={handleCloseOfferModal}
            offer={selectedOfferData.offer}
            offerPrice={selectedOfferData.offerPrice}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default HomePage

import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import ProductGrid from '../components/ProductGrid'
import { getAllProducts, getProductsByGender } from '../utils/api'

function HomePage() {
  const [selectedGender, setSelectedGender] = useState(
    () => localStorage.getItem('selected_gender') || 'all',
  )
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
    return products
  }, [products])

  return (
    <div className="flex flex-col gap-7">
      <motion.section
        className="rounded-[26px] border border-[#d7c7b9] bg-[linear-gradient(135deg,_#f8f4ef,_#ffffff)] bg-[radial-gradient(circle_at_85%_20%,rgba(224,137,91,0.24),transparent_34%),radial-gradient(circle_at_15%_12%,rgba(162,189,129,0.33),transparent_30%),linear-gradient(135deg,#f8f4ef,#ffffff)] p-6 text-left sm:p-[34px]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="mb-2 text-[0.9rem] uppercase tracking-[0.14em] text-[#534f4d]">Spring Edit</p>
        <h1 className="mb-2 font-['Playfair_Display'] text-[clamp(2rem,4vw,2.9rem)] font-bold tracking-[-0.02em] text-[#1f1e1d]">
          Discover Your Next Signature Outfit
        </h1>
        <p className="m-0 max-w-[62ch] text-[#534f4d]">
          Choose a gender from the header dropdown to see only matching items.
          {' '}Current filter: <strong>{selectedGender}</strong>
        </p>

        {error && (
          <motion.p
            className="mt-4 text-sm text-red-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            ⚠️ {error}
          </motion.p>
        )}
      </motion.section>

      <ProductGrid products={filteredProducts} isLoading={loading} />
    </div>
  )
}

export default HomePage

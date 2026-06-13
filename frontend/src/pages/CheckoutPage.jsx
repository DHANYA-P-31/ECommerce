import { motion } from 'framer-motion'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getProductById, getPriceForSize } from '../utils/api'
import { useCart } from '../context/cart-context'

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

function CheckoutPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const { items, subtotal, gstAmount, total, addItem } = useCart()
  const [searchParams] = useSearchParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(!!productId)
  const [error, setError] = useState(null)
  const quantity = Math.max(1, parseInt(searchParams.get('quantity') || '1', 10))
  const size = searchParams.get('size') || ''
  const isCartCheckout = !productId

  useEffect(() => {
    if (!productId) {
      // Cart checkout - no need to fetch
      setLoading(false)
      return
    }

    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await getProductById(productId)
        setProduct(response.data)
        setError(null)
      } catch (err) {
        setError(err.message || 'Failed to load product')
        setProduct(null)
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchProduct()
    }
  }, [productId])

  // Cart checkout validation
  if (isCartCheckout && items.length === 0) {
    return (
      <motion.div
        className="rounded-lg border border-red-300 bg-red-50 p-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-red-600">❌ Your cart is empty. Please add items before checkout.</p>
      </motion.div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="mb-4 h-12 w-12 rounded-full border-4 border-[#d7c7b9] border-t-[#1f1e1d]"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-[#534f4d]">Loading checkout...</p>
        </motion.div>
      </div>
    )
  }

  if (!isCartCheckout && (error || !product)) {
    return (
      <motion.div
        className="rounded-lg border border-red-300 bg-red-50 p-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-red-600">❌ {error || 'Product not found'}</p>
      </motion.div>
    )
  }

  // Single product checkout calculations
  const singleProductPrice = product ? getPriceForSize(product, size) : 0
  const singleProductSubtotal = singleProductPrice * quantity
  const singleProductGstRate = (product?.gst ?? 18) / 100
  const singleProductGstAmount = singleProductSubtotal * singleProductGstRate
  const singleProductTotal = singleProductSubtotal + singleProductGstAmount

  // Use cart totals for cart checkout, single product totals for product checkout
  const checkoutTotal = isCartCheckout ? total : singleProductTotal
  const checkoutSubtotal = isCartCheckout ? subtotal : singleProductSubtotal
  const checkoutGstAmount = isCartCheckout ? gstAmount : singleProductGstAmount
  const checkoutItemCount = isCartCheckout ? items.length : 1

  const handleProceedToPayment = () => {
    // For single product checkout, add product to cart first
    if (!isCartCheckout && product) {
      addItem(product, quantity, size)
    }
    // Navigate to payment
    navigate('/payment')
  }

  return (
    <motion.div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Checkout Items */}
      <section className="rounded-[26px] border border-[#d7c7b9] bg-[#f8f4ef] p-5 sm:p-6">
        <motion.button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-lg border border-[#d7c7b9] px-4 py-2 text-sm font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <ArrowLeft size={16} />
          Back
        </motion.button>

        {isCartCheckout ? (
          // Cart checkout - show all items
          <div className="space-y-4">
            <div>
              <p className="text-sm uppercase tracking-[0.14em] text-[#534f4d]">Order Items</p>
              <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1f1e1d]">{checkoutItemCount} items</h1>
            </div>
            {items.map(({ key, product: cartProduct, quantity: cartQty, size, offerPrice }) => {
              const itemPrice = offerPrice || getPriceForSize(cartProduct, size)
              return (
                <motion.div
                  key={key}
                  className="flex gap-4 rounded-lg border border-[#d7c7b9] bg-white p-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <img
                    src={cartProduct?.image || cartProduct?.images?.[0]}
                    alt={cartProduct?.name}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-[#1f1e1d]">{cartProduct?.name}</p>
                    {size && <p className="text-xs text-[#b3a99a]">Size: {size}</p>}
                    <p className="text-sm text-[#534f4d]">Qty: {cartQty}</p>
                    <p className="mt-1 font-semibold text-[#1f1e1d]">
                      {formatPriceINR(itemPrice)} x {cartQty} = {formatPriceINR(itemPrice * cartQty)}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        ) : (
          // Single product checkout
          <div className="grid gap-6 sm:grid-cols-[200px_1fr]">
            <motion.img
              src={product?.image || product?.images?.[0]}
              alt={product?.name}
              className="h-auto w-full rounded-xl border border-[#d7c7b9] object-cover"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            />

            <motion.div className="flex flex-col justify-between gap-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#534f4d]">{product?.category || 'dress'}</p>
                <h1 className="mt-2 font-['Playfair_Display'] text-3xl font-bold text-[#1f1e1d]">{product?.name}</h1>
                <p className="mt-3 text-sm text-[#534f4d] leading-relaxed">{product?.description}</p>
              </div>

              <div className="border-t border-[#d7c7b9] pt-4">
                <p className="text-sm uppercase tracking-[0.12em] text-[#534f4d]">Price</p>
                <div className="mt-2 flex items-end gap-3">
                  <p className="text-sm text-[#8b8683] line-through">{formatPriceINR(product?.price)}</p>
                  <p className="text-2xl font-bold text-[#1f1e1d]">{formatPriceINR(singleProductPrice)}</p>
                  <span className="rounded-full bg-[#ead8c8] px-2 py-1 text-xs font-semibold text-[#1f1e1d]">{product?.discountPercentage ?? 0}% OFF</span>
                </div>
              </div>

              <div className="rounded-xl bg-white p-4">
                <p className="mb-2 text-sm font-semibold text-[#1f1e1d]">Quantity: {quantity}</p>
                <p className="text-xs text-[#534f4d]">You selected {quantity} {quantity === 1 ? 'item' : 'items'} for checkout</p>
              </div>
            </motion.div>
          </div>
        )}
      </section>

      {/* Bill Summary & Payment */}
      <aside className="h-fit rounded-[26px] border border-[#d7c7b9] bg-[#1f1e1d] p-5 text-[#f8f4ef] sm:p-6">
        <p className="text-sm uppercase tracking-[0.14em] text-[#d7c7b9]">Order Summary</p>
        <h2 className="mt-2 font-['Playfair_Display'] text-3xl font-bold">Checkout</h2>

        <div className="mt-6 space-y-4 border-t border-white/10 pt-6 text-sm">
          <div className="flex items-center justify-between">
            <span>Subtotal</span>
            <span>{formatPriceINR(checkoutSubtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>GST</span>
            <span>{formatPriceINR(checkoutGstAmount)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-base font-semibold">
            <span>Total Amount</span>
            <span>{formatPriceINR(checkoutTotal)}</span>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-white/5 p-4 text-sm text-[#d7c7b9]">
          <p className="mb-2 font-semibold">Order Details:</p>
          <ul className="space-y-1 text-xs">
            <li>• Items: {isCartCheckout ? items.length : 1}</li>
            <li>• Quantity: {isCartCheckout ? items.reduce((sum, item) => sum + item.quantity, 0) : quantity}</li>
            <li>• Amount: {formatPriceINR(checkoutTotal)}</li>
          </ul>
        </div>

        <button
          type="button"
          onClick={handleProceedToPayment}
          className="mt-6 w-full rounded-xl bg-[#ead8c8] px-4 py-3 font-semibold text-[#1f1e1d] transition hover:bg-[#e3c9af]"
        >
          <ShoppingCart className="mb-1 inline mr-2" size={18} />
          Proceed to Payment
        </button>
      </aside>
    </motion.div>
  )
}

export default CheckoutPage

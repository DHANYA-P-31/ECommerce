import { motion } from 'framer-motion'
import { CheckCircle, Package } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/cart-context'

function formatPriceINR(price) {
  return `₹${Number(price || 0).toLocaleString('en-IN')}`
}

function PaymentConfirmationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { clearCart } = useCart()

  useEffect(() => {
    // Clear cart on successful payment
    clearCart()
  }, [clearCart])

  const orderId = location.state?.orderId || ''
  const orderTotal = location.state?.orderTotal || 0
  const paymentMethod = location.state?.paymentMethod || 'card'
  const shippingAddress = location.state?.shippingAddress || ''

  const getPaymentMethodLabel = (method) => {
    const methods = {
      card: 'Credit/Debit Card',
      wallet: 'Digital Wallet',
      netbanking: 'Net Banking',
    }
    return methods[method] || method
  }

  return (
    <div className="min-h-screen bg-[#f8f4ef] flex items-center justify-center px-4 py-8">
      <motion.div
        className="w-full max-w-lg rounded-2xl border border-[#d7c7b9] bg-white p-8"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Success Icon */}
        <motion.div
          className="mb-6 flex justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <div className="rounded-full bg-green-100 p-4">
            <CheckCircle size={48} className="text-green-600" />
          </div>
        </motion.div>

        {/* Success Message */}
        <motion.h1
          className="mb-2 text-center font-['Playfair_Display'] text-3xl font-bold text-[#1f1e1d]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Payment Successful!
        </motion.h1>

        <motion.p
          className="mb-6 text-center text-sm text-[#b3a99a]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Your order has been placed successfully. You will receive an email confirmation shortly.
        </motion.p>

        {/* Order Details */}
        <motion.div
          className="mb-6 space-y-3 rounded-lg bg-[#f8f4ef] p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex justify-between border-b border-[#d7c7b9] pb-3">
            <span className="text-sm text-[#534f4d]">Order ID</span>
            <span className="font-semibold text-[#1f1e1d]">{orderId}</span>
          </div>
          <div className="flex justify-between border-b border-[#d7c7b9] pb-3">
            <span className="text-sm text-[#534f4d]">Total Amount</span>
            <span className="text-lg font-bold text-[#1f1e1d]">{formatPriceINR(orderTotal)}</span>
          </div>
          <div className="flex justify-between border-b border-[#d7c7b9] pb-3">
            <span className="text-sm text-[#534f4d]">Payment Method</span>
            <span className="font-semibold text-[#1f1e1d]">{getPaymentMethodLabel(paymentMethod)}</span>
          </div>
          {shippingAddress && (
            <div className="pt-3">
              <span className="text-sm text-[#534f4d]">Shipping Address</span>
              <p className="mt-2 text-sm font-semibold text-[#1f1e1d]">{shippingAddress}</p>
            </div>
          )}
        </motion.div>

        {/* Confirmation Message */}
        <motion.div
          className="mb-6 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Package size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
          <div className="text-left">
            <p className="text-sm font-semibold text-green-700">Order Confirmed</p>
            <p className="mt-1 text-xs text-green-600">
              Your order is confirmed and will be shipped soon. Track your order in your profile.
            </p>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="flex flex-col gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="w-full rounded-lg bg-[#1f1e1d] px-6 py-3 font-semibold text-white transition hover:bg-[#2a2825]"
          >
            View My Orders
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full rounded-lg border border-[#d7c7b9] px-6 py-3 font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
          >
            Continue Shopping
          </button>
        </motion.div>

        {/* Footer Note */}
        <motion.p
          className="mt-6 text-center text-xs text-[#b3a99a]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Thank you for your purchase!
        </motion.p>
      </motion.div>
    </div>
  )
}

export default PaymentConfirmationPage

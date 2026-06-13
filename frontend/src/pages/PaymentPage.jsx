import { motion } from 'framer-motion'
import { ArrowLeft, Check, CreditCard, MapPin, Smartphone, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useCart } from '../context/cart-context'
import { createOrder } from '../utils/api'

function formatPriceINR(price) {
  return `₹${Number(price || 0).toLocaleString('en-IN')}`
}

function PaymentPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { items, subtotal, gstAmount, total, clearCart } = useCart()
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('')
  const [processing, setProcessing] = useState(false)
  const [step, setStep] = useState(1) // 1: Payment, 2: Confirmation
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
  })

  // Redirect to cart if no items
  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart')
    }
  }, [items, navigate])

  const handleCardChange = (e) => {
    const { name, value } = e.target
    setCardDetails((prev) => ({ ...prev, [name]: value }))
  }

  const handlePayment = async () => {
    if (!selectedPaymentMethod) {
      alert('Please select a payment method')
      return
    }

    if (selectedPaymentMethod === 'card') {
      if (!cardDetails.cardNumber || !cardDetails.expiryDate || !cardDetails.cvv || !cardDetails.cardholderName) {
        alert('Please fill in all card details')
        return
      }
    }

    if (!user?.shippingAddress) {
      alert('Please add a shipping address in your profile')
      return
    }

    setProcessing(true)

    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false)
      setStep(2) // Go to confirmation
    }, 2000)
  }

  const handleConfirmOrder = async () => {
    try {
      if (!user?.id) {
        alert('User not authenticated. Please log in again.')
        navigate('/auth')
        return
      }

      if (!user?.shippingAddress) {
        alert('Please add a shipping address in your profile before placing an order')
        navigate('/profile')
        return
      }

      setProcessing(true)

      const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

      const orderPayload = {
        userId: user?.id,
        orderId,
        items: items.map((item) => ({
          productId: item.product._id,
          productName: item.product.name,
          quantity: item.quantity,
          size: item.size,
          price: item.offerPrice || item.product.discountedPrice || item.product.price,
          image: item.product.image || item.product.images?.[0],
        })),
        subtotal,
        gstAmount,
        total,
        paymentMethod: selectedPaymentMethod,
        shippingAddress: user?.shippingAddress,
      }

      console.log('Creating order with payload:', orderPayload)
      const response = await createOrder(orderPayload)
      console.log('Order created successfully:', response)

      setProcessing(false)
      clearCart()

      navigate('/payment-confirmation', {
        state: {
          orderId,
          orderTotal: total,
          paymentMethod: selectedPaymentMethod,
          shippingAddress: user?.shippingAddress,
        },
      })
    } catch (error) {
      setProcessing(false)
      console.error('Order creation failed:', error)
      alert('Failed to create order: ' + (error.message || 'Unknown error. Check console for details.'))
    }
  }

  if (items.length === 0) {
    return (
      <motion.div
        className="rounded-lg border border-red-300 bg-red-50 p-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-red-600">❌ Your cart is empty</p>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f4ef] px-4 py-8">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg p-2 transition hover:bg-[#ead8c8]/50"
          >
            <ArrowLeft size={24} className="text-[#1f1e1d]" />
          </button>
          <h1 className="font-['Playfair_Display'] text-3xl text-[#1f1e1d]">
            {step === 1 ? 'Payment' : 'Order Confirmation'}
          </h1>
        </div>

        {/* Step Indicator */}
        <div className="mb-8 flex items-center justify-center gap-4">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${step >= 1 ? 'bg-[#1f1e1d] text-white' : 'bg-[#d7c7b9] text-[#1f1e1d]'}`}>
            {step > 1 ? <Check size={20} /> : '1'}
          </div>
          <div className={`h-1 w-12 ${step > 1 ? 'bg-[#1f1e1d]' : 'bg-[#d7c7b9]'}`} />
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${step >= 2 ? 'bg-[#1f1e1d] text-white' : 'bg-[#d7c7b9] text-[#1f1e1d]'}`}>
            2
          </div>
        </div>

        {step === 1 ? (
          // Step 1: Payment Method Selection
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Payment Methods */}
            <motion.div
              className="lg:col-span-2 space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="mb-6 rounded-xl border border-[#d7c7b9] bg-white p-6">
                <div className="mb-4 flex items-start gap-3">
                  <MapPin size={24} className="text-[#1f1e1d]" />
                  <div>
                    <h3 className="font-semibold text-[#1f1e1d]">Shipping Address</h3>
                    <p className="mt-2 text-sm text-[#534f4d]">{user?.shippingAddress || 'No address set'}</p>
                    <button
                      onClick={() => navigate('/profile')}
                      className="mt-2 text-xs font-semibold text-[#1f1e1d] underline"
                    >
                      Edit Address
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="mb-4 text-lg font-semibold text-[#1f1e1d]">Select Payment Method</h2>

                {/* Card Payment */}
                <motion.div
                  className={`mb-4 cursor-pointer rounded-xl border-2 p-6 transition ${
                    selectedPaymentMethod === 'card'
                      ? 'border-[#1f1e1d] bg-[#ead8c8]/20'
                      : 'border-[#d7c7b9] bg-white hover:border-[#1f1e1d]'
                  }`}
                  onClick={() => setSelectedPaymentMethod('card')}
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-full bg-[#1f1e1d] p-3">
                      <CreditCard size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#1f1e1d]">Credit/Debit Card</h3>
                      <p className="text-sm text-[#b3a99a]">Visa, Mastercard, RuPay</p>
                    </div>
                  </div>

                  {selectedPaymentMethod === 'card' && (
                    <motion.div
                      className="space-y-3"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                    >
                      <input
                        type="text"
                        name="cardNumber"
                        placeholder="Card Number"
                        value={cardDetails.cardNumber}
                        onChange={handleCardChange}
                        maxLength="16"
                        className="w-full rounded-lg border border-[#d7c7b9] px-4 py-2 outline-none focus:border-[#1f1e1d]"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          name="expiryDate"
                          placeholder="MM/YY"
                          value={cardDetails.expiryDate}
                          onChange={handleCardChange}
                          maxLength="5"
                          className="rounded-lg border border-[#d7c7b9] px-4 py-2 outline-none focus:border-[#1f1e1d]"
                        />
                        <input
                          type="text"
                          name="cvv"
                          placeholder="CVV"
                          value={cardDetails.cvv}
                          onChange={handleCardChange}
                          maxLength="3"
                          className="rounded-lg border border-[#d7c7b9] px-4 py-2 outline-none focus:border-[#1f1e1d]"
                        />
                      </div>
                      <input
                        type="text"
                        name="cardholderName"
                        placeholder="Cardholder Name"
                        value={cardDetails.cardholderName}
                        onChange={handleCardChange}
                        className="w-full rounded-lg border border-[#d7c7b9] px-4 py-2 outline-none focus:border-[#1f1e1d]"
                      />
                    </motion.div>
                  )}
                </motion.div>

                {/* Digital Wallet */}
                <motion.div
                  className={`mb-4 cursor-pointer rounded-xl border-2 p-6 transition ${
                    selectedPaymentMethod === 'wallet'
                      ? 'border-[#1f1e1d] bg-[#ead8c8]/20'
                      : 'border-[#d7c7b9] bg-white hover:border-[#1f1e1d]'
                  }`}
                  onClick={() => setSelectedPaymentMethod('wallet')}
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-[#1f1e1d] p-3">
                      <Wallet size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#1f1e1d]">Digital Wallet</h3>
                      <p className="text-sm text-[#b3a99a]">Google Pay, Apple Pay, PhonePe</p>
                    </div>
                  </div>
                </motion.div>

                {/* Net Banking */}
                <motion.div
                  className={`cursor-pointer rounded-xl border-2 p-6 transition ${
                    selectedPaymentMethod === 'netbanking'
                      ? 'border-[#1f1e1d] bg-[#ead8c8]/20'
                      : 'border-[#d7c7b9] bg-white hover:border-[#1f1e1d]'
                  }`}
                  onClick={() => setSelectedPaymentMethod('netbanking')}
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-[#1f1e1d] p-3">
                      <Smartphone size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#1f1e1d]">Net Banking</h3>
                      <p className="text-sm text-[#b3a99a]">All major banks</p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Payment Button */}
              <button
                type="button"
                onClick={handlePayment}
                disabled={processing || !selectedPaymentMethod}
                className="w-full rounded-lg bg-[#1f1e1d] px-6 py-3 font-semibold text-white transition hover:bg-[#2a2825] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? 'Processing...' : 'Proceed to Confirmation'}
              </button>
            </motion.div>

            {/* Order Summary */}
            <motion.div
              className="rounded-xl border border-[#d7c7b9] bg-white p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="mb-4 font-semibold text-[#1f1e1d]">Order Summary</h2>

              <div className="mb-4 max-h-64 space-y-2 overflow-y-auto border-b border-[#d7c7b9] pb-4">
                {items.map(({ key, product, quantity, size }) => (
                  <div key={key} className="flex justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#1f1e1d]">{product.name}</p>
                      <p className="text-xs text-[#b3a99a]">
                        Size: {size} × {quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-[#1f1e1d]">
                      {formatPriceINR((product.discountedPrice || product.price) * quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-b border-[#d7c7b9] pb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#534f4d]">Subtotal</span>
                  <span className="font-semibold text-[#1f1e1d]">{formatPriceINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#534f4d]">GST</span>
                  <span className="font-semibold text-[#1f1e1d]">{formatPriceINR(gstAmount)}</span>
                </div>
              </div>

              <div className="mt-4 flex justify-between">
                <span className="font-semibold text-[#1f1e1d]">Total Amount</span>
                <span className="text-xl font-bold text-[#1f1e1d]">{formatPriceINR(total)}</span>
              </div>

              <div className="mt-6 rounded-lg bg-[#f8f4ef] p-4">
                <p className="text-xs text-[#b3a99a]">
                  ✓ Secure payment powered by trusted payment gateway
                </p>
              </div>
            </motion.div>
          </div>
        ) : (
          // Step 2: Order Confirmation
          <motion.div className="mx-auto max-w-2xl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="rounded-xl border border-[#d7c7b9] bg-white p-8">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                  <Check size={32} className="text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-[#1f1e1d]">Order Confirmation</h2>
                <p className="mt-2 text-[#534f4d]">Please review your order details below</p>
              </div>

              <div className="space-y-6 border-y border-[#d7c7b9] py-6">
                {/* Shipping Address */}
                <div>
                  <h3 className="mb-3 font-semibold text-[#1f1e1d]">Shipping Address</h3>
                  <p className="rounded-lg bg-[#f8f4ef] p-4 text-sm text-[#534f4d]">{user?.shippingAddress}</p>
                </div>

                {/* Payment Method */}
                <div>
                  <h3 className="mb-3 font-semibold text-[#1f1e1d]">Payment Method</h3>
                  <p className="rounded-lg bg-[#f8f4ef] p-4 text-sm text-[#534f4d]">
                    {selectedPaymentMethod === 'card'
                      ? 'Credit/Debit Card'
                      : selectedPaymentMethod === 'wallet'
                        ? 'Digital Wallet'
                        : 'Net Banking'}
                  </p>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="mb-3 font-semibold text-[#1f1e1d]">Order Items</h3>
                  <div className="space-y-2">
                    {items.map(({ key, product, quantity, size }) => (
                      <div key={key} className="flex justify-between rounded-lg bg-[#f8f4ef] p-4 text-sm">
                        <div>
                          <p className="font-semibold text-[#1f1e1d]">{product.name}</p>
                          <p className="text-xs text-[#b3a99a]">
                            Size: {size} × {quantity}
                          </p>
                        </div>
                        <p className="font-semibold text-[#1f1e1d]">
                          {formatPriceINR((product.discountedPrice || product.price) * quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Total */}
                <div className="rounded-lg bg-[#f8f4ef] p-4">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-[#534f4d]">Subtotal</span>
                    <span className="text-[#1f1e1d]">{formatPriceINR(subtotal)}</span>
                  </div>
                  <div className="mb-4 flex justify-between text-sm">
                    <span className="text-[#534f4d]">GST</span>
                    <span className="text-[#1f1e1d]">{formatPriceINR(gstAmount)}</span>
                  </div>
                  <div className="border-t border-[#d7c7b9] pt-4 flex justify-between font-semibold">
                    <span className="text-[#1f1e1d]">Total Amount</span>
                    <span className="text-xl text-[#1f1e1d]">{formatPriceINR(total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  disabled={processing}
                  className="flex-1 rounded-lg border border-[#d7c7b9] px-6 py-3 font-semibold text-[#1f1e1d] transition hover:bg-[#f8f4ef]"
                >
                  Back
                </button>
                <button
                  onClick={handleConfirmOrder}
                  disabled={processing}
                  className="flex-1 rounded-lg bg-[#1f1e1d] px-6 py-3 font-semibold text-white transition hover:bg-[#2a2825] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? 'Confirming...' : 'Confirm & Place Order'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default PaymentPage

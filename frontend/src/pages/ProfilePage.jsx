import { motion } from 'framer-motion'
import { ArrowLeft, Edit2, LogOut, Package, ShoppingBag, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { getUserOrders } from '../utils/api'

function formatPriceINR(price) {
  return `₹${Number(price || 0).toLocaleString('en-IN')}`
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function ProfilePage() {
  const navigate = useNavigate()
  const { user, logout, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [orders, setOrders] = useState([])
  const [formData, setFormData] = useState({
    email: user?.email || '',
    phone: user?.phone || '',
    shippingAddress: user?.shippingAddress || '',
  })

  // Fetch orders when user loads or tab changes
  useEffect(() => {
    if (activeTab === 'orders' && user?.id) {
      fetchOrders()
    }
  }, [activeTab, user?.id])

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true)
      const response = await getUserOrders(user?.id)
      setOrders(response.data || [])
    } catch (err) {
      console.error('Error fetching orders:', err)
      setOrders([])
    } finally {
      setOrdersLoading(false)
    }
  }

  if (!user) {
    return (
      <motion.div
        className="rounded-lg border border-red-300 bg-red-50 p-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-red-600">Please log in to view your profile</p>
      </motion.div>
    )
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setError('')
    setSuccess('')

    // Validate email if provided
    if (formData.email) {
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address')
        return
      }
    }

    // Validate phone if provided (must be 10 digits)
    if (formData.phone) {
      const phoneRegex = /^[0-9]{10}$/
      if (!phoneRegex.test(formData.phone)) {
        setError('Phone must be exactly 10 digits')
        return
      }
    }

    try {
      setLoading(true)
      await updateUser({
        email: formData.email,
        phone: formData.phone,
        shippingAddress: formData.shippingAddress,
      })
      setSuccess('Profile updated successfully!')
      setIsEditing(false)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <motion.div
      className="mx-auto w-full max-w-4xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg p-2 transition hover:bg-[#ead8c8]/50"
        >
          <ArrowLeft size={24} className="text-[#1f1e1d]" />
        </button>
        <h1 className="font-['Playfair_Display'] text-3xl text-[#1f1e1d]">My Account</h1>
      </div>

      {/* Tab Navigation */}
      <div className="mb-8 flex gap-2 border-b border-[#d7c7b9]">
        <button
          onClick={() => {
            setActiveTab('profile')
            setIsEditing(false)
          }}
          className={`flex items-center gap-2 px-6 py-4 font-semibold transition ${
            activeTab === 'profile'
              ? 'border-b-2 border-[#1f1e1d] text-[#1f1e1d]'
              : 'text-[#b3a99a] hover:text-[#534f4d]'
          }`}
        >
          <Edit2 size={18} />
          Profile
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-6 py-4 font-semibold transition ${
            activeTab === 'orders'
              ? 'border-b-2 border-[#1f1e1d] text-[#1f1e1d]'
              : 'text-[#b3a99a] hover:text-[#534f4d]'
          }`}
        >
          <Package size={18} />
          My Orders ({orders.length})
        </button>
      </div>

      {/* Messages */}
      {error && (
        <motion.p
          className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-600"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          ❌ {error}
        </motion.p>
      )}
      {success && (
        <motion.p
          className="mb-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm font-semibold text-green-600"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          ✓ {success}
        </motion.p>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <motion.div
          className="rounded-2xl border border-[#d7c7b9] bg-white p-6 sm:p-8"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          {/* View Mode */}
          {!isEditing ? (
            <>
              <div className="mb-6 space-y-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Username</p>
                  <p className="mt-1 text-lg font-semibold text-[#1f1e1d]">{user.username}</p>
                </div>

                <div className="border-t border-[#d7c7b9] pt-4">
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Email</p>
                  <p className="mt-1 text-lg font-semibold text-[#1f1e1d]">
                    {user.email || <span className="text-[#b3a99a]">Not added</span>}
                  </p>
                </div>

                <div className="border-t border-[#d7c7b9] pt-4">
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Phone</p>
                  <p className="mt-1 text-lg font-semibold text-[#1f1e1d]">
                    {user.phone || <span className="text-[#b3a99a]">Not added</span>}
                  </p>
                </div>

                <div className="border-t border-[#d7c7b9] pt-4">
                  <p className="text-sm uppercase tracking-[0.1em] text-[#534f4d]">Shipping Address</p>
                  <p className="mt-1 text-lg font-semibold text-[#1f1e1d]">
                    {user.shippingAddress || <span className="text-[#b3a99a]">Not added</span>}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#d7c7b9] pt-6 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1f1e1d] px-6 py-3 font-semibold text-white transition hover:bg-[#2a2825]"
                >
                  <Edit2 size={18} />
                  Edit Profile
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            /* Edit Mode */
            <>
              <div className="mb-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1f1e1d]" htmlFor="username">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    value={user.username}
                    disabled
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-[#f8f4ef] px-4 py-2 text-[#1f1e1d] outline-none"
                  />
                  <p className="mt-1 text-xs text-[#b3a99a]">Username cannot be changed</p>
                </div>

                <div className="border-t border-[#d7c7b9] pt-4">
                  <label className="block text-sm font-semibold text-[#1f1e1d]" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-4 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>

                <div className="border-t border-[#d7c7b9] pt-4">
                  <label className="block text-sm font-semibold text-[#1f1e1d]" htmlFor="phone">
                    Phone Number (10 digits)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    maxLength="10"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-4 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>

                <div className="border-t border-[#d7c7b9] pt-4">
                  <label className="block text-sm font-semibold text-[#1f1e1d]" htmlFor="shippingAddress">
                    Shipping Address
                  </label>
                  <textarea
                    id="shippingAddress"
                    name="shippingAddress"
                    value={formData.shippingAddress}
                    onChange={handleChange}
                    placeholder="Enter your complete shipping address"
                    rows="3"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-4 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#d7c7b9] pt-6 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false)
                    setFormData({
                      email: user?.email || '',
                      phone: user?.phone || '',
                      shippingAddress: user?.shippingAddress || '',
                    })
                    setError('')
                  }}
                  className="flex-1 rounded-lg border border-[#d7c7b9] px-6 py-3 font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={loading}
                  className="flex-1 rounded-lg bg-[#1f1e1d] px-6 py-3 font-semibold text-white transition hover:bg-[#2a2825] disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}

      {/* My Orders Tab */}
      {activeTab === 'orders' && (
        <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {ordersLoading ? (
            <div className="flex justify-center py-8">
              <motion.div
                className="h-8 w-8 rounded-full border-4 border-[#d7c7b9] border-t-[#1f1e1d]"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
            </div>
          ) : orders.length === 0 ? (
            <motion.div
              className="rounded-xl border border-[#d7c7b9] bg-white p-8 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ShoppingBag size={48} className="mx-auto mb-4 text-[#d7c7b9]" />
              <p className="text-lg font-semibold text-[#1f1e1d]">No orders yet</p>
              <p className="mt-2 text-[#b3a99a]">Start shopping to place your first order!</p>
              <button
                onClick={() => navigate('/')}
                className="mt-4 rounded-lg bg-[#1f1e1d] px-6 py-2 font-semibold text-white transition hover:bg-[#2a2825]"
              >
                Continue Shopping
              </button>
            </motion.div>
          ) : (
            orders.map((order, index) => (
              <motion.div
                key={order._id}
                className="rounded-xl border border-[#d7c7b9] bg-white p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#b3a99a]">Order ID: {order.orderId}</p>
                    <p className="text-lg font-semibold text-[#1f1e1d]">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#1f1e1d]">{formatPriceINR(order.total)}</p>
                    <span
                      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        order.status === 'confirmed'
                          ? 'bg-green-100 text-green-700'
                          : order.status === 'shipped'
                            ? 'bg-blue-100 text-blue-700'
                            : order.status === 'delivered'
                              ? 'bg-emerald-100 text-emerald-700'
                              : order.status === 'cancelled'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#d7c7b9] pt-4">
                  <p className="mb-3 font-semibold text-[#1f1e1d]">Items:</p>
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <div>
                          <p className="text-[#1f1e1d]">{item.productName}</p>
                          <p className="text-xs text-[#b3a99a]">
                            Size: {item.size} × {item.quantity}
                          </p>
                        </div>
                        <p className="font-semibold text-[#1f1e1d]">{formatPriceINR(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 border-t border-[#d7c7b9] pt-4">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-[#b3a99a]">Subtotal:</span>
                    <span className="text-[#1f1e1d]">{formatPriceINR(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#b3a99a]">GST:</span>
                    <span className="text-[#1f1e1d]">{formatPriceINR(order.gstAmount)}</span>
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-[#f8f4ef] p-3">
                  <p className="text-xs font-semibold text-[#534f4d]">Shipping Address:</p>
                  <p className="mt-1 text-sm text-[#534f4d]">{order.shippingAddress}</p>
                </div>

                <div className="mt-4 rounded-lg bg-[#f8f4ef] p-3">
                  <p className="text-xs font-semibold text-[#534f4d]">Payment Method:</p>
                  <p className="mt-1 text-sm text-[#534f4d] capitalize">
                    {order.paymentMethod === 'card'
                      ? 'Credit/Debit Card'
                      : order.paymentMethod === 'wallet'
                        ? 'Digital Wallet'
                        : 'Net Banking'}
                  </p>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => navigate('/orders')}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-white transition hover:bg-[#2a2825]"
                  >
                    <Truck size={18} />
                    Track Order
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      )}
    </motion.div>
  )
}

export default ProfilePage

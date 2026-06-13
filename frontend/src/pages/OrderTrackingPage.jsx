import { useEffect, useState } from 'react'
import { useAuth } from '../context/auth-context'
import { getUserOrders, getOrderById } from '../utils/api'
import { useNavigate } from 'react-router-dom'

const STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered']
const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

function OrderStatusBadge({ status }) {
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[status] || 'bg-gray-100'}`}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}

function OrderStatusTimeline({ status, createdAt }) {
  const currentIndex = STATUS_STEPS.indexOf(status)
  
  // Calculate estimated times
  const orderTime = new Date(createdAt)
  const shippedTime = new Date(orderTime.getTime() + 2 * 60 * 60 * 1000)
  const deliveredTime = new Date(orderTime.getTime() + 5 * 60 * 60 * 1000)
  const now = new Date()

  return (
    <div className="my-6">
      <div className="flex justify-between items-center mb-4">
        {STATUS_STEPS.map((step, index) => {
          let stepTime = null
          if (step === 'pending') stepTime = orderTime
          else if (step === 'confirmed') stepTime = orderTime
          else if (step === 'shipped') stepTime = shippedTime
          else if (step === 'delivered') stepTime = deliveredTime

          const isCompleted = index <= currentIndex
          const isPending = index > currentIndex

          return (
            <div key={step} className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold mb-2 ${
                  isCompleted
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                {index + 1}
              </div>
              <span className="text-xs text-center font-medium text-gray-700">{STATUS_LABELS[step]}</span>
              {stepTime && (
                <span className="text-xs text-gray-500 mt-1">
                  {isPending ? 'In ~' : ''}{stepTime.toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>
          )
        })}
      </div>
      <div className="flex h-1 bg-gray-200 rounded">
        <div
          className="bg-green-500 rounded"
          style={{ width: `${((currentIndex + 1) / STATUS_STEPS.length) * 100}%` }}
        ></div>
      </div>
    </div>
  )
}

function OrderDetailModal({ order, onClose }) {
  if (!order) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Order Details</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {/* Order ID and Status */}
          <div className="mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600 text-sm">Order ID</p>
                <p className="font-mono text-lg font-semibold">{order.orderId}</p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-gray-600 text-sm">
              Order Date: {new Date(order.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>

          {/* Status Timeline */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Delivery Timeline</h3>
            {order.status !== 'cancelled' && <OrderStatusTimeline status={order.status} createdAt={order.createdAt} />}
            {order.status === 'cancelled' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 font-semibold">This order has been cancelled</p>
              </div>
            )}
            
            {/* Info Box */}
            {order.status !== 'cancelled' && order.status !== 'delivered' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-blue-800 text-sm">
                  <strong>ℹ️ Automatic Updates:</strong> Your order status will automatically update as follows:
                </p>
                <ul className="text-blue-700 text-sm mt-2 ml-4 list-disc">
                  <li>Status changes to <strong>Shipped</strong> after 2 hours</li>
                  <li>Status changes to <strong>Delivered</strong> after 5 hours total</li>
                </ul>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Order Items</h3>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex gap-4 p-4 border rounded-lg hover:bg-gray-50">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-20 h-20 object-cover rounded"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{item.productName}</h4>
                    <p className="text-sm text-gray-600">Size: {item.size}</p>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    <p className="text-lg font-semibold mt-2">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-2">Shipping Address</h3>
            <div className="bg-gray-50 border rounded-lg p-4">
              <p className="text-gray-700">{order.shippingAddress}</p>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Price Breakdown</h3>
            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>₹{order.subtotal?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>GST (18%)</span>
                <span>₹{order.gstAmount?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between text-xl font-bold border-t pt-2 mt-2">
                <span>Total</span>
                <span className="text-green-600">₹{order.total?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-gray-50 border rounded-lg p-4">
            <p className="text-gray-600 text-sm">Payment Method</p>
            <p className="text-gray-800 font-semibold capitalize">{order.paymentMethod}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OrderTrackingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user?.id) {
      navigate('/auth')
      return
    }

    const fetchOrders = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await getUserOrders(user.id)
        setOrders(response.data || [])
      } catch (err) {
        setError(err.message || 'Failed to fetch orders')
        console.error('Error fetching orders:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [user, navigate])

  const handleOrderClick = (order) => {
    setSelectedOrder(order)
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Please log in to view your orders</p>
        <button
          onClick={() => navigate('/auth')}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Go to Login
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-800">
        <p className="font-semibold mb-2">Error loading orders</p>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-2">Order Tracking</h1>
      <p className="text-gray-600 mb-8">Track and manage your orders</p>

      {orders.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600 mb-4">You haven't placed any orders yet</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              onClick={() => handleOrderClick(order)}
              className="bg-white border rounded-lg p-6 hover:shadow-lg cursor-pointer transition-shadow"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-gray-600 text-sm">Order ID</p>
                  <p className="font-mono font-semibold text-gray-800">{order.orderId}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Order Date</p>
                  <p className="font-semibold text-gray-800">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Total Amount</p>
                  <p className="font-semibold text-green-600">₹{order.total?.toFixed(2)}</p>
                </div>
                <div className="flex items-end">
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>

              {/* Items Preview */}
              <div className="mb-4 pb-4 border-t">
                <p className="text-sm text-gray-600 mb-2">Items: {order.items.length}</p>
                <div className="flex flex-wrap gap-2">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {item.productName} x{item.quantity}
                    </span>
                  ))}
                  {order.items.length > 3 && (
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      +{order.items.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              <button className="text-blue-600 hover:text-blue-800 font-semibold text-sm">
                View Details →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  )
}

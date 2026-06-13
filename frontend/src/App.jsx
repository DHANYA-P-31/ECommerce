import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/auth-context'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import AdminPage from './pages/AdminPage'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import ProductDetailPage from './pages/ProductDetailPage'
import PaymentPage from './pages/PaymentPage'
import PaymentConfirmationPage from './pages/PaymentConfirmationPage'
import ProfilePage from './pages/ProfilePage'
import OrderTrackingPage from './pages/OrderTrackingPage'

function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth()

  if (!isLoggedIn) {
    return <Navigate to="/auth" replace />
  }

  return children
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-svh">
          <Header />
          <main className="mx-auto w-[min(1160px,92vw)] pb-16 pt-28 md:pt-32">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/checkout/:productId" element={<CheckoutPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/payment-confirmation" element={<PaymentConfirmationPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <OrderTrackingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </CartProvider>
    </AuthProvider>
  )
}

export default App

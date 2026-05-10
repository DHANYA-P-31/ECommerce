import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/auth-context'
import AdminPage from './pages/AdminPage'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'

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
      <div className="min-h-svh">
        <Header />
        <main className="mx-auto w-[min(1160px,92vw)] pb-16 pt-28 md:pt-32">
          <Routes>
            <Route path="/" element={<HomePage />} />
            {/* Product detail now opens in a modal via ProductGrid/ProductModal */}
            <Route path="/auth" element={<AuthPage />} />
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
    </AuthProvider>
  )
}

export default App

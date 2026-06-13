import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, LogOut, ShoppingBag, ShoppingCart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/cart-context'
import { useAuth } from '../context/auth-context'

function Header() {
  const navigate = useNavigate()
  const { isLoggedIn, logout, user } = useAuth()
  const { itemCount } = useCart()
  const [isHidden, setIsHidden] = useState(false)
  const [activeGender, setActiveGender] = useState(() => localStorage.getItem('selected_gender') || 'all')
  const [isGenderDropdownOpen, setIsGenderDropdownOpen] = useState(false)

  useEffect(() => {
    let previousY = window.scrollY

    const onScroll = () => {
      const currentY = window.scrollY

      if (currentY <= 20) {
        setIsHidden(false)
      } else if (currentY > previousY) {
        setIsHidden(true)
      } else {
        setIsHidden(false)
      }

      previousY = currentY
    }

    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const applyGender = (gender) => {
    setActiveGender(gender)
    localStorage.setItem('selected_gender', gender)
    window.dispatchEvent(new CustomEvent('gender-change', { detail: gender }))
  }

  const handleGenderMouseEnter = () => {
    setIsGenderDropdownOpen(true)
  }

  const handleGenderMouseLeave = () => {
    setIsGenderDropdownOpen(false)
  }

  const onLogout = () => {
    logout()
    navigate('/')
  }

  const ghostButtonClass =
    'inline-flex items-center gap-2 rounded-[10px] border border-[#d7c7b9] px-3.5 py-2 text-sm font-semibold leading-none text-[#1f1e1d] transition hover:bg-[#ead8c8]/50'

  const dropdownButtonClass = (isActive) =>
    `w-full rounded-lg border-0 px-3 py-2 text-left text-sm font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8] ${
      isActive ? 'bg-[#ead8c8]' : 'bg-transparent'
    }`

  return (
    <AnimatePresence>
      <motion.header
        className="fixed left-1/2 top-3.5 z-[100] flex w-[min(1160px,92vw)] -translate-x-1/2 items-center justify-between gap-2 rounded-[20px] border border-[#d7c7b9] bg-[rgba(245,242,238,0.92)] px-[18px] py-[14px] backdrop-blur-md"
        initial={{ y: 0 }}
        animate={{ y: isHidden ? -120 : 0 }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-['Playfair_Display'] text-lg tracking-[0.02em] text-[#1f1e1d] no-underline"
          aria-label="Go to homepage"
        >
          <ShoppingBag size={22} />
          <span>Urban Cart</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 rounded-[10px] border border-[#d7c7b9] px-3.5 py-2 text-sm font-semibold leading-none text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
            aria-label={`Open cart with ${itemCount} items`}
          >
            <ShoppingCart size={16} />
            Cart
            <span className="ml-1 inline-flex min-w-6 items-center justify-center rounded-full bg-[#1f1e1d] px-1.5 py-0.5 text-[0.72rem] font-bold text-[#f8f4ef]">
              {itemCount}
            </span>
          </Link>

          <div className="relative">
            <motion.button
              type="button"
              className={ghostButtonClass}
              onMouseEnter={handleGenderMouseEnter}
              onMouseLeave={handleGenderMouseLeave}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Gender
              <motion.div
                animate={{ rotate: isGenderDropdownOpen ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <ChevronDown size={16} />
              </motion.div>
            </motion.button>

            <AnimatePresence>
              {isGenderDropdownOpen && (
                <motion.div
                  className="absolute right-0 top-[calc(100%+8px)] min-w-[150px] rounded-xl border border-[#d7c7b9] bg-[#f8f4ef] p-1.5 shadow-[0_20px_40px_rgba(0,0,0,0.14)]"
                  onMouseEnter={handleGenderMouseEnter}
                  onMouseLeave={handleGenderMouseLeave}
                  role="menu"
                  aria-label="Select gender"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <motion.button
                    type="button"
                    className={dropdownButtonClass(activeGender === 'all')}
                    onClick={() => applyGender('all')}
                    whileHover={{ x: 4 }}
                    whileTap={{ x: 0 }}
                  >
                    All Products
                  </motion.button>
                  <motion.button
                    type="button"
                    className={dropdownButtonClass(activeGender === 'male')}
                    onClick={() => applyGender('male')}
                    whileHover={{ x: 4 }}
                    whileTap={{ x: 0 }}
                  >
                    Male
                  </motion.button>
                  <motion.button
                    type="button"
                    className={dropdownButtonClass(activeGender === 'female')}
                    onClick={() => applyGender('female')}
                    whileHover={{ x: 4 }}
                    whileTap={{ x: 0 }}
                  >
                    Female
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {isLoggedIn ? (
            <>
              <Link to="/admin" className={ghostButtonClass}>
                Admin View
              </Link>
              <motion.button
                type="button"
                className="rounded-full bg-[#ead8c8] px-3 py-1.5 text-[0.82rem] font-semibold text-[#1f1e1d] transition hover:bg-[#e3c9af] cursor-pointer"
                onClick={() => navigate('/profile')}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {user?.username}
              </motion.button>
              <motion.button
                type="button"
                className={ghostButtonClass}
                onClick={onLogout}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <LogOut size={16} />
                Logout
              </motion.button>
            </>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center rounded-[10px] bg-[#1f1e1d] px-3.5 py-2 text-sm font-semibold leading-none text-[#f8f4ef] no-underline"
            >
              Login / Signup
            </Link>
          )}
        </div>
      </motion.header>
    </AnimatePresence>
  )
}

export default Header

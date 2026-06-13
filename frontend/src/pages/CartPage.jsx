import { motion } from 'framer-motion'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/cart-context'
import { getPriceForSize } from '../utils/api'

function formatPriceINR(price) {
  return `₹${Number(price || 0).toLocaleString('en-IN')}`
}

function CartPage() {
  const navigate = useNavigate()
  const { items, itemCount, subtotal, gstAmount, gstRate, total, updateQuantity, removeItem, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <motion.section
        className="rounded-[26px] border border-[#d7c7b9] bg-[#f8f4ef] p-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <ShoppingBag className="mx-auto mb-4 text-[#1f1e1d]" size={40} />
        <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1f1e1d]">Your cart is empty</h1>
        <p className="mt-3 text-[#534f4d]">Add products from the store to see them here.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-[#f8f4ef] no-underline"
        >
          Continue shopping
        </Link>
      </motion.section>
    )
  }

  return (
    <motion.div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <section className="rounded-[26px] border border-[#d7c7b9] bg-[#f8f4ef] p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.14em] text-[#534f4d]">Cart Items</p>
            <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#1f1e1d]">{itemCount} items</h1>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-2 rounded-lg border border-[#d7c7b9] px-3 py-2 text-sm font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
          >
            <Trash2 size={16} />
            Clear cart
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {items.map(({ key, product, quantity, size, offerPrice }) => {
            const price = offerPrice || getPriceForSize(product, size)

            return (
              <motion.article
                key={key}
                className="grid gap-4 rounded-2xl border border-[#d7c7b9] bg-white p-4 sm:grid-cols-[110px_1fr_auto]"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <img
                  src={product?.image || product?.images?.[0]}
                  alt={product?.name}
                  className="h-[110px] w-full rounded-xl object-cover"
                />

                <div className="flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.12em] text-[#534f4d]">{product?.category || 'dress'}</p>
                    <h2 className="mt-1 text-lg font-semibold text-[#1f1e1d]">{product?.name}</h2>
                    {size && (
                      <p className="mt-1 text-sm font-medium text-[#1f1e1d]">
                        Size: <span className="font-semibold">{size}</span>
                      </p>
                    )}
                    <p className="mt-1 text-sm text-[#534f4d] line-clamp-2">{product?.description}</p>
                  </div>

                  <p className="text-sm font-semibold text-[#1f1e1d]">{formatPriceINR(price * quantity)}</p>
                </div>

                <div className="flex flex-col items-end justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => removeItem(key)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#d7c7b9] px-3 py-2 text-sm font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>

                  <div className="flex items-center rounded-lg border border-[#d7c7b9] bg-[#f8f4ef]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(key, quantity - 1)}
                      className="px-3 py-2 text-[#1f1e1d] transition hover:bg-[#ead8c8]"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="min-w-10 px-3 text-center font-semibold text-[#1f1e1d]">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(key, quantity + 1)}
                      className="px-3 py-2 text-[#1f1e1d] transition hover:bg-[#ead8c8]"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </section>

      <aside className="h-fit rounded-[26px] border border-[#d7c7b9] bg-[#1f1e1d] p-5 text-[#f8f4ef] sm:p-6">
        <p className="text-sm uppercase tracking-[0.14em] text-[#d7c7b9]">Bill Summary</p>
        <h2 className="mt-2 font-['Playfair_Display'] text-3xl font-bold">Total Bill</h2>

        <div className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm">
          {/* Individual Product Items with GST */}
          <div className="space-y-3 pb-4 border-b border-white/10">
            {items.map(({ key, product, quantity, size }) => {
              const price = getPriceForSize(product, size)
              const itemTotal = price * quantity
              const productGst = product?.gst ?? 18
              const itemGstAmount = itemTotal * (productGst / 100)
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span>{product.name} × {quantity} {size ? `(${size})` : ''}</span>
                    <span className="font-semibold">{formatPriceINR(itemTotal)}</span>
                  </div>
                  <div className="flex items-center justify-between pl-4 text-xs text-[#b3a99a]">
                    <span>GST ({productGst}%)</span>
                    <span>{formatPriceINR(itemGstAmount)}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Subtotal */}
          <div className="flex items-center justify-between pt-2">
            <span>Subtotal</span>
            <span className="font-semibold">{formatPriceINR(subtotal)}</span>
          </div>

          {/* Total GST */}
          <div className="flex items-center justify-between">
            <span>Total GST</span>
            <span className="font-semibold">{formatPriceINR(gstAmount)}</span>
          </div>

          {/* Total */}
          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-base font-bold">
            <span>Total Amount</span>
            <span>{formatPriceINR(total)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/payment')}
          className="mt-6 w-full rounded-xl bg-[#ead8c8] px-4 py-3 font-semibold text-[#1f1e1d] transition hover:bg-[#e3c9af]"
        >
          Proceed to Payment
        </button>
      </aside>
    </motion.div>
  )
}

export default CartPage
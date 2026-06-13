import { useEffect, useMemo, useState } from 'react'
import { CartContext } from './cart-context'
import { getPriceForSize } from '../utils/api'

const STORAGE_KEY = 'ecom_cart'

function readStoredCart() {
  const raw = localStorage.getItem(STORAGE_KEY)

  if (!raw) {
    return []
  }

  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getItemKey(product, size = '') {
  const baseKey = product?._id || product?.id || product?.sku || product?.name
  return size ? `${baseKey}-${size}` : baseKey
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStoredCart())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = (product, quantity = 1, size = '', offer = null, offerPrice = null) => {
    if (!product) return

    const key = getItemKey(product, size)
    if (!key) return

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.key === key)

      if (existingItem) {
        return currentItems.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }

      return [
        ...currentItems,
        {
          key,
          product,
          quantity,
          size: size || null,
          offer: offer || null,
          offerPrice: offerPrice || null,
        },
      ]
    })
  }

  const removeItem = (key) => {
    setItems((currentItems) => currentItems.filter((item) => item.key !== key))
  }

  const updateQuantity = (key, quantity) => {
    const nextQuantity = Math.max(1, quantity)

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.key === key ? { ...item, quantity: nextQuantity } : item,
      ),
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const summary = useMemo(() => {
    const subtotal = items.reduce((total, item) => {
      // Use offer price if available, otherwise use size-adjusted price
      const itemPrice = item.offerPrice || getPriceForSize(item.product, item.size)
      return total + itemPrice * item.quantity
    }, 0)

    // Calculate GST based on individual product GST rates
    let totalGstAmount = 0
    items.forEach((item) => {
      const itemPrice = item.offerPrice || getPriceForSize(item.product, item.size)
      const itemSubtotal = itemPrice * item.quantity
      const productGstRate = (item.product?.gst ?? 18) / 100
      totalGstAmount += itemSubtotal * productGstRate
    })

    const total = subtotal + totalGstAmount
    const avgGstRate = items.length > 0 ? items.reduce((sum, item) => sum + (item.product?.gst ?? 18), 0) / items.length / 100 : 0.18

    return {
      itemCount: items.reduce((count, item) => count + item.quantity, 0),
      subtotal,
      gstRate: avgGstRate,
      gstAmount: totalGstAmount,
      total,
    }
  }, [items])

  const value = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    ...summary,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
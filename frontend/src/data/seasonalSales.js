export const seasonalSales = [
  {
    id: 'summer',
    name: 'Summer Sale',
    description: 'Beat the heat with our summer collection',
    discount: '50% OFF',
    color: 'from-orange-400 to-red-500',
    // Use a local cropped image for the Summer Sale. Place your cropped file at `public/images/summer-sale.jpg`
    image: '/images/summer-sale.jpg',
    theme: 'summer',
    monthsActive: [2, 3, 4], // March (2), April (3), May (4)
    applicableProductIds: [],
  },
  {
    id: 'winter',
    name: 'Winter Sale',
    description: 'Stay warm with winter essentials',
    discount: '40% OFF',
    color: 'from-blue-400 to-cyan-500',
    image: 'https://images.unsplash.com/photo-1445952173addc6456b7e100913d9b904f0d2fb4d?w=600&h=400&fit=crop',
    theme: 'winter',
    monthsActive: [6, 7], // July (6), August (7)
    applicableProductIds: [],
  },
  {
    id: 'diwali',
    name: 'Diwali Sale',
    description: 'Light up your wardrobe this Diwali',
    discount: '48% OFF',
    color: 'from-purple-600 to-pink-500',
    image: 'https://images.unsplash.com/photo-1520763185298-1b434c919abe?w=600&h=400&fit=crop',
    theme: 'diwali',
    monthsActive: [8, 9], // September (8), October (9)
    applicableProductIds: [],
  },
  {
    id: 'christmas',
    name: 'Christmas Sale',
    description: 'Festive season special collection',
    discount: '45% OFF',
    color: 'from-red-600 to-green-600',
    image: 'https://images.unsplash.com/photo-1511881614726-9c12c70e5b41?w=600&h=400&fit=crop',
    theme: 'christmas',
    monthsActive: [10, 11], // November (10), December (11)
    applicableProductIds: [],
  },
  {
    id: 'pongal',
    name: 'Pongal Sale',
    description: 'Celebrate Pongal with special offers',
    discount: '35% OFF',
    color: 'from-yellow-400 to-orange-500',
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&h=400&fit=crop',
    theme: 'pongal',
    monthsActive: [0], // January (0)
    applicableProductIds: [],
  },
]

export const getActiveSale = () => {
  const currentMonth = new Date().getMonth()
  const sale = seasonalSales.find((s) => s.monthsActive.includes(currentMonth))
    if (!sale) return null

    // Merge any admin-managed applicable products and imageData from localStorage
    try {
      const map = JSON.parse(localStorage.getItem('ecommerce_seasonal_sales') || '{}')
      const extras = map?.[sale.id] || {}
      return {
        ...sale,
        applicableProductIds: extras.applicableProductIds || sale.applicableProductIds || [],
        imageData: extras.imageData || null,
      }
    } catch {
      return { ...sale, applicableProductIds: sale.applicableProductIds || [], imageData: null }
    }
}

export const getSeasonalSalesForDisplay = () => {
  // Return only the current month's sale
  const active = getActiveSale()
  return active ? [active] : []
}

export const getAllSeasonalSales = () => {
  // Return all seasonal sales merged with local overrides
  try {
    const map = JSON.parse(localStorage.getItem('ecommerce_seasonal_sales') || '{}')
    return seasonalSales.map((sale) => ({
      ...sale,
      applicableProductIds: (map?.[sale.id]?.applicableProductIds) || sale.applicableProductIds || [],
      imageData: (map?.[sale.id]?.imageData) || null,
    }))
  } catch {
    return seasonalSales
  }
}

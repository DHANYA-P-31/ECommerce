import dotenv from 'dotenv'
import process from 'node:process'
import Product from './models/Product.js'
import { connectDB } from './config/db.js'

dotenv.config()

// Helper function to calculate large size price with 15% premium
const getLargeSizePrice = (basePrice, sizeIncrement = 15) => {
  return Math.round(basePrice * (1 + sizeIncrement / 100))
}

// Seed products
const seedProducts = [
  {
    name: 'Classic Navy Suit',
    price: 1290,
    discountPercentage: 20,
    discountedPrice: 1032,
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Timeless navy suit perfect for business meetings and formal events.',
    category: 'suits',
    inStock: true,
  },
  {
    name: 'Urban Denim Jacket',
    price: 780,
    discountPercentage: 15,
    discountedPrice: 663,
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Versatile denim jacket ideal for casual weekends and street style.',
    category: 'jackets',
    inStock: true,
  },
  {
    name: 'Emerald Evening Gown',
    price: 1490,
    discountPercentage: 25,
    discountedPrice: 1118,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1566479179817-c0e4bca2a58a?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1566479179817-c0e4bca2a58a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Stunning emerald green evening gown for special occasions.',
    category: 'dresses',
    inStock: true,
  },
  {
    name: 'Rose Floral Dress',
    price: 990,
    discountPercentage: 10,
    discountedPrice: 891,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Beautiful rose-patterned dress for brunch and casual outings.',
    category: 'dresses',
    inStock: true,
  },
  {
    name: 'Matte Black Blazer',
    price: 1180,
    discountPercentage: 18,
    discountedPrice: 968,
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Professional matte black blazer for sharp, polished looks.',
    category: 'blazers',
    inStock: true,
  },
  {
    name: 'Pearl White Party Dress',
    price: 1220,
    discountPercentage: 22,
    discountedPrice: 952,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Elegant pearl white dress with modern silhouette.',
    category: 'dresses',
    inStock: true,
  },
  {
    name: 'Slim Fit Chinos',
    price: 650,
    discountPercentage: 12,
    discountedPrice: 572,
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Comfortable slim-fit chinos perfect for casual Fridays.',
    category: 'pants',
    inStock: true,
  },
  {
    name: 'Vintage Leather Jacket',
    price: 1890,
    discountPercentage: 30,
    discountedPrice: 1323,
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Genuine leather jacket with that perfect vintage appeal.',
    category: 'jackets',
    inStock: true,
  },
  {
    name: 'Midnight Blue Cocktail Dress',
    price: 1350,
    discountPercentage: 20,
    discountedPrice: 1080,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Sophisticated cocktail dress in deep midnight blue.',
    category: 'dresses',
    inStock: true,
  },
  {
    name: 'Crisp Oxford Shirt',
    price: 540,
    discountPercentage: 8,
    discountedPrice: 497,
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Classic oxford shirt in premium cotton fabric.',
    category: 'shirts',
    inStock: true,
  },
  {
    name: 'Flowing Maxi Dress',
    price: 1080,
    discountPercentage: 16,
    discountedPrice: 907,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Ethereal maxi dress perfect for summer vacations.',
    category: 'dresses',
    inStock: true,
  },
  {
    name: 'Tailored Trousers',
    price: 950,
    discountPercentage: 14,
    discountedPrice: 817,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Professional tailored trousers in neutral tones.',
    category: 'pants',
    inStock: true,
  },
  {
    name: 'Striped Henley Shirt',
    price: 480,
    discountPercentage: 10,
    discountedPrice: 432,
    gender: 'male',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Casual striped henley for everyday comfort.',
    category: 'shirts',
    inStock: true,
  },
  {
    name: 'Satin Wrap Blouse',
    price: 870,
    discountPercentage: 18,
    discountedPrice: 713,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Luxurious satin wrap blouse for sophisticated looks.',
    category: 'blouses',
    inStock: true,
  },
  {
    name: 'Royal Silk Saree',
    price: 2190,
    discountPercentage: 18,
    discountedPrice: 1792,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1610034543062-2a9e31a5c7c2?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1610034543062-2a9e31a5c7c2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1606676539940-12768ce0e762?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Elegant silk saree with a rich festive drape and classic finish.',
    category: 'sarees',
    inStock: true,
  },
  {
    name: 'Festive Banarasi Saree',
    price: 2480,
    discountPercentage: 20,
    discountedPrice: 1984,
    gender: 'female',
    image: 'https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1585937268511-9d5d2a8cb7eb?auto=format&fit=crop&w=900&q=80',
    ],
    description: 'Traditional Banarasi saree designed for celebrations and weddings.',
    category: 'sarees',
    inStock: true,
  },
]

async function seedDatabase() {
  try {
    await connectDB()

    // Clear existing products
    await Product.deleteMany({})
    console.log('🗑️  Cleared existing products')

    // Transform seed products with largeSizesPrice and gst
    const productsToSeed = seedProducts.map(product => ({
      ...product,
      largeSizesPrice: getLargeSizePrice(product.discountedPrice, 15),
      gst: product.gst || 18,
    }))

    // Insert products into database
    const insertedProducts = await Product.insertMany(productsToSeed)
    console.log(`✅ Successfully seeded ${insertedProducts.length} products into database`)

    // Display summary
    const maleCount = await Product.countDocuments({ gender: 'male' })
    const femaleCount = await Product.countDocuments({ gender: 'female' })
    const avgLargeSizePrice = await Product.aggregate([
      { $match: { largeSizesPrice: { $exists: true, $ne: null } } },
      { $group: { _id: null, avg: { $avg: '$largeSizesPrice' } } },
    ])

    console.log('\n📊 Database Summary:')
    console.log(`━━━━━━━━━━━━━━━━━━━━━`)
    console.log(`📦 Total Products: ${maleCount + femaleCount}`)
    console.log(`👨 Male: ${maleCount}`)
    console.log(`👩 Female: ${femaleCount}`)
    if (avgLargeSizePrice.length > 0) {
      console.log(`📏 Avg Large Size Premium: ₹${Math.round(avgLargeSizePrice[0].avg / 100)}`)
    }
    console.log(`━━━━━━━━━━━━━━━━━━━━━\n`)

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding database:', error.message)
    process.exit(1)
  }
}

seedDatabase()

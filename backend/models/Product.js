import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 1,
    },
    discountPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 99,
      default: 0,
    },
    discountedPrice: {
      type: Number,
      required: true,
      min: 1,
    },
    gender: {
      type: String,
      enum: ['male', 'female'],
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    images: {
      type: [String],
      default: undefined,
    },
    description: {
      type: String,
      default: 'Premium quality clothing for every occasion.',
    },
    category: {
      type: String,
      default: 'clothing',
    },
    gst: {
      type: Number,
      min: 0,
      max: 99,
      default: 18,
    },
    largeSizesPrice: {
      type: Number,
      min: 1,
      default: null,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    offers: [{
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
    }],
  },
  {
    timestamps: true,
  },
)

const Product = mongoose.model('Product', productSchema)

export default Product

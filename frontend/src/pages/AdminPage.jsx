import { ChevronDown, Edit2, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createProduct, getAllProducts, updateProduct, deleteProduct, getOffersFromLocalStorage, saveOffersToLocalStorage, getSeasonalSalesMappingFromLocalStorage, saveSeasonalSalesMappingToLocalStorage } from '../utils/api'
import { getAllSeasonalSales } from '../data/seasonalSales'
import { useAuth } from '../context/auth-context'

function createImageField(type = 'url', value = '') {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    value,
  }
}

function createInitialForm() {
  return {
    imageFields: [createImageField()],
    name: '',
    description: '',
    price: '',
    largeSizesPrice: '',
    discountPercentage: '',
    gst: 18,
    gender: '',
    category: '',
  }
}

function createInitialOffer() {
  return {
    title: '',
    type: 'percentage',
    value: '',
    applicableProductIds: [], // Array of product IDs this offer applies to
    isDeleted: false,
  }
}

function formatPriceINR(price) {
  return `₹${Number(price || 0).toLocaleString('en-IN')}`
}

function AdminPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('add')
  const [formData, setFormData] = useState(createInitialForm)
  const [offers, setOffers] = useState(() => getOffersFromLocalStorage())
  const [newOffer, setNewOffer] = useState(createInitialOffer)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterGender, setFilterGender] = useState('all')
  const [editingProduct, setEditingProduct] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingOfferId, setEditingOfferId] = useState(null)
  const [showOfferEditModal, setShowOfferEditModal] = useState(false)
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState(null)
  const [seasonalMapping, setSeasonalMapping] = useState(() => getSeasonalSalesMappingFromLocalStorage())
  const [seasonalSalesList, setSeasonalSalesList] = useState(() => getAllSeasonalSales())

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await getAllProducts()
      setProducts(response.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'view' || (activeTab === 'offers' && products.length === 0)) {
      fetchProducts()
    }
  }, [activeTab, products.length])

  useEffect(() => {
    if (activeTab === 'seasonal') {
      setSeasonalSalesList(getAllSeasonalSales())
      setSeasonalMapping(getSeasonalSalesMappingFromLocalStorage())
      // ensure products are loaded so admin can assign them
      fetchProducts()
    }
  }, [activeTab])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = !searchQuery.trim() || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesGender = filterGender === 'all' || product.gender === filterGender
      
      return matchesSearch && matchesGender
    })
  }, [products, searchQuery, filterGender])

  const updateImageField = (fieldId, updates) => {
    setFormData((previous) => ({
      ...previous,
      imageFields: previous.imageFields.map((field) => (field.id === fieldId ? { ...field, ...updates } : field)),
    }))
  }

  const addImageField = (afterFieldId) => {
    setFormData((previous) => {
      const nextFields = [...previous.imageFields]
      const insertIndex = nextFields.findIndex((field) => field.id === afterFieldId)
      const nextField = createImageField()

      if (insertIndex === -1) {
        nextFields.push(nextField)
      } else {
        nextFields.splice(insertIndex + 1, 0, nextField)
      }

      return {
        ...previous,
        imageFields: nextFields,
      }
    })
  }

  const removeImageField = (fieldId) => {
    setFormData((previous) => {
      if (previous.imageFields.length === 1) {
        return {
          ...previous,
          imageFields: [createImageField()],
        }
      }

      return {
        ...previous,
        imageFields: previous.imageFields.filter((field) => field.id !== fieldId),
      }
    })
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleOfferChange = (e) => {
    const { name, value } = e.target
    setNewOffer((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleOfferProductToggle = (productId) => {
    setNewOffer((previous) => {
      const currentProducts = previous.applicableProductIds || []
      const isSelected = currentProducts.includes(productId)
      return {
        ...previous,
        applicableProductIds: isSelected
          ? currentProducts.filter((id) => id !== productId)
          : [...currentProducts, productId],
      }
    })
  }

  const handleImageSourceChange = (fieldId, nextType) => {
    updateImageField(fieldId, {
      type: nextType,
      value: '',
    })
  }

  const handleImageUrlChange = (fieldId, value) => {
    updateImageField(fieldId, { value })
  }

  const handleImageFileChange = (fieldId, file) => {
    if (!file) {
      updateImageField(fieldId, { value: '' })
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      updateImageField(fieldId, {
        value: String(reader.result || ''),
      })
    }
    reader.onerror = () => {
      setError(`Failed to read ${file.name}`)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const imageSources = formData.imageFields
      .map((field) => (field.type === 'url' ? field.value.trim() : field.value))
      .filter(Boolean)

    if (!imageSources.length || !formData.name || !formData.price || !formData.discountPercentage || !formData.gender || !formData.category) {
      setError('Please fill at least one image, product name, price, discount percentage, gender, and category.')
      return
    }

    try {
      setSubmitting(true)
      await createProduct({
        image: imageSources[0],
        images: imageSources,
        name: formData.name,
        description: formData.description,
        price: formData.price,
        discountPercentage: formData.discountPercentage,
        gst: formData.gst,
        largeSizesPrice: formData.largeSizesPrice || null,
        gender: formData.gender,
        category: formData.category,
      })

      setSuccess('Product added successfully.')
      setFormData(createInitialForm())
    } catch (submitError) {
      setError(submitError.message || 'Failed to add product')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditProduct = (product) => {
    const imageFields = (product.images || [product.image]).map((img) => createImageField('url', img))
    setEditingProduct(product)
    setFormData({
      imageFields: imageFields.length > 0 ? imageFields : [createImageField()],
      name: product.name || '',
      description: product.description || '',
      price: product.price?.toString() || '',
      largeSizesPrice: product.largeSizesPrice?.toString() || '',
      discountPercentage: product.discountPercentage?.toString() || '',
      gst: product.gst || 18,
      gender: product.gender || '',
      category: product.category || '',
    })
    setShowEditModal(true)
  }

  const handleUpdateProduct = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!editingProduct?._id) {
      setError('Product ID is missing')
      return
    }

    const imageSources = formData.imageFields
      .map((field) => (field.type === 'url' ? field.value.trim() : field.value))
      .filter(Boolean)

    if (!imageSources.length || !formData.name || !formData.price || !formData.discountPercentage || !formData.gender || !formData.category) {
      setError('Please fill at least one image, product name, price, discount percentage, gender, and category.')
      return
    }

    try {
      setSubmitting(true)
      await updateProduct(editingProduct._id, {
        image: imageSources[0],
        images: imageSources,
        name: formData.name,
        description: formData.description,
        price: formData.price,
        discountPercentage: formData.discountPercentage,
        gst: formData.gst,
        largeSizesPrice: formData.largeSizesPrice || null,
        gender: formData.gender,
        category: formData.category,
      })

      setSuccess('Product updated successfully.')
      setShowEditModal(false)
      setEditingProduct(null)
      await fetchProducts()
    } catch (submitError) {
      setError(submitError.message || 'Failed to update product')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteProduct = async () => {
    if (!deleteConfirmProduct?._id) {
      setError('Product ID is missing')
      return
    }

    try {
      setSubmitting(true)
      await deleteProduct(deleteConfirmProduct._id)
      setSuccess('Product deleted successfully.')
      setDeleteConfirmProduct(null)
      await fetchProducts()
    } catch (submitError) {
      setError(submitError.message || 'Failed to delete product')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddOffer = () => {
    if (!newOffer.title || !newOffer.value) {
      setError('Please fill in all offer fields.')
      return
    }

    if (!newOffer.applicableProductIds || newOffer.applicableProductIds.length === 0) {
      setError('Please select at least one product for this offer.')
      return
    }

    const updatedOffers = [...offers, { ...newOffer, id: Date.now() }]
    setOffers(updatedOffers)
    saveOffersToLocalStorage(updatedOffers)
    setNewOffer(createInitialOffer())
    setSuccess('Offer added successfully.')
  }

  const handleEditOffer = (offer) => {
    setNewOffer({
      title: offer.title || '',
      type: offer.type || 'percentage',
      value: offer.value || '',
      applicableProductIds: Array.isArray(offer.applicableProductIds) ? [...offer.applicableProductIds] : [],
      isDeleted: !!offer.isDeleted,
    })
    setEditingOfferId(offer.id)
    setShowOfferEditModal(true)
  }

  const handleUpdateOffer = () => {
    if (!editingOfferId) {
      setError('No offer selected for update.')
      return
    }

    if (!newOffer.title || !newOffer.value) {
      setError('Please fill in all offer fields.')
      return
    }

    if (!newOffer.applicableProductIds || newOffer.applicableProductIds.length === 0) {
      setError('Please select at least one product for this offer.')
      return
    }

    const updatedOffers = offers.map((offer) => (offer.id === editingOfferId ? { ...offer, ...newOffer } : offer))
    setOffers(updatedOffers)
    saveOffersToLocalStorage(updatedOffers)
    setSuccess('Offer updated successfully.')
    setShowOfferEditModal(false)
    setEditingOfferId(null)
    setNewOffer(createInitialOffer())
  }

  const handleDeleteOffer = (id) => {
    const updatedOffers = offers.map((offer) =>
      offer.id === id ? { ...offer, isDeleted: true } : offer
    )
    setOffers(updatedOffers)
    saveOffersToLocalStorage(updatedOffers)
    setSuccess('Offer deactivated.')
  }

  const handleRestoreOffer = (id) => {
    const updatedOffers = offers.map((offer) =>
      offer.id === id ? { ...offer, isDeleted: false } : offer
    )
    setOffers(updatedOffers)
    saveOffersToLocalStorage(updatedOffers)
    setSuccess('Offer restored.')
  }

  // Seasonal Sales handlers
  const handleToggleSeasonalProduct = (saleId, productId) => {
    setSeasonalMapping((prev) => {
      const next = { ...prev }
      const list = new Set(next?.[saleId]?.applicableProductIds || [])
      if (list.has(productId)) list.delete(productId)
      else list.add(productId)
      next[saleId] = { ...(next[saleId] || {}), applicableProductIds: Array.from(list) }
      return next
    })
  }

  const handleSaveSeasonalMapping = () => {
    try {
      saveSeasonalSalesMappingToLocalStorage(seasonalMapping)
      setSeasonalSalesList(getAllSeasonalSales())
      // notify other components
      // bump image version to force reload of local image if replaced
      try {
        const key = 'summer_sale_image_version'
        const current = Number(localStorage.getItem(key) || '0')
        localStorage.setItem(key, String(current + 1))
      } catch {}
      window.dispatchEvent(new CustomEvent('seasonal-sales-updated'))
      setSuccess('Seasonal sales updated successfully.')
    } catch (err) {
      setError('Failed to save seasonal mapping')
    }
  }

  return (
    <div className="mx-auto mt-6 w-full max-w-[1000px]">
      {!user?.isAdmin ? (
        <div className="rounded-[22px] border border-red-300 bg-red-50 p-7">
          <h2 className="mb-4 font-['Playfair_Display'] text-3xl text-red-700">Access Denied</h2>
          <p className="text-red-600">You do not have permission to access the admin dashboard. Only administrators can manage products and offers.</p>
        </div>
      ) : (
        <div className="rounded-[22px] border border-[#d7c7b9] bg-[#f8f4ef] p-7">
      <div className="mb-6">
        <h2 className="mb-4 font-['Playfair_Display'] text-3xl text-[#1f1e1d]">Admin Dashboard</h2>
        
        {/* Dropdown Menu */}
        <div className="inline-flex rounded-lg border border-[#d7c7b9] bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'add'
                ? 'bg-[#1f1e1d] text-[#f8f4ef]'
                : 'text-[#1f1e1d] hover:bg-[#f1e8df]'
            }`}
          >
            <Plus size={16} />
            Add Product
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('view')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'view'
                ? 'bg-[#1f1e1d] text-[#f8f4ef]'
                : 'text-[#1f1e1d] hover:bg-[#f1e8df]'
            }`}
          >
            <ChevronDown size={16} />
            View Products
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('offers')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'offers'
                ? 'bg-[#1f1e1d] text-[#f8f4ef]'
                : 'text-[#1f1e1d] hover:bg-[#f1e8df]'
            }`}
          >
            <Plus size={16} />
            Manage Offers
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('seasonal')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'seasonal'
                ? 'bg-[#1f1e1d] text-[#f8f4ef]'
                : 'text-[#1f1e1d] hover:bg-[#f1e8df]'
            }`}
          >
            <Plus size={16} />
            Seasonal Sales
          </button>
        </div>
      </div>

      {/* Add Product Tab */}
      {activeTab === 'add' && (
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="rounded-2xl border border-[#d7c7b9] bg-white/70 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#1f1e1d]">Product Images</p>
                <p className="text-xs text-[#534f4d]">Add a link or upload a file for each image.</p>
              </div>

              <button
                type="button"
                onClick={() => addImageField()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d7c7b9] bg-[#1f1e1d] text-[#f8f4ef] transition-colors hover:bg-[#34302e]"
                aria-label="Add another image"
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="mt-4 grid gap-3">
              {formData.imageFields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid gap-3 rounded-xl border border-[#e6ddd4] bg-[#fdfbf8] p-3 md:grid-cols-[135px_minmax(0,1fr)_auto_auto] md:items-center"
                >
                  <select
                    value={field.type}
                    onChange={(event) => handleImageSourceChange(field.id, event.target.value)}
                    className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 text-sm outline-none focus:border-[#1f1e1d]"
                    aria-label={`Image ${index + 1} source type`}
                  >
                    <option value="url">Image link</option>
                    <option value="file">Upload file</option>
                  </select>

                  {field.type === 'url' ? (
                    <input
                      type="url"
                      value={field.value}
                      onChange={(event) => handleImageUrlChange(field.id, event.target.value)}
                      placeholder="https://..."
                      className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                    />
                  ) : (
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => handleImageFileChange(field.id, event.target.files?.[0] || null)}
                      className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none file:mr-4 file:rounded-md file:border-0 file:bg-[#ead8c8] file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-[#1f1e1d] focus:border-[#1f1e1d]"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => addImageField(field.id)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d7c7b9] bg-white text-[#1f1e1d] transition-colors hover:bg-[#f1e8df]"
                    aria-label="Add another image row"
                  >
                    <Plus size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => removeImageField(field.id)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d7c7b9] bg-white text-[#8f3f3f] transition-colors hover:bg-[#fff2f2] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Remove image row"
                    disabled={formData.imageFields.length === 1}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="gender">
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              >
                <option value="" disabled>
                  Gender
                </option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="category">
                Category
              </label>
              <input
                id="category"
                name="category"
                type="text"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g., clothing, sarees, jackets"
                className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="name">
              Product Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Elegant Evening Outfit"
              className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Write a short product description"
              rows="4"
              className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="price">
                Price (XS-M) (₹)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="1"
                value={formData.price}
                onChange={handleChange}
                placeholder="2999"
                className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="largeSizesPrice">
                Price (L-Freesize) (₹)
              </label>
              <input
                id="largeSizesPrice"
                name="largeSizesPrice"
                type="number"
                min="1"
                value={formData.largeSizesPrice}
                onChange={handleChange}
                placeholder="Leave empty if same as XS-M price"
                className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="discountPercentage">
                Discount %
              </label>
              <input
                id="discountPercentage"
                name="discountPercentage"
                type="number"
                min="0"
                max="99"
                value={formData.discountPercentage}
                onChange={handleChange}
                placeholder="15"
                className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="gst">
                GST %
              </label>
              <input
                id="gst"
                name="gst"
                type="number"
                min="0"
                max="99"
                value={formData.gst}
                onChange={handleChange}
                placeholder="18"
                className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-[#f8f4ef] transition-colors hover:bg-[#34302e] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Submitting...' : 'Add Product'}
          </button>
        </form>
      )}

      {/* Offer Edit Modal */}
      {showOfferEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl max-h-screen overflow-y-auto rounded-2xl border border-[#d7c7b9] bg-[#f8f4ef] p-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-['Playfair_Display'] text-2xl text-[#1f1e1d]">Edit Offer</h3>
              <button
                type="button"
                onClick={() => {
                  setShowOfferEditModal(false)
                  setEditingOfferId(null)
                  setNewOffer(createInitialOffer())
                }}
                className="text-[#534f4d] hover:text-[#1f1e1d]"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-offer-title">
                    Offer Title
                  </label>
                  <input
                    id="edit-offer-title"
                    name="title"
                    type="text"
                    value={newOffer.title}
                    onChange={handleOfferChange}
                    placeholder="e.g., Summer Sale"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-offer-type">
                    Offer Type
                  </label>
                  <select
                    id="edit-offer-type"
                    name="type"
                    value={newOffer.type}
                    onChange={handleOfferChange}
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  >
                    <option value="percentage">Percentage (%) OFF</option>
                    <option value="fixed">Fixed Amount (₹) OFF</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-offer-value">
                    Value
                  </label>
                  <input
                    id="edit-offer-value"
                    name="value"
                    type="number"
                    value={newOffer.value}
                    onChange={handleOfferChange}
                    placeholder={newOffer.type === 'percentage' ? '20' : '500'}
                    min="1"
                    max={newOffer.type === 'percentage' ? '99' : '999999'}
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>
              </div>

              <div>
                <label className="mt-2 text-sm font-semibold text-[#1f1e1d]">Apply To Specific Products</label>
                <p className="text-xs text-[#534f4d] mb-3">Select which products this offer applies to</p>
                {products.length === 0 ? (
                  <p className="text-sm text-[#534f4d] italic">No products available. Please add products first.</p>
                ) : (
                  <div className="grid gap-2 max-h-64 overflow-y-auto border border-[#d7c7b9] rounded-lg p-3 bg-white">
                    {products.map((product) => (
                      <label
                        key={product._id}
                        className="flex items-center gap-2 cursor-pointer hover:bg-[#f1e8df] p-2 rounded"
                      >
                        <input
                          type="checkbox"
                          checked={(newOffer.applicableProductIds || []).includes(product._id)}
                          onChange={() => handleOfferProductToggle(product._id)}
                          className="rounded"
                        />
                        <span className="text-sm text-[#1f1e1d]">
                          {product.name}
                          <span className="text-xs text-[#534f4d] ml-2">({product.gender})</span>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowOfferEditModal(false)
                    setEditingOfferId(null)
                    setNewOffer(createInitialOffer())
                  }}
                  className="flex-1 rounded-lg border border-[#d7c7b9] px-4 py-2 font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdateOffer}
                  className="flex-1 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-white transition hover:bg-[#2a2825]"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Products Tab */}
      {activeTab === 'view' && (
        <div>
          {/* Filters and Refresh */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="search">
                Search Products
              </label>
              <input
                id="search"
                type="text"
                placeholder="Search by name, category, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="gender-filter">
                Filter by Gender
              </label>
              <select
                id="gender-filter"
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                className="mt-1 rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
              >
                <option value="all">All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <button
              type="button"
              onClick={fetchProducts}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d7c7b9] px-4 py-2 font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
            >
              <Plus size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="text-center text-[#534f4d]">Loading products...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="text-center text-[#534f4d]">
              {products.length === 0 ? 'No products found.' : 'No products match your filters.'}
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="rounded-xl border border-[#d7c7b9] bg-white p-4 hover:shadow-lg transition"
                >
                  <img
                    src={product?.image || product?.images?.[0]}
                    alt={product.name}
                    className="mb-3 h-40 w-full rounded-lg object-cover"
                  />
                  <h3 className="text-lg font-semibold text-[#1f1e1d]">{product.name}</h3>
                  <p className="text-sm text-[#534f4d]">{product.category}</p>

                  <div className="my-3 space-y-1 text-sm">
                    <p>
                      <span className="font-semibold text-[#1f1e1d]">Price:</span> {formatPriceINR(product.price)}
                    </p>
                    <p>
                      <span className="font-semibold text-[#1f1e1d]">Discount:</span> {product.discountPercentage}%
                    </p>
                    <p>
                      <span className="font-semibold text-[#1f1e1d]">GST:</span> {product.gst || 18}%
                    </p>
                    <p>
                      <span className="font-semibold text-[#1f1e1d]">Gender:</span> {product.gender}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditProduct(product)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#d7c7b9] px-3 py-2 text-sm font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
                    >
                      <Edit2 size={14} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmProduct(product)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#d7c7b9] px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manage Offers Tab */}
      {activeTab === 'offers' && (
        <div className="grid gap-6">
          <div className="rounded-xl border border-[#d7c7b9] bg-white p-6">
            <h3 className="mb-4 text-xl font-semibold text-[#1f1e1d]">Add New Offer</h3>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="offer-title">
                  Offer Title
                </label>
                <input
                  id="offer-title"
                  name="title"
                  type="text"
                  value={newOffer.title}
                  onChange={handleOfferChange}
                  placeholder="e.g., Summer Sale"
                  className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="offer-type">
                  Offer Type
                </label>
                <select
                  id="offer-type"
                  name="type"
                  value={newOffer.type}
                  onChange={handleOfferChange}
                  className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                >
                  <option value="percentage">Percentage (%) OFF</option>
                  <option value="fixed">Fixed Amount (₹) OFF</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="offer-value">
                  Value
                </label>
                <input
                  id="offer-value"
                  name="value"
                  type="number"
                  value={newOffer.value}
                  onChange={handleOfferChange}
                  placeholder={newOffer.type === 'percentage' ? '20' : '500'}
                  min="1"
                  max={newOffer.type === 'percentage' ? '99' : '999999'}
                  className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                />
              </div>

            </div>

            {/* Product Selection */}
            <div>
              <label className="mt-4 text-sm font-semibold text-[#1f1e1d]">
                Apply To Specific Products
              </label>
              <p className="text-xs text-[#534f4d] mb-3">Select which products this offer applies to</p>
              
              {products.length === 0 ? (
                <p className="text-sm text-[#534f4d] italic">No products available. Please add products first.</p>
              ) : (
                <div className="grid gap-2 max-h-64 overflow-y-auto border border-[#d7c7b9] rounded-lg p-3 bg-white">
                  {products.map((product) => (
                    <label
                      key={product._id}
                      className="flex items-center gap-2 cursor-pointer hover:bg-[#f1e8df] p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={(newOffer.applicableProductIds || []).includes(product._id)}
                        onChange={() => handleOfferProductToggle(product._id)}
                        className="rounded"
                      />
                      <span className="text-sm text-[#1f1e1d]">
                        {product.name}
                        <span className="text-xs text-[#534f4d] ml-2">({product.gender})</span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
              
              {newOffer.applicableProductIds && newOffer.applicableProductIds.length > 0 && (
                <p className="mt-2 text-xs text-green-600 font-semibold">
                  ✓ {newOffer.applicableProductIds.length} product(s) selected
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddOffer}
              className="mt-4 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-[#f8f4ef] transition-colors hover:bg-[#34302e]"
            >
              Add Offer
            </button>
          </div>

          {/* Display Offers */}
          {offers.length > 0 && (
            <div className="rounded-xl border border-[#d7c7b9] bg-white p-6">
              {/* Active Offers */}
              {offers.some((o) => !o.isDeleted) && (
                <div className="mb-8">
                  <h3 className="mb-4 text-xl font-semibold text-[#1f1e1d]">
                    Active Offers ({offers.filter((o) => !o.isDeleted).length})
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {offers
                      .filter((o) => !o.isDeleted)
                      .map((offer) => {
                        const applicableProducts = products.filter((p) =>
                          (offer.applicableProductIds || []).includes(p._id)
                        )
                        return (
                          <div
                            key={offer.id}
                            className="rounded-lg border border-[#e8dfd7] bg-[#fdfbf8] p-4"
                          >
                            <div className="mb-2 flex items-start justify-between">
                              <div>
                                <p className="font-semibold text-[#1f1e1d]">{offer.title}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleEditOffer(offer)}
                                  className="text-[#1f1e1d] hover:text-[#534f4d]"
                                  title="Edit Offer"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOffer(offer.id)}
                                  className="text-red-600 hover:text-red-800"
                                  title="Deactivate Offer"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                            <div className="space-y-1 text-sm text-[#534f4d]">
                              <p>
                                <span className="font-semibold">Discount:</span>{' '}
                                {offer.type === 'percentage' ? `${offer.value}% OFF` : `₹${offer.value} OFF`}
                              </p>
                              <p>
                                <span className="font-semibold">Products:</span> {applicableProducts.length} product(s)
                              </p>
                              {applicableProducts.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {applicableProducts.slice(0, 2).map((prod) => (
                                    <span
                                      key={prod._id}
                                      className="inline-block px-2 py-1 bg-[#ead8c8] rounded text-xs"
                                    >
                                      {prod.name}
                                    </span>
                                  ))}
                                  {applicableProducts.length > 2 && (
                                    <span className="inline-block px-2 py-1 bg-[#ead8c8] rounded text-xs">
                                      +{applicableProducts.length - 2} more
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              )}

              {/* Deleted Offers */}
              {offers.some((o) => o.isDeleted) && (
                <div>
                  <h3 className="mb-4 text-xl font-semibold text-[#8b8683]">
                    Deactivated Offers ({offers.filter((o) => o.isDeleted).length})
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {offers
                      .filter((o) => o.isDeleted)
                      .map((offer) => {
                        const applicableProducts = products.filter((p) =>
                          (offer.applicableProductIds || []).includes(p._id)
                        )
                        return (
                          <div
                            key={offer.id}
                            className="rounded-lg border border-[#e8dfd7] bg-[#f0ebe5] p-4 opacity-60"
                          >
                            <div className="mb-2 flex items-start justify-between">
                              <div>
                                <p className="font-semibold text-[#8b8683] line-through">{offer.title}</p>
                                <p className="text-xs text-[#8b8683] italic mt-1">Deactivated</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRestoreOffer(offer.id)}
                                className="text-green-600 hover:text-green-800 font-semibold"
                              >
                                Restore
                              </button>
                            </div>
                            <div className="space-y-1 text-sm text-[#8b8683]">
                              <p>
                                <span className="font-semibold">Discount:</span>{' '}
                                {offer.type === 'percentage' ? `${offer.value}% OFF` : `₹${offer.value} OFF`}
                              </p>
                              <p>
                                <span className="font-semibold">Products:</span> {applicableProducts.length} product(s)
                              </p>
                              {applicableProducts.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {applicableProducts.slice(0, 2).map((prod) => (
                                    <span
                                      key={prod._id}
                                      className="inline-block px-2 py-1 bg-[#e8dfd7] rounded text-xs"
                                    >
                                      {prod.name}
                                    </span>
                                  ))}
                                  {applicableProducts.length > 2 && (
                                    <span className="inline-block px-2 py-1 bg-[#e8dfd7] rounded text-xs">
                                      +{applicableProducts.length - 2} more
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              )}
            </div>
          )}
          {/* Seasonal Sales Management */}
          {activeTab === 'seasonal' && (
            <div className="rounded-xl border border-[#d7c7b9] bg-white p-6">
              <h3 className="mb-4 text-xl font-semibold text-[#1f1e1d]">Seasonal Sales</h3>
              <p className="text-sm text-[#534f4d] mb-4">Assign products to seasonal sales. These selections control which products are shown when users click the banner.</p>
              <div className="grid gap-4">
                {seasonalSalesList.map((sale) => (
                  <div key={sale.id} className="rounded-lg border border-[#e8dfd7] bg-[#fdfbf8] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-[#1f1e1d]">{sale.name}</p>
                        <p className="text-xs text-[#534f4d]">{sale.description}</p>
                      </div>
                      <div className="text-sm text-[#534f4d]">Assigned: {(seasonalMapping?.[sale.id]?.applicableProductIds || sale.applicableProductIds || []).length}</div>
                    </div>

                    <div className="grid gap-2 max-h-48 overflow-y-auto border border-[#d7c7b9] rounded-lg p-2 bg-white">
                      {products.length === 0 ? (
                        <p className="text-sm text-[#534f4d] italic">No products available.</p>
                      ) : (
                        products.map((product) => {
                          const assigned = (seasonalMapping?.[sale.id]?.applicableProductIds || sale.applicableProductIds || []).includes(product._id)
                          return (
                            <label key={product._id} className="flex items-center gap-2 p-1 rounded hover:bg-[#f1e8df] cursor-pointer">
                              <input type="checkbox" checked={assigned} onChange={() => handleToggleSeasonalProduct(sale.id, product._id)} />
                              <span className="text-sm">{product.name} <span className="text-xs text-[#534f4d]">({product.gender})</span></span>
                            </label>
                          )
                        })
                      )}
                    </div>
                    <div className="mt-3 grid gap-2">
                      <label className="text-sm font-semibold text-[#1f1e1d]">Upload Sale Image (optional)</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0]
                            if (!file) return
                            const reader = new FileReader()
                            reader.onload = () => {
                              const dataUrl = String(reader.result || '')
                              setSeasonalMapping((prev) => {
                                const next = { ...(prev || {}) }
                                next[sale.id] = { ...(next[sale.id] || {}), imageData: dataUrl }
                                return next
                              })
                            }
                            reader.readAsDataURL(file)
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            // remove uploaded image
                            setSeasonalMapping((prev) => {
                              const next = { ...(prev || {}) }
                              if (next[sale.id]) {
                                delete next[sale.id].imageData
                              }
                              return next
                            })
                          }}
                          className="text-sm text-red-600"
                        >
                          Remove
                        </button>
                        <div className="ml-auto">
                          {(seasonalMapping?.[sale.id]?.imageData || sale.imageData) ? (
                            <img src={seasonalMapping?.[sale.id]?.imageData || sale.imageData} alt="preview" className="h-14 rounded" />
                          ) : (
                            <span className="text-xs text-[#534f4d]">No image uploaded</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={handleSaveSeasonalMapping} className="rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-white">Save Seasonal Sales</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl max-h-screen overflow-y-auto rounded-2xl border border-[#d7c7b9] bg-[#f8f4ef] p-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-['Playfair_Display'] text-2xl text-[#1f1e1d]">Edit Product</h3>
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false)
                  setEditingProduct(null)
                }}
                className="text-[#534f4d] hover:text-[#1f1e1d]"
              >
                ✕
              </button>
            </div>

            <form className="grid gap-4" onSubmit={handleUpdateProduct}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-price">
                    Price (XS-M) (₹)
                  </label>
                  <input
                    id="edit-price"
                    name="price"
                    type="number"
                    min="1"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="2999"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-largeSizesPrice">
                    Price (L-Freesize) (₹)
                  </label>
                  <input
                    id="edit-largeSizesPrice"
                    name="largeSizesPrice"
                    type="number"
                    min="1"
                    value={formData.largeSizesPrice}
                    onChange={handleChange}
                    placeholder="Leave empty if same as XS-M price"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-discountPercentage">
                    Discount %
                  </label>
                  <input
                    id="edit-discountPercentage"
                    name="discountPercentage"
                    type="number"
                    min="0"
                    max="99"
                    value={formData.discountPercentage}
                    onChange={handleChange}
                    placeholder="15"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-gst">
                    GST %
                  </label>
                  <input
                    id="edit-gst"
                    name="gst"
                    type="number"
                    min="0"
                    max="99"
                    value={formData.gst}
                    onChange={handleChange}
                    placeholder="18"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-gender">
                    Gender
                  </label>
                  <select
                    id="edit-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  >
                    <option value="" disabled>
                      Gender
                    </option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-category">
                    Category
                  </label>
                  <input
                    id="edit-category"
                    name="category"
                    type="text"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g., clothing, sarees, jackets"
                    className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-name">
                  Product Name
                </label>
                <input
                  id="edit-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Elegant Evening Outfit"
                  className="mt-1 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="edit-description">
                  Description
                </label>
                <textarea
                  id="edit-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Product description..."
                  className="mt-1 h-24 w-full rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingProduct(null)
                  }}
                  className="flex-1 rounded-lg border border-[#d7c7b9] px-4 py-2 font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-white transition hover:bg-[#2a2825] disabled:opacity-50"
                >
                  {submitting ? 'Updating...' : 'Update Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#d7c7b9] bg-[#f8f4ef] p-7">
            <h3 className="mb-2 font-['Playfair_Display'] text-xl text-[#1f1e1d]">Confirm Delete</h3>
            <p className="mb-6 text-sm text-[#534f4d]">
              Are you sure you want to delete <strong>{deleteConfirmProduct.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmProduct(null)}
                className="flex-1 rounded-lg border border-[#d7c7b9] px-4 py-2 font-semibold text-[#1f1e1d] transition hover:bg-[#ead8c8]/50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
                disabled={submitting}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {submitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}
      {success && <p className="mt-4 text-sm font-semibold text-green-700">{success}</p>}
        </div>
      )}
    </div>
  )
}

export default AdminPage

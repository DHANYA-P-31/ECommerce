import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { createProduct } from '../utils/api'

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
    discountPercentage: '',
    gender: '',
    category: '',
  }
}

function AdminPage() {
  const [formData, setFormData] = useState(createInitialForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

  return (
    <section className="mx-auto mt-6 w-full max-w-[720px] rounded-[22px] border border-[#d7c7b9] bg-[#f8f4ef] p-7">
      <h2 className="mb-1 font-['Playfair_Display'] text-3xl text-[#1f1e1d]">Admin View</h2>
    <p className="mb-6 text-[#534f4d]">Add a new product and view submitted product details.</p>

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

        <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="gender">
          Gender
        </label>
        <select
          id="gender"
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
        >
          <option value="" disabled>
            Gender
          </option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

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
          className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
        />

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
          className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
        />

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
          className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
        />

        <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="price">
          Price (Rupee)
        </label>
        <input
          id="price"
          name="price"
          type="number"
          min="1"
          value={formData.price}
          onChange={handleChange}
          placeholder="2999"
          className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
        />

        <label className="text-sm font-semibold text-[#1f1e1d]" htmlFor="discountPercentage">
          Discount Percentage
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
          className="rounded-lg border border-[#d7c7b9] bg-white px-3 py-2 outline-none focus:border-[#1f1e1d]"
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-lg bg-[#1f1e1d] px-4 py-2 font-semibold text-[#f8f4ef] transition-colors hover:bg-[#34302e] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? 'Submitting...' : 'Submit'}
        </button>
      </form>

      {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}
      {success && <p className="mt-4 text-sm font-semibold text-green-700">{success}</p>}
    </section>
  )
}

export default AdminPage

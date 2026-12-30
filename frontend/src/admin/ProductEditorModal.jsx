import { useMemo, useState } from 'react'
import { optimizeCloudinaryUrl, uploadImageToCloudinary } from '../services/api.js'
import AdminIcon from './AdminIcon.jsx'

function createInitialForm(product, mainCategories, subcategories) {
  const defaultMainCat = mainCategories[0] || null
  const initialMainCategoryId = product?.mainCategoryId || defaultMainCat?.id || ''

  const matchingSubs = getSubcategoriesForMain(initialMainCategoryId, mainCategories, subcategories)
  const initialSubcategoryId = product?.subcategoryId || matchingSubs[0]?.id || ''

  return {
    name: product?.name || '',
    mainCategoryId: initialMainCategoryId,
    subcategoryId: initialSubcategoryId,
    detail: product?.detail || '',
    status: product?.status || 'Published',
    image: product?.image || '',
    imagePublicId: product?.imagePublicId ?? null,
  }
}

function getSubcategoriesForMain(mainCategoryId, mainCategories, subcategories) {
  const mainCat = mainCategories.find((c) => Number(c.id) === Number(mainCategoryId))
  if (!mainCat) return subcategories
  if (mainCat.kind === 'stone') {
    return subcategories.filter((sub) => sub.scope === 'stone')
  }
  return subcategories.filter(
    (sub) => sub.scope === 'carving' && (!sub.mainCategoryId || Number(sub.mainCategoryId) === Number(mainCat.id)),
  )
}

export default function ProductEditorModal({
  product,
  mainCategories = [],
  subcategories = [],
  onClose,
  onSave,
  saving = false,
}) {
  const isEditing = Boolean(product?.id)
  const [form, setForm] = useState(() => createInitialForm(product, mainCategories, subcategories))
  const [uploading, setUploading] = useState(false)
  const [localError, setLocalError] = useState('')

  const availableSubcategories = useMemo(
    () => getSubcategoriesForMain(form.mainCategoryId, mainCategories, subcategories),
    [form.mainCategoryId, mainCategories, subcategories],
  )

  const busy = saving || uploading

  function handleMainCategoryChange(nextId) {
    const parsedId = nextId ? Number(nextId) : ''
    const nextSubs = getSubcategoriesForMain(parsedId, mainCategories, subcategories)
    setForm((prev) => ({
      ...prev,
      mainCategoryId: parsedId,
      subcategoryId: nextSubs[0]?.id || '',
    }))
  }

  async function handleImageUpload(file) {
    if (!file) return
    setLocalError('')
    setUploading(true)
    try {
      const uploaded = await uploadImageToCloudinary(file, 'product')
      setForm((prev) => ({
        ...prev,
        image: uploaded.url,
        imagePublicId: uploaded.publicId,
      }))
    } catch (error) {
      setLocalError(error.message || 'Image upload failed. Check your Cloudinary configuration.')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLocalError('')

    const name = form.name.trim()
    if (name.length < 2) {
      setLocalError('Product name must be at least 2 characters.')
      return
    }

    const mainCat = mainCategories.find((c) => Number(c.id) === Number(form.mainCategoryId))
    const subCat = availableSubcategories.find((s) => Number(s.id) === Number(form.subcategoryId))

    if (!mainCat) {
      setLocalError('Please select a Main Category.')
      return
    }

    const payload = {
      name,
      mainCategoryId: Number(mainCat.id),
      subcategoryId: subCat ? Number(subCat.id) : null,
      category: mainCat.name,
      type: mainCat.kind === 'stone' ? 'Stone' : (subCat?.name || mainCat.name),
      tag: subCat ? subCat.name : mainCat.name,
      detail: form.detail.trim(),
      status: form.status,
      image: form.image.trim(),
      imagePublicId: form.imagePublicId || null,
    }

    try {
      await onSave(payload, product?.id)
    } catch (error) {
      setLocalError(error.message || 'Could not save product.')
    }
  }

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose()
      }}
    >
      <form
        className="admin-modal admin-modal-wide"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <div className="admin-modal-head">
          <div>
            <h2 id="product-modal-title">{isEditing ? `Edit ${product.name}` : 'Add new product'}</h2>
            <p className="admin-modal-subtitle">
              Choose the main category and subcategory, upload the product image, and add a brief description.
            </p>
          </div>
          <button
            type="button"
            className="admin-icon-button"
            aria-label="Close"
            disabled={busy}
            onClick={onClose}
          >
            <AdminIcon name="close" size={16} />
          </button>
        </div>

        <div className="admin-modal-body">
          {localError && <div className="admin-form-error" role="alert">{localError}</div>}

          <div className="admin-form-grid">
            <label>
              Product name
              <input
                required
                value={form.name}
                placeholder="e.g. Agra Red Natural Paving"
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </label>

            <label>
              Main category
              <select
                required
                value={form.mainCategoryId}
                onChange={(event) => handleMainCategoryChange(event.target.value)}
              >
                <option value="" disabled>Select main category</option>
                {mainCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </label>

            <label>
              Subcategory
              <select
                value={form.subcategoryId}
                onChange={(event) => setForm((prev) => ({ ...prev, subcategoryId: event.target.value ? Number(event.target.value) : '' }))}
              >
                {availableSubcategories.length === 0 && <option value="">No subcategories available</option>}
                {availableSubcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select>
            </label>
          </div>

          <label style={{ marginTop: '14px', display: 'block' }}>
            Brief description
            <textarea
              rows={3}
              value={form.detail}
              placeholder="Short description of this product, its finish, or application..."
              onChange={(event) => setForm((prev) => ({ ...prev, detail: event.target.value }))}
            />
          </label>

          <div className="admin-upload-box" style={{ marginTop: '16px' }}>
            <div className="admin-upload-preview">
              {form.image ? (
                <img src={optimizeCloudinaryUrl(form.image, 600)} alt={form.name || 'Product'} />
              ) : (
                <span>No image selected</span>
              )}
            </div>
            <div className="admin-upload-controls">
              <strong>Product image</strong>
              <small>Uploaded directly to Cloudinary and optimized automatically.</small>
              <div className="admin-upload-buttons">
                <label className="admin-button admin-button-quiet admin-upload-label">
                  {uploading ? 'Uploading...' : 'Upload image'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={busy}
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      event.target.value = ''
                      handleImageUpload(file)
                    }}
                  />
                </label>
                {form.image && (
                  <button
                    type="button"
                    className="admin-button admin-button-quiet"
                    disabled={busy}
                    onClick={() => setForm((prev) => ({ ...prev, image: '', imagePublicId: null }))}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="admin-modal-foot">
          <button
            type="button"
            className="admin-button admin-button-quiet"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="admin-button admin-button-primary"
            disabled={busy}
          >
            {saving ? 'Saving...' : isEditing ? 'Save product' : 'Create product'}
          </button>
        </div>
      </form>
    </div>
  )
}

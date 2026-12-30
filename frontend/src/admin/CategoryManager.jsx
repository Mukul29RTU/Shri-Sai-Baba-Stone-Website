import { useState } from 'react'
import { optimizeCloudinaryUrl, uploadImageToCloudinary } from '../services/api.js'
import AdminIcon from './AdminIcon.jsx'

const DEFAULT_STONE_SPECS = [
  { label: 'Colour', value: '' },
  { label: 'Availability', value: '' },
  { label: 'Edges', value: '' },
  { label: 'Tile Size (cms)', value: '' },
  { label: 'Thickness', value: '' },
  { label: 'Slab Size (cms)', value: '' },
  { label: 'Density', value: '' },
]

export function CategoryEditorModal({ category, onClose, onSave, saving = false }) {
  const isEditing = Boolean(category?.id)
  const [name, setName] = useState(category?.name || '')
  const [kind, setKind] = useState(category?.kind || 'stone')
  const [intro, setIntro] = useState(category?.intro || '')
  const [image, setImage] = useState(category?.image || '')
  const [imagePublicId, setImagePublicId] = useState(category?.imagePublicId ?? null)
  const [specs, setSpecs] = useState(() =>
    Array.isArray(category?.specs) && category.specs.length > 0
      ? category.specs.map((s) => ({ ...s }))
      : DEFAULT_STONE_SPECS.map((s) => ({ ...s })),
  )
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const busy = saving || uploading

  async function handleUpload(file) {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const uploaded = await uploadImageToCloudinary(file, 'product')
      setImage(uploaded.url)
      setImagePublicId(uploaded.publicId)
    } catch (err) {
      setError(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  function updateSpec(index, field, value) {
    setSpecs((prev) => prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Category name must be at least 2 characters.')
      return
    }
    const cleanSpecs = kind === 'stone'
      ? specs.map((s) => ({ label: s.label.trim(), value: s.value.trim() })).filter((s) => s.label)
      : []
    try {
      await onSave(
        {
          name: name.trim(),
          kind,
          intro: intro.trim(),
          image: image.trim(),
          imagePublicId: imagePublicId || null,
          specs: cleanSpecs,
        },
        category?.id,
      )
    } catch (err) {
      setError(err.message || 'Could not save category.')
    }
  }

  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose() }}>
      <form className="admin-modal admin-modal-wide" onSubmit={handleSubmit} role="dialog" aria-modal="true">
        <div className="admin-modal-head">
          <div>
            <h2>{isEditing ? `Edit ${category.name}` : 'Add main category'}</h2>
            <p className="admin-modal-subtitle">
              Main categories appear in the navbar Products dropdown and on category detail pages.
            </p>
          </div>
          <button type="button" className="admin-icon-button" disabled={busy} onClick={onClose}>
            <AdminIcon name="close" size={16} />
          </button>
        </div>

        <div className="admin-modal-body">
          {error && <div className="admin-form-error" role="alert">{error}</div>}
          <div className="admin-form-grid">
            <label>
              Category name
              <input required value={name} placeholder="e.g. Agra Red" onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Category layout type
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="stone">Stone (Main image + Specs + Finish subcategories)</option>
                <option value="carving">Carving Work (Subcategories with intro + images)</option>
              </select>
            </label>
          </div>

          <label style={{ marginTop: '14px', display: 'block' }}>
            Brief introduction
            <textarea rows={3} value={intro} placeholder="Short introduction shown at the top of the category page..." onChange={(e) => setIntro(e.target.value)} />
          </label>

          <div className="admin-upload-box" style={{ marginTop: '16px' }}>
            <div className="admin-upload-preview">
              {image ? <img src={optimizeCloudinaryUrl(image, 600)} alt={name || 'Category'} /> : <span>No image selected</span>}
            </div>
            <div className="admin-upload-controls">
              <strong>Main category image</strong>
              <small>Shown as the hero image for this category.</small>
              <div className="admin-upload-buttons">
                <label className="admin-button admin-button-quiet admin-upload-label">
                  {uploading ? 'Uploading...' : 'Upload image'}
                  <input type="file" accept="image/*" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; handleUpload(f) }} />
                </label>
                {image && (
                  <button type="button" className="admin-button admin-button-quiet" disabled={busy} onClick={() => { setImage(''); setImagePublicId(null) }}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {kind === 'stone' && (
            <div style={{ marginTop: '20px' }}>
              <div className="admin-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div>
                  <strong>Specifications &amp; Material Features</strong>
                  <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#6b655e' }}>
                    Edit density, colour, sizes, thickness, water absorption, compressive strength, etc.
                  </p>
                </div>
                <button
                  type="button"
                  className="admin-button admin-button-quiet"
                  onClick={() => setSpecs((prev) => [...prev, { label: '', value: '' }])}
                >
                  <AdminIcon name="plus" size={14} /> Add spec
                </button>
              </div>
              <div style={{ display: 'grid', gap: '8px' }}>
                {specs.map((spec, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr auto', gap: '8px', alignItems: 'center' }}>
                    <input value={spec.label} placeholder="Feature (e.g. Density)" onChange={(e) => updateSpec(idx, 'label', e.target.value)} />
                    <input value={spec.value} placeholder="Value (e.g. 2.45 - 2.65 g/cm³)" onChange={(e) => updateSpec(idx, 'value', e.target.value)} />
                    <button
                      type="button"
                      className="admin-button admin-button-quiet"
                      aria-label="Remove specification"
                      onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="admin-modal-foot">
          <button type="button" className="admin-button admin-button-quiet" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="submit" className="admin-button admin-button-primary" disabled={busy}>
            {saving ? 'Saving...' : isEditing ? 'Save category' : 'Create category'}
          </button>
        </div>
      </form>
    </div>
  )
}

export function SubcategoryEditorModal({ subcategory, mainCategories = [], onClose, onSave, saving = false }) {
  const isEditing = Boolean(subcategory?.id)
  const carvingCategories = mainCategories.filter((c) => c.kind === 'carving')
  const [name, setName] = useState(subcategory?.name || '')
  const [scope, setScope] = useState(subcategory?.scope || 'stone')
  const [mainCategoryId, setMainCategoryId] = useState(
    subcategory?.mainCategoryId || carvingCategories[0]?.id || '',
  )
  const [intro, setIntro] = useState(subcategory?.intro || '')
  const [image, setImage] = useState(subcategory?.image || '')
  const [imagePublicId, setImagePublicId] = useState(subcategory?.imagePublicId ?? null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const busy = saving || uploading

  async function handleUpload(file) {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const uploaded = await uploadImageToCloudinary(file, 'product')
      setImage(uploaded.url)
      setImagePublicId(uploaded.publicId)
    } catch (err) {
      setError(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Subcategory name must be at least 2 characters.')
      return
    }
    try {
      await onSave(
        {
          name: name.trim(),
          scope,
          mainCategoryId: scope === 'carving' && mainCategoryId ? Number(mainCategoryId) : null,
          intro: intro.trim(),
          image: image.trim(),
          imagePublicId: imagePublicId || null,
        },
        subcategory?.id,
      )
    } catch (err) {
      setError(err.message || 'Could not save subcategory.')
    }
  }

  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose() }}>
      <form className="admin-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true">
        <div className="admin-modal-head">
          <div>
            <h2>{isEditing ? `Edit ${subcategory.name}` : 'Add subcategory'}</h2>
            <p className="admin-modal-subtitle">
              Stone subcategories are shared across all stone categories; Carving subcategories belong to Carving Work.
            </p>
          </div>
          <button type="button" className="admin-icon-button" disabled={busy} onClick={onClose}>
            <AdminIcon name="close" size={16} />
          </button>
        </div>

        <div className="admin-modal-body">
          {error && <div className="admin-form-error" role="alert">{error}</div>}
          <div className="admin-form-grid">
            <label>
              Subcategory name
              <input required value={name} placeholder="e.g. Natural Finish or Stone Temple" onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Subcategory group
              <select value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="stone">Common Stone Finish (shared across all stones)</option>
                <option value="carving">Carving Work Subcategory</option>
              </select>
            </label>
          </div>

          {scope === 'carving' && carvingCategories.length > 0 && (
            <label style={{ marginTop: '14px', display: 'block' }}>
              Parent carving category
              <select value={mainCategoryId} onChange={(e) => setMainCategoryId(e.target.value)}>
                {carvingCategories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
          )}

          <label style={{ marginTop: '14px', display: 'block' }}>
            Brief introduction
            <textarea rows={3} value={intro} placeholder="Short intro shown above images in this subcategory..." onChange={(e) => setIntro(e.target.value)} />
          </label>

          <div className="admin-upload-box" style={{ marginTop: '16px' }}>
            <div className="admin-upload-preview">
              {image ? <img src={optimizeCloudinaryUrl(image, 600)} alt={name || 'Subcategory'} /> : <span>No image selected</span>}
            </div>
            <div className="admin-upload-controls">
              <strong>Thumbnail image</strong>
              <small>Shown on the homepage and subcategory cards.</small>
              <div className="admin-upload-buttons">
                <label className="admin-button admin-button-quiet admin-upload-label">
                  {uploading ? 'Uploading...' : 'Upload image'}
                  <input type="file" accept="image/*" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; handleUpload(f) }} />
                </label>
                {image && (
                  <button type="button" className="admin-button admin-button-quiet" disabled={busy} onClick={() => { setImage(''); setImagePublicId(null) }}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="admin-modal-foot">
          <button type="button" className="admin-button admin-button-quiet" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="submit" className="admin-button admin-button-primary" disabled={busy}>
            {saving ? 'Saving...' : isEditing ? 'Save subcategory' : 'Create subcategory'}
          </button>
        </div>
      </form>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { cncStoneDesigns as starterCncDesigns, craftGalleries } from '../data/siteData.js'
import { optimizeCloudinaryUrl, uploadImageToCloudinary } from '../services/api.js'
import AdminIcon from './AdminIcon.jsx'

const STARTER_SURFACE_NAMES = ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes']
const DEFAULT_CATEGORIES = ['Natural stone', 'Architectural details', 'CNC products']
const DEFAULT_TYPES = ['Stone', 'Jali', 'Mehrab', 'Details', 'CNC Products']
const NEW_OPTION_VALUE = '__new__'

function createInitialForm(product) {
  if (!product) {
    return {
      name: '',
      category: 'Natural stone',
      type: 'Stone',
      tag: '',
      detail: '',
      status: 'Draft',
      image: '',
      imagePublicId: null,
      colour: '',
      availability: '',
      edges: '',
      tileSize: '',
      thickness: '',
      slabSize: '',
      surfaces: [],
      cncDesigns: [],
      galleryItems: [],
    }
  }

  return {
    name: product.name || '',
    category: product.category || 'Natural stone',
    type: product.type || 'Stone',
    tag: product.tag || '',
    detail: product.detail || '',
    status: product.status || 'Draft',
    image: product.image || '',
    imagePublicId: product.imagePublicId ?? null,
    colour: product.colour || '',
    availability: product.availability || '',
    edges: product.edges || '',
    tileSize: product.tileSize || '',
    thickness: product.thickness || '',
    slabSize: product.slabSize || '',
    surfaces: Array.isArray(product.surfaces)
      ? product.surfaces.map((s) => ({
          name: s.name || '',
          images: Array.isArray(s.images) ? s.images.map((img) => ({ ...img })) : [],
        }))
      : [],
    cncDesigns: Array.isArray(product.cncDesigns)
      ? product.cncDesigns.map((cat) => ({
          name: cat.name || '',
          products: Array.isArray(cat.products) ? cat.products.map((item) => ({ ...item })) : [],
        }))
      : [],
    galleryItems: Array.isArray(product.galleryItems)
      ? product.galleryItems.map((item) => ({ ...item }))
      : [],
  }
}

export default function ProductEditorModal({ product, allProducts = [], onClose, onSave, saving = false }) {
  const isEditing = Boolean(product?.id)
  const [tab, setTab] = useState('basic')
  const [form, setForm] = useState(() => createInitialForm(product))
  const [addingNewCategory, setAddingNewCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [addingNewType, setAddingNewType] = useState(false)
  const [newTypeName, setNewTypeName] = useState('')
  const [uploadingKey, setUploadingKey] = useState('')
  const [localError, setLocalError] = useState('')

  const categoryOptions = useMemo(() => {
    const seen = new Set()
    const list = []
    for (const value of [...DEFAULT_CATEGORIES, ...allProducts.map((p) => p.category), form.category]) {
      const clean = String(value || '').trim()
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase())
        list.push(clean)
      }
    }
    return list
  }, [allProducts, form.category])

  const typeOptions = useMemo(() => {
    const seen = new Set()
    const list = []
    for (const value of [...DEFAULT_TYPES, ...allProducts.map((p) => p.type), form.type]) {
      const clean = String(value || '').trim()
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase())
        list.push(clean)
      }
    }
    return list
  }, [allProducts, form.type])

  const effectiveType = addingNewType ? newTypeName.trim() : form.type
  const isStone = effectiveType === 'Stone'
  const busy = saving || Boolean(uploadingKey)

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleUpload(file, key, onUploaded) {
    if (!file) return
    setLocalError('')
    setUploadingKey(key)
    try {
      const uploaded = await uploadImageToCloudinary(file, 'product')
      onUploaded(uploaded)
    } catch (error) {
      setLocalError(error.message || 'Image upload failed. Check your Cloudinary configuration.')
    } finally {
      setUploadingKey('')
    }
  }

  function addSurface() {
    setForm((prev) => ({
      ...prev,
      surfaces: [...prev.surfaces, { name: '', images: [] }],
    }))
  }

  function loadStarterSurfaces() {
    setForm((prev) => ({
      ...prev,
      surfaces: STARTER_SURFACE_NAMES.map((name) => ({ name, images: [] })),
    }))
  }

  function updateSurfaceName(surfaceIndex, name) {
    setForm((prev) => ({
      ...prev,
      surfaces: prev.surfaces.map((s, idx) => (idx === surfaceIndex ? { ...s, name } : s)),
    }))
  }

  function removeSurface(surfaceIndex) {
    setForm((prev) => ({
      ...prev,
      surfaces: prev.surfaces.filter((_, idx) => idx !== surfaceIndex),
    }))
  }

  function addSurfaceImage(surfaceIndex, uploaded) {
    setForm((prev) => ({
      ...prev,
      surfaces: prev.surfaces.map((s, idx) =>
        idx === surfaceIndex
          ? { ...s, images: [...s.images, { url: uploaded.url, publicId: uploaded.publicId, caption: '' }] }
          : s,
      ),
    }))
  }

  function removeSurfaceImage(surfaceIndex, imgIndex) {
    setForm((prev) => ({
      ...prev,
      surfaces: prev.surfaces.map((s, idx) =>
        idx === surfaceIndex
          ? { ...s, images: s.images.filter((_, i) => i !== imgIndex) }
          : s,
      ),
    }))
  }

  function addCncCategory() {
    setForm((prev) => ({
      ...prev,
      cncDesigns: [...prev.cncDesigns, { name: '', products: [] }],
    }))
  }

  function loadStarterCnc() {
    setForm((prev) => ({
      ...prev,
      cncDesigns: starterCncDesigns.map((cat) => ({
        name: cat.name,
        products: cat.products.map((p) => ({ name: p.name, detail: p.detail, image: p.image, imagePublicId: null })),
      })),
    }))
  }

  function updateCncCategoryName(catIndex, name) {
    setForm((prev) => ({
      ...prev,
      cncDesigns: prev.cncDesigns.map((cat, idx) => (idx === catIndex ? { ...cat, name } : cat)),
    }))
  }

  function removeCncCategory(catIndex) {
    setForm((prev) => ({
      ...prev,
      cncDesigns: prev.cncDesigns.filter((_, idx) => idx !== catIndex),
    }))
  }

  function addCncProduct(catIndex) {
    setForm((prev) => ({
      ...prev,
      cncDesigns: prev.cncDesigns.map((cat, idx) =>
        idx === catIndex
          ? { ...cat, products: [...cat.products, { name: '', detail: '', image: '', imagePublicId: null }] }
          : cat,
      ),
    }))
  }

  function updateCncProduct(catIndex, itemIndex, patch) {
    setForm((prev) => ({
      ...prev,
      cncDesigns: prev.cncDesigns.map((cat, idx) =>
        idx === catIndex
          ? {
              ...cat,
              products: cat.products.map((item, i) => (i === itemIndex ? { ...item, ...patch } : item)),
            }
          : cat,
      ),
    }))
  }

  function removeCncProduct(catIndex, itemIndex) {
    setForm((prev) => ({
      ...prev,
      cncDesigns: prev.cncDesigns.map((cat, idx) =>
        idx === catIndex
          ? { ...cat, products: cat.products.filter((_, i) => i !== itemIndex) }
          : cat,
      ),
    }))
  }

  function addGalleryItem() {
    setForm((prev) => ({
      ...prev,
      galleryItems: [...prev.galleryItems, { name: '', detail: '', image: '', imagePublicId: null }],
    }))
  }

  function loadStarterGallery() {
    const starter = craftGalleries[form.type] || []
    setForm((prev) => ({
      ...prev,
      galleryItems: starter.map((item) => ({ name: item.name, detail: item.detail, image: item.image, imagePublicId: null })),
    }))
  }

  function updateGalleryItem(index, patch) {
    setForm((prev) => ({
      ...prev,
      galleryItems: prev.galleryItems.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))
  }

  function removeGalleryItem(index) {
    setForm((prev) => ({
      ...prev,
      galleryItems: prev.galleryItems.filter((_, i) => i !== index),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLocalError('')

    if (!form.name.trim()) {
      setTab('basic')
      setLocalError('Product name is required.')
      return
    }

    const finalCategory = addingNewCategory ? newCategoryName.trim() : form.category.trim()
    const finalType = addingNewType ? newTypeName.trim() : form.type.trim()

    if (!finalCategory) {
      setTab('basic')
      setLocalError('Please choose an existing category or enter a new category name.')
      return
    }

    if (!finalType) {
      setTab('basic')
      setLocalError('Please choose an existing collection filter or enter a new one.')
      return
    }

    const cleanSurfaces = form.surfaces
      .map((s) => ({
        name: s.name.trim(),
        images: s.images.filter((img) => Boolean(img.url?.trim())),
      }))
      .filter((s) => s.name)

    const cleanCncDesigns = form.cncDesigns
      .map((cat) => ({
        name: cat.name.trim(),
        products: cat.products
          .map((p) => ({
            name: p.name.trim(),
            detail: p.detail.trim(),
            image: p.image.trim(),
            imagePublicId: p.imagePublicId ?? null,
          }))
          .filter((p) => p.name),
      }))
      .filter((cat) => cat.name)

    const cleanGalleryItems = form.galleryItems
      .map((item) => ({
        name: item.name.trim(),
        detail: item.detail.trim(),
        image: item.image.trim(),
        imagePublicId: item.imagePublicId ?? null,
      }))
      .filter((item) => item.name)

    const payload = {
      name: form.name.trim(),
      category: finalCategory,
      type: finalType,
      tag: form.tag.trim(),
      detail: form.detail.trim(),
      status: form.status,
      image: form.image.trim(),
      imagePublicId: form.imagePublicId ?? null,
      colour: form.colour.trim() || null,
      availability: form.availability.trim() || null,
      edges: form.edges.trim() || null,
      tileSize: form.tileSize.trim() || null,
      thickness: form.thickness.trim() || null,
      slabSize: form.slabSize.trim() || null,
      finishes: cleanSurfaces.map((s) => s.name),
      surfaces: cleanSurfaces,
      cncDesigns: cleanCncDesigns,
      galleryItems: cleanGalleryItems,
    }

    try {
      await onSave(payload, product?.id ?? null)
    } catch (error) {
      setLocalError(error.message || 'Could not save product.')
    }
  }

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}>
      <form className="admin-modal admin-modal-wide" onSubmit={handleSubmit}>
        <div className="admin-modal-heading">
          <div>
            <span className="admin-overline">PRODUCT CATALOG</span>
            <h2>{isEditing ? `Edit ${product.name}` : 'Add a product'}</h2>
          </div>
          <button type="button" aria-label="Close" disabled={busy} onClick={onClose}><AdminIcon name="close" /></button>
        </div>

        <div className="admin-modal-tabs" role="tablist" aria-label="Product editor sections">
          <button type="button" role="tab" aria-selected={tab === 'basic'} className={tab === 'basic' ? 'active' : ''} onClick={() => setTab('basic')}>Basic info</button>
          <button type="button" role="tab" aria-selected={tab === 'specs'} className={tab === 'specs' ? 'active' : ''} onClick={() => setTab('specs')}>Specifications</button>
          {isStone && <button type="button" role="tab" aria-selected={tab === 'surfaces'} className={tab === 'surfaces' ? 'active' : ''} onClick={() => setTab('surfaces')}>Surfaces ({form.surfaces.length})</button>}
          {isStone
            ? <button type="button" role="tab" aria-selected={tab === 'cnc'} className={tab === 'cnc' ? 'active' : ''} onClick={() => setTab('cnc')}>CNC designs ({form.cncDesigns.length})</button>
            : <button type="button" role="tab" aria-selected={tab === 'gallery'} className={tab === 'gallery' ? 'active' : ''} onClick={() => setTab('gallery')}>Gallery ({form.galleryItems.length})</button>}
        </div>

        <div className="admin-modal-scroll">
          {tab === 'basic' && (
            <>
              <div className="admin-modal-grid">
                <label>Product name<input value={form.name} onChange={(e) => updateField('name', e.target.value)} placeholder="e.g. Bansi Pink Sandstone" required /></label>
                <label>Category
                  <select
                    value={addingNewCategory ? NEW_OPTION_VALUE : form.category}
                    onChange={(e) => {
                      if (e.target.value === NEW_OPTION_VALUE) {
                        setAddingNewCategory(true)
                      } else {
                        setAddingNewCategory(false)
                        setNewCategoryName('')
                        updateField('category', e.target.value)
                      }
                    }}
                  >
                    {categoryOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                    <option value={NEW_OPTION_VALUE}>+ Add new category...</option>
                  </select>
                  {addingNewCategory && (
                    <input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Enter new category name"
                      autoFocus
                    />
                  )}
                </label>
                <label>Collection filter
                  <select
                    value={addingNewType ? NEW_OPTION_VALUE : form.type}
                    onChange={(e) => {
                      if (e.target.value === NEW_OPTION_VALUE) {
                        setAddingNewType(true)
                        if (tab === 'surfaces') setTab('basic')
                      } else {
                        setAddingNewType(false)
                        setNewTypeName('')
                        updateField('type', e.target.value)
                        if (tab === 'surfaces' && e.target.value !== 'Stone') setTab('basic')
                      }
                    }}
                  >
                    {typeOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                    <option value={NEW_OPTION_VALUE}>+ Add new collection filter...</option>
                  </select>
                  {addingNewType && (
                    <input
                      value={newTypeName}
                      onChange={(e) => setNewTypeName(e.target.value)}
                      placeholder="e.g. Marble, Cobbles, Wall Panels"
                      autoFocus
                    />
                  )}
                </label>
                <label>Short tag<input value={form.tag} onChange={(e) => updateField('tag', e.target.value)} placeholder="e.g. Soft pink tones" /></label>
              </div>
              <label>Short description<textarea value={form.detail} onChange={(e) => updateField('detail', e.target.value)} placeholder="A few words about this product" rows="3" /></label>
              <label>Status
                <select value={form.status} onChange={(e) => updateField('status', e.target.value)}>
                  <option>Draft</option>
                  <option>Published</option>
                </select>
              </label>
              <div className="admin-upload-block">
                <label>Main product image (uploads to Cloudinary)
                  <input
                    type="file"
                    accept="image/*"
                    disabled={busy}
                    onChange={(e) => handleUpload(e.target.files?.[0], 'main', (u) => {
                      updateField('image', u.url)
                      updateField('imagePublicId', u.publicId)
                      e.target.value = ''
                    })}
                  />
                </label>
                {uploadingKey === 'main' && <small className="admin-upload-hint">Uploading main image...</small>}
                {form.image && (
                  <div className="admin-upload-preview">
                    <img src={optimizeCloudinaryUrl(form.image, 320)} alt="Preview" />
                    <button type="button" className="admin-button admin-button-quiet" onClick={() => { updateField('image', ''); updateField('imagePublicId', null) }}>Remove image</button>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'specs' && (
            <>
              <p className="admin-editor-helper">Shown in the <strong>Specifications</strong> panel when a visitor opens this product.</p>
              <div className="admin-modal-grid">
                <label>Colour<input value={form.colour} onChange={(e) => updateField('colour', e.target.value)} placeholder="e.g. Shades of Agra red" /></label>
                <label>Availability<input value={form.availability} onChange={(e) => updateField('availability', e.target.value)} placeholder="e.g. Tiles, Slabs, Blocks, Cobbles" /></label>
                <label>Edges<input value={form.edges} onChange={(e) => updateField('edges', e.target.value)} placeholder="e.g. Hand chiseled and machine cut" /></label>
                <label>Thickness<input value={form.thickness} onChange={(e) => updateField('thickness', e.target.value)} placeholder="e.g. 15–22 mm (natural)" /></label>
              </div>
              <label>Tile size (cms)<textarea rows="2" value={form.tileSize} onChange={(e) => updateField('tileSize', e.target.value)} placeholder="e.g. 27×27, 56×42, 60×60; cut-to-size tiles" /></label>
              <label>Slab size (cms)<input value={form.slabSize} onChange={(e) => updateField('slabSize', e.target.value)} placeholder="e.g. Cut-to-size slabs up to 200 cm × 60 cm" /></label>
            </>
          )}

          {tab === 'surfaces' && isStone && (
            <div className="admin-nested-section">
              <div className="admin-nested-toolbar">
                <p className="admin-editor-helper">Add finishes (like Natural, Honed, Shot Blast) and upload photos for each.</p>
                <div>
                  {form.surfaces.length === 0 && <button type="button" className="admin-button admin-button-quiet" onClick={loadStarterSurfaces}>Load starter finishes</button>}
                  <button type="button" className="admin-button admin-button-primary" onClick={addSurface}><AdminIcon name="plus" size={14} /> Add surface</button>
                </div>
              </div>
              {form.surfaces.length === 0 && <p className="admin-editor-helper">No custom surfaces yet. Until you add them, default finishes are displayed.</p>}
              {form.surfaces.map((surface, sIdx) => (
                <div className="admin-nested-card" key={sIdx}>
                  <div className="admin-nested-head">
                    <input value={surface.name} onChange={(e) => updateSurfaceName(sIdx, e.target.value)} placeholder="Surface name (e.g. Honed)" />
                    <button type="button" className="admin-button admin-button-quiet" onClick={() => removeSurface(sIdx)}>Remove</button>
                  </div>
                  <div className="admin-thumb-strip">
                    {surface.images.map((img, iIdx) => (
                      <div className="admin-thumb-item" key={iIdx}>
                        <img src={optimizeCloudinaryUrl(img.url, 240)} alt="" />
                        <button type="button" aria-label="Remove image" onClick={() => removeSurfaceImage(sIdx, iIdx)}>×</button>
                      </div>
                    ))}
                    <label className="admin-thumb-add">
                      <input
                        type="file"
                        accept="image/*"
                        disabled={busy}
                        onChange={(e) => handleUpload(e.target.files?.[0], `surface-${sIdx}`, (u) => {
                          addSurfaceImage(sIdx, u)
                          e.target.value = ''
                        })}
                      />
                      <span>{uploadingKey === `surface-${sIdx}` ? 'Uploading...' : '+ Upload photo'}</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'cnc' && isStone && (
            <div className="admin-nested-section">
              <div className="admin-nested-toolbar">
                <p className="admin-editor-helper">Manage CNC carved design categories (e.g. Jali Screens, Mehrabs) available in this stone.</p>
                <div>
                  {form.cncDesigns.length === 0 && <button type="button" className="admin-button admin-button-quiet" onClick={loadStarterCnc}>Load starter CNC</button>}
                  <button type="button" className="admin-button admin-button-primary" onClick={addCncCategory}><AdminIcon name="plus" size={14} /> Add category</button>
                </div>
              </div>
              {form.cncDesigns.length === 0 && <p className="admin-editor-helper">No custom CNC designs yet. Until you add them, the default showcase is displayed.</p>}
              {form.cncDesigns.map((cat, cIdx) => (
                <div className="admin-nested-card" key={cIdx}>
                  <div className="admin-nested-head">
                    <input value={cat.name} onChange={(e) => updateCncCategoryName(cIdx, e.target.value)} placeholder="Category name (e.g. Jali Screens)" />
                    <button type="button" className="admin-button admin-button-quiet" onClick={() => addCncProduct(cIdx)}>+ Design</button>
                    <button type="button" className="admin-button admin-button-quiet" onClick={() => removeCncCategory(cIdx)}>Remove</button>
                  </div>
                  {cat.products.map((item, iIdx) => (
                    <div className="admin-item-row" key={iIdx}>
                      {item.image && <img src={optimizeCloudinaryUrl(item.image, 160)} alt="" className="admin-item-thumb" />}
                      <div className="admin-item-fields">
                        <input value={item.name} onChange={(e) => updateCncProduct(cIdx, iIdx, { name: e.target.value })} placeholder="Design name" />
                        <input value={item.detail} onChange={(e) => updateCncProduct(cIdx, iIdx, { detail: e.target.value })} placeholder="Short description" />
                        <div className="admin-item-actions">
                          <label className="admin-inline-upload">
                            <input
                              type="file"
                              accept="image/*"
                              disabled={busy}
                              onChange={(e) => handleUpload(e.target.files?.[0], `cnc-${cIdx}-${iIdx}`, (u) => {
                                updateCncProduct(cIdx, iIdx, { image: u.url, imagePublicId: u.publicId })
                                e.target.value = ''
                              })}
                            />
                            <span>{uploadingKey === `cnc-${cIdx}-${iIdx}` ? 'Uploading...' : (item.image ? 'Replace photo' : 'Upload photo')}</span>
                          </label>
                          <button type="button" className="admin-link-danger" onClick={() => removeCncProduct(cIdx, iIdx)}>Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {tab === 'gallery' && !isStone && (
            <div className="admin-nested-section">
              <div className="admin-nested-toolbar">
                <p className="admin-editor-helper">Manage showcase cards displayed when a visitor opens this collection.</p>
                <div>
                  {form.galleryItems.length === 0 && craftGalleries[form.type] && <button type="button" className="admin-button admin-button-quiet" onClick={loadStarterGallery}>Load starter items</button>}
                  <button type="button" className="admin-button admin-button-primary" onClick={addGalleryItem}><AdminIcon name="plus" size={14} /> Add item</button>
                </div>
              </div>
              {form.galleryItems.map((item, iIdx) => (
                <div className="admin-item-row" key={iIdx}>
                  {item.image && <img src={optimizeCloudinaryUrl(item.image, 160)} alt="" className="admin-item-thumb" />}
                  <div className="admin-item-fields">
                    <input value={item.name} onChange={(e) => updateGalleryItem(iIdx, { name: e.target.value })} placeholder="Item name" />
                    <input value={item.detail} onChange={(e) => updateGalleryItem(iIdx, { detail: e.target.value })} placeholder="Short description" />
                    <div className="admin-item-actions">
                      <label className="admin-inline-upload">
                        <input
                          type="file"
                          accept="image/*"
                          disabled={busy}
                          onChange={(e) => handleUpload(e.target.files?.[0], `gallery-${iIdx}`, (u) => {
                            updateGalleryItem(iIdx, { image: u.url, imagePublicId: u.publicId })
                            e.target.value = ''
                          })}
                        />
                        <span>{uploadingKey === `gallery-${iIdx}` ? 'Uploading...' : (item.image ? 'Replace photo' : 'Upload photo')}</span>
                      </label>
                      <button type="button" className="admin-link-danger" onClick={() => removeGalleryItem(iIdx)}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {localError && <p className="admin-modal-error" role="alert">{localError}</p>}

        <div className="admin-modal-actions">
          <button type="button" className="admin-button admin-button-quiet" disabled={busy} onClick={onClose}>Cancel</button>
          <button className="admin-button admin-button-primary" type="submit" disabled={busy}>
            {uploadingKey ? 'Uploading image...' : (saving ? 'Saving...' : (isEditing ? 'Save changes' : 'Save product'))}
          </button>
        </div>
      </form>
    </div>
  )
}

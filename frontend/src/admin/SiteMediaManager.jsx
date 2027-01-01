import { useState } from 'react'
import { optimizeCloudinaryUrl, uploadImageToCloudinary } from '../services/api.js'
import AdminIcon from './AdminIcon.jsx'

function ImageUploadField({ label, hint, image, onChange, purpose = 'product' }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(file) {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const uploaded = await uploadImageToCloudinary(file, purpose)
      onChange(uploaded.url, uploaded.publicId)
    } catch (err) {
      setError(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="admin-upload-box" style={{ marginTop: '14px' }}>
      <div className="admin-upload-preview">
        {image ? <img src={optimizeCloudinaryUrl(image, 600)} alt={label} /> : <span>No image</span>}
      </div>
      <div className="admin-upload-controls">
        <strong>{label}</strong>
        <small>{hint}</small>
        {error && <small style={{ color: '#b42318' }}>{error}</small>}
        <div className="admin-upload-buttons">
          <label className="admin-button admin-button-quiet admin-upload-label">
            {uploading ? 'Uploading...' : 'Upload image'}
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                handleFile(file)
              }}
            />
          </label>
          {image && (
            <button
              type="button"
              className="admin-button admin-button-quiet"
              disabled={uploading}
              onClick={() => onChange('', null)}
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function SpaceAndInfraManager({
  title,
  subtitle,
  items = [],
  nameKey = 'title',
  onChange,
  onSave,
  saving = false,
}) {
  function updateItem(index, field, value) {
    onChange(items.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)))
  }

  function addItem() {
    onChange([...items, { [nameKey]: '', detail: '', image: '', imagePublicId: null, imageAlt: '' }])
  }

  function removeItem(index) {
    if (!window.confirm('Remove this item?')) return
    onChange(items.filter((_, idx) => idx !== index))
  }

  return (
    <section className="admin-card admin-edit-card">
      <div className="admin-card-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" className="admin-button admin-button-quiet" onClick={addItem}>
            <AdminIcon name="plus" size={15} /> Add item
          </button>
          <button type="button" className="admin-button admin-button-primary" disabled={saving} onClick={onSave}>
            {saving ? 'Saving...' : 'Save changes'} <AdminIcon name="check" size={15} />
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {items.map((item, index) => (
          <fieldset className="admin-location-fieldset" key={index}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <legend style={{ margin: 0 }}>{`Item ${index + 1}`}</legend>
              <button type="button" className="admin-button admin-button-quiet" onClick={() => removeItem(index)}>
                Delete
              </button>
            </div>
            <label>
              {nameKey === 'title' ? 'Title' : 'Unit / Section name'}
              <input
                required
                value={item[nameKey] || ''}
                onChange={(e) => updateItem(index, nameKey, e.target.value)}
              />
            </label>
            <label style={{ marginTop: '10px', display: 'block' }}>
              Brief description
              <textarea
                rows={2}
                value={item.detail || ''}
                onChange={(e) => updateItem(index, 'detail', e.target.value)}
              />
            </label>
            <ImageUploadField
              label="Image"
              hint="Uploaded to Cloudinary."
              image={item.image || ''}
              onChange={(url, publicId) => {
                onChange(
                  items.map((entry, idx) =>
                    idx === index ? { ...entry, image: url, imagePublicId: publicId } : entry,
                  ),
                )
              }}
            />
          </fieldset>
        ))}
      </div>
    </section>
  )
}

export function ProjectsManager({ projects = [], onSaveProject, onDeleteProject }) {
  const [modal, setModal] = useState(null) // null | { item?: project }
  const [title, setTitle] = useState('')
  const [image, setImage] = useState('')
  const [imagePublicId, setImagePublicId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function openModal(item = null) {
    setTitle(item?.title || '')
    setImage(item?.image || '')
    setImagePublicId(item?.imagePublicId ?? null)
    setError('')
    setModal({ item })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!image.trim()) {
      setError('Please upload a project image.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSaveProject({ title: title.trim(), image: image.trim(), imagePublicId }, modal?.item?.id)
      setModal(null)
    } catch (err) {
      setError(err.message || 'Could not save project image')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="admin-card-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h2>Projects Gallery</h2>
          <p>Upload and manage project images shown on the Projects page.</p>
        </div>
        <button type="button" className="admin-button admin-button-primary" onClick={() => openModal(null)}>
          <AdminIcon name="plus" size={16} /> Add project image
        </button>
      </div>

      <div className="admin-products-grid">
        {projects.map((item) => (
          <article className="admin-product-card" key={item.id}>
            <div className="admin-product-image" style={{ cursor: 'pointer' }} onClick={() => openModal(item)}>
              <img src={optimizeCloudinaryUrl(item.image, 700)} alt={item.title || 'Project'} />
              <button
                type="button"
                aria-label="Delete project"
                title="Delete project"
                onClick={(e) => { e.stopPropagation(); onDeleteProject(item) }}
              >
                ×
              </button>
            </div>
            <div className="admin-product-body">
              <h2>{item.title || 'Project photograph'}</h2>
              <div className="admin-product-meta">
                <span>Project image</span>
                <div className="admin-product-actions">
                  <button type="button" className="is-edit" onClick={() => openModal(item)}>Edit</button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {modal && (
        <div className="admin-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setModal(null) }}>
          <form className="admin-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true">
            <div className="admin-modal-head">
              <div><h2>{modal.item ? 'Edit project image' : 'Add project image'}</h2></div>
              <button type="button" className="admin-icon-button" disabled={saving} onClick={() => setModal(null)}>
                <AdminIcon name="close" size={16} />
              </button>
            </div>
            <div className="admin-modal-body">
              {error && <div className="admin-form-error" role="alert">{error}</div>}
              <label>
                Caption / Title (optional)
                <input value={title} placeholder="e.g. Heritage Villa Courtyard" onChange={(e) => setTitle(e.target.value)} />
              </label>
              <ImageUploadField
                label="Project image"
                hint="Uploaded to Cloudinary."
                image={image}
                onChange={(url, pid) => { setImage(url); setImagePublicId(pid) }}
              />
            </div>
            <div className="admin-modal-foot">
              <button type="button" className="admin-button admin-button-quiet" disabled={saving} onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export function BlogManager({ blogs = [], onSaveBlog, onDeleteBlog }) {
  const [modal, setModal] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('')
  const [imagePublicId, setImagePublicId] = useState(null)
  const [status, setStatus] = useState('Published')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function openModal(item = null) {
    setTitle(item?.title || '')
    setDescription(item?.description || '')
    setImage(item?.image || '')
    setImagePublicId(item?.imagePublicId ?? null)
    setStatus(item?.status || 'Published')
    setError('')
    setModal({ item })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (title.trim().length < 2 || description.trim().length < 2) {
      setError('Title and brief description are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSaveBlog(
        { title: title.trim(), description: description.trim(), image: image.trim(), imagePublicId, status },
        modal?.item?.id,
      )
      setModal(null)
    } catch (err) {
      setError(err.message || 'Could not save blog post')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="admin-card-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h2>Blog Posts</h2>
          <p>Create and edit blog articles with image and brief description.</p>
        </div>
        <button type="button" className="admin-button admin-button-primary" onClick={() => openModal(null)}>
          <AdminIcon name="plus" size={16} /> Add blog post
        </button>
      </div>

      <div className="admin-products-grid">
        {blogs.map((post) => (
          <article className="admin-product-card" key={post.id}>
            <div className="admin-product-image" style={{ cursor: 'pointer' }} onClick={() => openModal(post)}>
              <img src={optimizeCloudinaryUrl(post.image || '/images/sandstone-palace.jpg', 700)} alt={post.title} />
              <span className={`admin-product-status ${post.status.toLowerCase()}`}><i />{post.status}</span>
              <button type="button" aria-label={`Delete ${post.title}`} onClick={(e) => { e.stopPropagation(); onDeleteBlog(post) }}>×</button>
            </div>
            <div className="admin-product-body">
              <h2>{post.title}</h2>
              <div className="admin-product-meta">
                <span>{post.description.slice(0, 40)}{post.description.length > 40 ? '…' : ''}</span>
                <div className="admin-product-actions">
                  <button type="button" className="is-edit" onClick={() => openModal(post)}>Edit</button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {modal && (
        <div className="admin-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setModal(null) }}>
          <form className="admin-modal admin-modal-wide" onSubmit={handleSubmit} role="dialog" aria-modal="true">
            <div className="admin-modal-head">
              <div><h2>{modal.item ? 'Edit blog post' : 'Add blog post'}</h2></div>
              <button type="button" className="admin-icon-button" disabled={saving} onClick={() => setModal(null)}>
                <AdminIcon name="close" size={16} />
              </button>
            </div>
            <div className="admin-modal-body">
              {error && <div className="admin-form-error" role="alert">{error}</div>}
              <div className="admin-form-grid">
                <label>
                  Blog title
                  <input required value={title} placeholder="e.g. Choosing Sandstone for Courtyards" onChange={(e) => setTitle(e.target.value)} />
                </label>
                <label>
                  Status
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </label>
              </div>
              <label style={{ marginTop: '14px', display: 'block' }}>
                Brief description
                <textarea required rows={5} value={description} placeholder="Write the article content / brief description..." onChange={(e) => setDescription(e.target.value)} />
              </label>
              <ImageUploadField
                label="Blog image"
                hint="Shown in the blog card and when opened."
                image={image}
                onChange={(url, pid) => { setImage(url); setImagePublicId(pid) }}
              />
            </div>
            <div className="admin-modal-foot">
              <button type="button" className="admin-button admin-button-quiet" disabled={saving} onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? 'Saving...' : 'Save blog'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export function TeamManager({ members = [], onSaveMember, onDeleteMember }) {
  const [modal, setModal] = useState(null)
  const [name, setName] = useState('')
  const [designation, setDesignation] = useState('')
  const [sortOrder, setSortOrder] = useState('')
  const [image, setImage] = useState('')
  const [imagePublicId, setImagePublicId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function openModal(item = null) {
    setName(item?.name || '')
    setDesignation(item?.designation || '')
    setSortOrder(item?.sortOrder ?? item?.sort_order ?? 0)
    setImage(item?.image || '')
    setImagePublicId(item?.imagePublicId ?? null)
    setError('')
    setModal({ item })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSaveMember(
        { name: name.trim(), designation: designation.trim(), sortOrder: Number(sortOrder), image: image.trim(), imagePublicId },
        modal?.item?.id,
      )
      setModal(null)
    } catch (err) {
      setError(err.message || 'Could not save team member')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="admin-card-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h2>Our Team</h2>
          <p>Manage team member photo, name, and designation.</p>
        </div>
        <button type="button" className="admin-button admin-button-primary" onClick={() => openModal(null)}>
          <AdminIcon name="plus" size={16} /> Add team member
        </button>
      </div>

      <div className="admin-products-grid">
        {members.map((member) => (
          <article className="admin-product-card" key={member.id}>
            <div className="admin-product-image" style={{ cursor: 'pointer' }} onClick={() => openModal(member)}>
              <img src={optimizeCloudinaryUrl(member.image || '/images/user.jfif', 700)} alt={member.name} />
              <button type="button" aria-label={`Delete ${member.name}`} onClick={(e) => { e.stopPropagation(); onDeleteMember(member) }}>×</button>
            </div>
            <div className="admin-product-body">
              <span className="admin-product-category">{member.designation || 'Team member'}</span>
              <h2>{member.name}</h2>
              <p>Position: {member.sortOrder ?? member.sort_order ?? 0}</p>
              <div className="admin-product-meta">
                <span>Team</span>
                <div className="admin-product-actions">
                  <button type="button" className="is-edit" onClick={() => openModal(member)}>Edit</button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {modal && (
        <div className="admin-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setModal(null) }}>
          <form className="admin-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true">
            <div className="admin-modal-head">
              <div><h2>{modal.item ? `Edit ${modal.item.name}` : 'Add team member'}</h2></div>
              <button type="button" className="admin-icon-button" disabled={saving} onClick={() => setModal(null)}>
                <AdminIcon name="close" size={16} />
              </button>
            </div>
            <div className="admin-modal-body">
              {error && <div className="admin-form-error" role="alert">{error}</div>}
              <div className="admin-form-grid">
                <label>
                  Name
                  <input required value={name} placeholder="e.g. Rajesh Sharma" onChange={(e) => setName(e.target.value)} />
                </label>
                <label>
                  Designation
                  <input value={designation} placeholder="e.g. Head of Production" onChange={(e) => setDesignation(e.target.value)} />
                </label>
                <label>
                  Position
                  <input
                    type="number"
                    min="0"
                    max="9999"
                    step="1"
                    required
                    value={sortOrder}
                    placeholder="e.g. 1"
                    onChange={(e) => setSortOrder(e.target.value)}
                  />
                </label>
              </div>
              <ImageUploadField
                label="Portrait image"
                hint="Uploaded to Cloudinary."
                purpose="team"
                image={image}
                onChange={(url, pid) => { setImage(url); setImagePublicId(pid) }}
              />
            </div>
            <div className="admin-modal-foot">
              <button type="button" className="admin-button admin-button-quiet" disabled={saving} onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? 'Saving...' : 'Save member'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

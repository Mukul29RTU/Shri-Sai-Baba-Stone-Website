import { useState } from 'react'
import AdminIcon from './AdminIcon.jsx'
import { CategoryEditorModal, SubcategoryEditorModal } from './CategoryManager.jsx'
import { BlogManager, ProjectsManager, SpaceAndInfraManager, TeamManager } from './SiteMediaManager.jsx'

function formatDateLabel(raw) {
  if (!raw) return ''
  const parsed = new Date(raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`)
  if (Number.isNaN(parsed.getTime())) return raw
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function InquiryTable({ inquiries, onStatusChange, onDelete, compact = false, totalCount }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr><th>CONTACT</th><th>INTERESTED IN</th><th>RECEIVED</th><th>STATUS</th><th aria-label="Actions" /></tr></thead>
        <tbody>{inquiries.map((item) => (
          <tr key={item.id}>
            <td><div className="admin-contact-cell"><span className={`admin-contact-avatar ${item.color}`}>{item.initials}</span><span><strong>{item.name}</strong><small>{item.company}</small></span></div></td>
            <td><span className="admin-inquiry-product">{item.product}</span><small className="admin-inquiry-id">{item.id}</small></td>
            <td className="admin-received">{formatDateLabel(item.date)}</td>
            <td><select className={`admin-status-select status-${item.status.toLowerCase().replace(' ', '-')}`} value={item.status} aria-label={`Status for ${item.name}`} onChange={(event) => onStatusChange(item.id, event.target.value)}><option>New</option><option>In progress</option><option>Replied</option></select></td>
            <td>{onDelete ? <button className="admin-row-action" type="button" aria-label={`Delete inquiry ${item.id}`} title="Delete inquiry" onClick={() => onDelete(item.id)}>×</button> : <button className="admin-row-action" type="button" aria-label={`Advance status for ${item.name}`} onClick={() => onStatusChange(item.id, item.status === 'New' ? 'In progress' : 'Replied')}>···</button>}</td>
          </tr>
        ))}</tbody>
      </table>
      {compact && <div className="admin-table-foot">Showing {inquiries.length} of {totalCount ?? inquiries.length} inquiries <span>Live database</span></div>}
    </div>
  )
}

function StatCard({ label, value, detail, trend, icon, accent }) {
  return (
    <article className={`admin-stat-card${accent ? ' is-accent' : ''}`}>
      <div className="admin-stat-top"><span>{label}</span><span className="admin-stat-icon"><AdminIcon name={icon} size={17} /></span></div>
      <strong>{value}</strong><div className="admin-stat-detail">{trend && <b>{trend === 'up' ? '↗' : '↘'}</b>}{detail}</div>
    </article>
  )
}

function buildActivityPaths(activity = []) {
  const width = 640
  const height = 190
  const baseLine = height - 10
  if (!activity.length) {
    return {
      line: `M0 ${baseLine} L${width} ${baseLine}`,
      area: `M0 ${baseLine} L${width} ${baseLine} V${height} H0Z`,
      total: 0,
      max: 10,
      labels: ['', '', ''],
    }
  }

  const values = activity.map((row) => row.inquiries ?? 0)
  const total = values.reduce((sum, v) => sum + v, 0)
  const max = Math.max(4, ...values)
  const stepX = activity.length > 1 ? width / (activity.length - 1) : 0

  const points = activity.map((row, index) => {
    const x = activity.length > 1 ? index * stepX : width / 2
    const y = baseLine - ((row.inquiries ?? 0) / max) * (height - 30)
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10]
  })

  const line = points.length === 1
    ? `M0 ${points[0][1]} L${width} ${points[0][1]}`
    : points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')

  const area = `${line} V${height} H0Z`
  const firstDate = activity[0]?.date || ''
  const midDate = activity[Math.floor(activity.length / 2)]?.date || ''
  const lastDate = activity[activity.length - 1]?.date || ''

  return { line, area, total, max, labels: [firstDate, midDate, lastDate] }
}

export function OverviewPage({ user, overview, inquiries, products, activityDays, onActivityDaysChange, onNavigate, onStatusChange }) {
  const stats = overview?.stats ?? {
    totalInquiries: inquiries.length,
    newInquiries: inquiries.filter((item) => item.status === 'New').length,
    publishedProducts: products.filter((product) => product.status === 'Published').length,
    totalProducts: products.length,
    websiteVisits: 0,
  }
  const recent = overview?.recentInquiries?.length ? overview.recentInquiries : inquiries.slice(0, 4)
  const chart = buildActivityPaths(overview?.activity ?? [])

  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}</span><h1>Good morning, {user.name.split(' ')[0]} <span>✦</span></h1><p>Here's what's happening with your business today.</p></div><button className="admin-button admin-button-primary" type="button" onClick={() => onNavigate('products')}><AdminIcon name="plus" size={16} /> Manage products</button></div>
      <div className="admin-stats-grid">
        <StatCard label="Total inquiries" value={String(stats.totalInquiries)} detail="Saved in database" icon="inbox" />
        <StatCard label="New inquiries" value={String(stats.newInquiries).padStart(2, '0')} detail={stats.newInquiries > 0 ? 'Needs your attention' : 'All caught up'} icon="bell" accent />
        <StatCard label="Published products" value={String(stats.publishedProducts).padStart(2, '0')} detail={`Of ${stats.totalProducts} total products`} icon="box" />
        <StatCard label="Website visits" value={stats.websiteVisits.toLocaleString('en-IN')} detail="Recorded sessions" icon="layout" />
      </div>
      <section className="admin-card admin-recent-card"><div className="admin-card-heading"><div><h2>Recent inquiries</h2><p>Stay close to every new project.</p></div><button className="admin-text-action" type="button" onClick={() => onNavigate('inquiries')}>View all inquiries <span>→</span></button></div>{recent.length ? <InquiryTable inquiries={recent} onStatusChange={onStatusChange} compact totalCount={stats.totalInquiries} /> : <div className="admin-empty"><span>⌕</span><strong>No inquiries yet</strong><p>New website enquiries will appear here automatically.</p></div>}</section>
      <div className="admin-dashboard-grid">
        <section className="admin-card admin-activity-card"><div className="admin-card-heading"><div><h2>Enquiry activity</h2><p>Interest over the selected period</p></div><select aria-label="Activity date range" value={activityDays} onChange={(event) => onActivityDaysChange(Number(event.target.value))}><option value={30}>30 days</option><option value={7}>7 days</option><option value={365}>12 months</option></select></div><div className="admin-chart-summary"><strong>{chart.total}</strong><span>enquiries in the last {activityDays} days</span></div><div className="admin-chart"><div className="admin-chart-y"><span>{chart.max}</span><span>{Math.round(chart.max * 0.75)}</span><span>{Math.round(chart.max * 0.5)}</span><span>{Math.round(chart.max * 0.25)}</span><span>0</span></div><svg viewBox="0 0 640 190" preserveAspectRatio="none" role="img" aria-label="Inquiry activity chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#64717c" stopOpacity=".16" /><stop offset="100%" stopColor="#64717c" stopOpacity="0" /></linearGradient></defs><path className="admin-chart-area" d={chart.area} /><path className="admin-chart-line" d={chart.line} /></svg><div className="admin-chart-x"><span>{chart.labels[0]}</span><span>{chart.labels[1]}</span><span>{chart.labels[2]}</span></div></div></section>
        <section className="admin-card admin-quick-card"><div className="admin-card-heading"><div><h2>Quick actions</h2><p>Common tasks, one click away</p></div></div><button type="button" onClick={() => onNavigate('products')}><span className="admin-quick-icon peach"><AdminIcon name="box" /></span><span><strong>Manage products</strong><small>Update your collections</small></span><b>↗</b></button><button type="button" onClick={() => onNavigate('content')}><span className="admin-quick-icon gold"><AdminIcon name="layout" /></span><span><strong>Edit website content</strong><small>Keep your story current</small></span><b>↗</b></button><button type="button" onClick={() => onNavigate('inquiries')}><span className="admin-quick-icon sage"><AdminIcon name="inbox" /></span><span><strong>View all inquiries</strong><small>{stats.newInquiries} waiting for a reply</small></span><b>↗</b></button><div className="admin-site-status"><span className="admin-status-dot" /><span><strong>Your website is live</strong><small>Connected to database</small></span><a href="/" target="_blank" rel="noreferrer" aria-label="Open website"><AdminIcon name="arrow" size={16} /></a></div></section>
      </div>
    </>
  )
}

export function InquiriesPage({ inquiries, search, onSearch, statusFilter, onFilter, onStatusChange, onDelete }) {
  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">YOUR CUSTOMERS</span><h1>Inquiries</h1><p>Every great project starts with a conversation.</p></div></div>
      <section className="admin-card admin-table-card"><div className="admin-table-toolbar"><label className="admin-search"><AdminIcon name="search" size={17} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search inquiries..." /></label><select value={statusFilter} onChange={(event) => onFilter(event.target.value)} aria-label="Filter inquiries by status"><option>All inquiries</option><option>New</option><option>In progress</option><option>Replied</option></select></div>{inquiries.length ? <InquiryTable inquiries={inquiries} onStatusChange={onStatusChange} onDelete={onDelete} /> : <div className="admin-empty"><span>⌕</span><strong>No inquiries found</strong><p>Try changing your search or status filter.</p></div>}</section>
    </>
  )
}

export function ProductsPage({
  products,
  mainCategories = [],
  subcategories = [],
  onAdd,
  onEdit,
  onToggle,
  onDelete,
  onSaveCategory,
  onDeleteCategory,
  onSaveSubcategory,
  onDeleteSubcategory,
}) {
  const [activeTab, setActiveTab] = useState('products')
  const [categoryModal, setCategoryModal] = useState(null) // null | { mode: 'add' | 'edit', item?: cat }
  const [subcategoryModal, setSubcategoryModal] = useState(null) // null | { mode: 'add' | 'edit', item?: sub }
  const [savingMeta, setSavingMeta] = useState(false)

  async function handleSaveCategory(payload, id) {
    setSavingMeta(true)
    try {
      await onSaveCategory(payload, id)
      setCategoryModal(null)
    } finally {
      setSavingMeta(false)
    }
  }

  async function handleSaveSubcategory(payload, id) {
    setSavingMeta(true)
    try {
      await onSaveSubcategory(payload, id)
      setSubcategoryModal(null)
    } finally {
      setSavingMeta(false)
    }
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-overline">YOUR COLLECTIONS</span>
          <h1>Products &amp; Categories</h1>
          <p>Manage products, main categories (with specs &amp; density), and subcategories.</p>
        </div>
        {activeTab === 'products' && (
          <button className="admin-button admin-button-primary" type="button" onClick={onAdd}>
            <AdminIcon name="plus" size={16} /> Add product
          </button>
        )}
        {activeTab === 'categories' && (
          <button className="admin-button admin-button-primary" type="button" onClick={() => setCategoryModal({ mode: 'add' })}>
            <AdminIcon name="plus" size={16} /> Add main category
          </button>
        )}
        {activeTab === 'subcategories' && (
          <button className="admin-button admin-button-primary" type="button" onClick={() => setSubcategoryModal({ mode: 'add' })}>
            <AdminIcon name="plus" size={16} /> Add subcategory
          </button>
        )}
      </div>

      <div className="admin-tabs" role="tablist" style={{ marginBottom: '20px' }}>
        <button type="button" role="tab" aria-selected={activeTab === 'products'} className={activeTab === 'products' ? 'active' : ''} onClick={() => setActiveTab('products')}>
          Products ({products.length})
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'categories'} className={activeTab === 'categories' ? 'active' : ''} onClick={() => setActiveTab('categories')}>
          Main Categories ({mainCategories.length})
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'subcategories'} className={activeTab === 'subcategories' ? 'active' : ''} onClick={() => setActiveTab('subcategories')}>
          Subcategories ({subcategories.length})
        </button>
      </div>

      {activeTab === 'products' && (
        <div className="admin-products-grid">
          {products.map((product) => (
            <article className="admin-product-card" key={product.id}>
              <div className="admin-product-image" style={{ cursor: 'pointer' }} onClick={() => onEdit(product)}>
                <img src={product.image} alt={product.name} />
                <span className={`admin-product-status ${product.status.toLowerCase()}`}><i />{product.status}</span>
                <button type="button" aria-label={`Delete ${product.name}`} title="Delete product" onClick={(event) => { event.stopPropagation(); onDelete(product) }}>×</button>
              </div>
              <div className="admin-product-body">
                <span className="admin-product-category">
                  {product.mainCategoryName || product.category}
                  {product.subcategoryName ? ` · ${product.subcategoryName}` : ''}
                </span>
                <h2 style={{ cursor: 'pointer' }} onClick={() => onEdit(product)}>{product.name}</h2>
                <div className="admin-product-meta">
                  <span>{product.inquiries} inquiries</span>
                  <div className="admin-product-actions">
                    <button type="button" className="is-edit" onClick={() => onEdit(product)}>Edit</button>
                    <button type="button" onClick={() => onToggle(product)}>{product.status === 'Published' ? 'Unpublish' : 'Publish'}</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="admin-products-grid">
          {mainCategories.map((cat) => (
            <article className="admin-product-card" key={cat.id}>
              <div className="admin-product-image" style={{ cursor: 'pointer' }} onClick={() => setCategoryModal({ mode: 'edit', item: cat })}>
                <img src={cat.image || '/images/stone-details-collage.jpg'} alt={cat.name} />
                <span className="admin-product-status published"><i />{cat.kind === 'stone' ? 'Stone' : 'Carving'}</span>
                <button type="button" aria-label={`Delete ${cat.name}`} title="Delete category" onClick={(event) => { event.stopPropagation(); onDeleteCategory(cat) }}>×</button>
              </div>
              <div className="admin-product-body">
                <span className="admin-product-category">
                  {cat.kind === 'stone' ? `${cat.specs?.length || 0} specifications` : 'Subcategory gallery'}
                </span>
                <h2 style={{ cursor: 'pointer' }} onClick={() => setCategoryModal({ mode: 'edit', item: cat })}>{cat.name}</h2>
                <div className="admin-product-meta">
                  <span>Order #{cat.sortOrder ?? 0}</span>
                  <div className="admin-product-actions">
                    <button type="button" className="is-edit" onClick={() => setCategoryModal({ mode: 'edit', item: cat })}>Edit</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'subcategories' && (
        <div className="admin-products-grid">
          {subcategories.map((sub) => (
            <article className="admin-product-card" key={sub.id}>
              <div className="admin-product-image" style={{ cursor: 'pointer' }} onClick={() => setSubcategoryModal({ mode: 'edit', item: sub })}>
                <img src={sub.image || '/images/stone-details-collage.jpg'} alt={sub.name} />
                <span className="admin-product-status published"><i />{sub.scope === 'stone' ? 'Common Stone' : 'Carving'}</span>
                <button type="button" aria-label={`Delete ${sub.name}`} title="Delete subcategory" onClick={(event) => { event.stopPropagation(); onDeleteSubcategory(sub) }}>×</button>
              </div>
              <div className="admin-product-body">
                <span className="admin-product-category">
                  {sub.scope === 'stone' ? 'Shared across stone categories' : 'Carving Work subcategory'}
                </span>
                <h2 style={{ cursor: 'pointer' }} onClick={() => setSubcategoryModal({ mode: 'edit', item: sub })}>{sub.name}</h2>
                <div className="admin-product-meta">
                  <span>{sub.intro ? 'Has intro' : 'No intro'}</span>
                  <div className="admin-product-actions">
                    <button type="button" className="is-edit" onClick={() => setSubcategoryModal({ mode: 'edit', item: sub })}>Edit</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {categoryModal && (
        <CategoryEditorModal
          key={categoryModal.item?.id ?? 'new-cat'}
          category={categoryModal.item}
          onClose={() => !savingMeta && setCategoryModal(null)}
          onSave={handleSaveCategory}
          saving={savingMeta}
        />
      )}

      {subcategoryModal && (
        <SubcategoryEditorModal
          key={subcategoryModal.item?.id ?? 'new-sub'}
          subcategory={subcategoryModal.item}
          mainCategories={mainCategories}
          onClose={() => !savingMeta && setSubcategoryModal(null)}
          onSave={handleSaveSubcategory}
          saving={savingMeta}
        />
      )}
    </>
  )
}

export function ContentPage({
  content,
  onChange,
  journey = [],
  onJourneyChange,
  spaceApplications = [],
  onSpaceChange,
  infrastructureUnits = [],
  onInfraChange,
  projects = [],
  onSaveProject,
  onDeleteProject,
  blogs = [],
  onSaveBlog,
  onDeleteBlog,
  teamMembers = [],
  onSaveTeamMember,
  onDeleteTeamMember,
  onSave,
  onSaveSpaceAndInfra,
  saving = false,
}) {
  const [tab, setTab] = useState('hero')

  function updateStat(index, field, value) {
    onJourneyChange(journey.map((stat, statIndex) => (statIndex === index ? { ...stat, [field]: value } : stat)))
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-overline">YOUR BRAND, YOUR STORY</span>
          <h1>Website content &amp; media</h1>
          <p>Manage homepage sections, projects gallery, blog posts, infrastructure, and team members.</p>
        </div>
        {tab === 'hero' && (
          <button className="admin-button admin-button-primary" type="button" disabled={saving} onClick={onSave}>
            {saving ? 'Saving...' : 'Save changes'} <AdminIcon name="check" size={16} />
          </button>
        )}
      </div>

      <div className="admin-tabs" role="tablist" style={{ marginBottom: '20px', flexWrap: 'wrap' }}>
        <button type="button" role="tab" aria-selected={tab === 'hero'} className={tab === 'hero' ? 'active' : ''} onClick={() => setTab('hero')}>Hero &amp; Numbers</button>
        <button type="button" role="tab" aria-selected={tab === 'space'} className={tab === 'space' ? 'active' : ''} onClick={() => setTab('space')}>Stone for Your Space</button>
        <button type="button" role="tab" aria-selected={tab === 'infra'} className={tab === 'infra' ? 'active' : ''} onClick={() => setTab('infra')}>Infrastructure</button>
        <button type="button" role="tab" aria-selected={tab === 'projects'} className={tab === 'projects' ? 'active' : ''} onClick={() => setTab('projects')}>Projects ({projects.length})</button>
        <button type="button" role="tab" aria-selected={tab === 'blog'} className={tab === 'blog' ? 'active' : ''} onClick={() => setTab('blog')}>Blog ({blogs.length})</button>
        <button type="button" role="tab" aria-selected={tab === 'team'} className={tab === 'team' ? 'active' : ''} onClick={() => setTab('team')}>Our Team ({teamMembers.length})</button>
      </div>

      {tab === 'hero' && (
        <>
          <div className="admin-content-editor"><section className="admin-card admin-edit-card"><div className="admin-card-heading"><div><h2>Homepage introduction</h2><p>Make it unmistakably yours.</p></div></div><label>Hero headline<input value={content.headline} onChange={(event) => onChange({ ...content, headline: event.target.value })} /></label><label>Introduction<textarea rows="4" value={content.intro} onChange={(event) => onChange({ ...content, intro: event.target.value })} /></label><div className="admin-editor-note"><span>✦</span><p>Thoughtful words help people connect with the craft and care behind your stone.</p></div></section><section className="admin-card admin-preview-card"><div className="admin-card-heading"><div><h2>Live preview</h2><p>Homepage · Above the fold</p></div><span className="admin-preview-live"><i /> PREVIEW</span></div><div className="admin-live-preview"><img src="/images/carved-sandstone-courtyard.jpg" alt="Carved sandstone courtyard" /><div><span>THE SOUL OF STONE</span><h3>{content.headline}</h3><p>{content.intro}</p><button type="button">Explore our collections →</button></div></div></section></div>
          <section className="admin-card admin-edit-card" style={{ marginTop: '20px' }}>
            <div className="admin-card-heading"><div><h2>Our journey in numbers</h2><p>Edit the 5 stat cards shown on the homepage.</p></div></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              {journey.map((stat, index) => (
                <fieldset className="admin-location-fieldset" key={index}>
                  <legend>{index === 0 ? 'Featured stat' : `Stat ${index + 1}`}</legend>
                  <label>Number<input required value={stat.value} placeholder="e.g. 250" onChange={(event) => updateStat(index, 'value', event.target.value)} /></label>
                  <label>Suffix<input value={stat.suffix} placeholder="e.g. + or %" onChange={(event) => updateStat(index, 'suffix', event.target.value)} /></label>
                  <label>Label<input required value={stat.label} placeholder="e.g. Clients served" onChange={(event) => updateStat(index, 'label', event.target.value)} /></label>
                  <label>Short detail<input value={stat.detail} placeholder="e.g. Across India" onChange={(event) => updateStat(index, 'detail', event.target.value)} /></label>
                </fieldset>
              ))}
            </div>
          </section>
        </>
      )}

      {tab === 'space' && (
        <SpaceAndInfraManager
          title="Stone for your space"
          subtitle='Upload images and edit cards for "A natural fit for every space."'
          items={spaceApplications}
          nameKey="title"
          onChange={onSpaceChange}
          onSave={onSaveSpaceAndInfra}
          saving={saving}
        />
      )}

      {tab === 'infra' && (
        <SpaceAndInfraManager
          title="Our Infrastructure"
          subtitle="Add, edit, or delete infrastructure images and unit descriptions."
          items={infrastructureUnits}
          nameKey="name"
          onChange={onInfraChange}
          onSave={onSaveSpaceAndInfra}
          saving={saving}
        />
      )}

      {tab === 'projects' && (
        <ProjectsManager
          projects={projects}
          onSaveProject={onSaveProject}
          onDeleteProject={onDeleteProject}
        />
      )}

      {tab === 'blog' && (
        <BlogManager
          blogs={blogs}
          onSaveBlog={onSaveBlog}
          onDeleteBlog={onDeleteBlog}
        />
      )}

      {tab === 'team' && (
        <TeamManager
          members={teamMembers}
          onSaveMember={onSaveTeamMember}
          onDeleteMember={onDeleteTeamMember}
        />
      )}
    </>
  )
}

export function SettingsPage({ user, siteSettings, notifications, onNotificationsChange, onSiteSettingsChange, onSaveSiteSettings, onSaveNotifications, saving = false, onToast }) {
  function updateLocation(index, field, value) {
    onSiteSettingsChange({ ...siteSettings, locations: siteSettings.locations.map((location, locationIndex) => locationIndex === index ? { ...location, [field]: value } : location) })
  }
  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">MAKE IT YOURS</span><h1>Settings</h1><p>Manage the contact details and locations shown on your website.</p></div></div>
      <div className="admin-settings-grid">
        <section className="admin-card admin-settings-card"><div className="admin-card-heading"><div><h2>Profile information</h2><p>Details for your admin account.</p></div></div><div className="admin-settings-profile"><span className="admin-user-avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>Administrator</small></div><button className="admin-button admin-button-quiet" type="button" onClick={() => onToast('Signed in via Cloudflare D1 session auth')}>Active</button></div><label>Email address<input value={user.email} readOnly /></label><label>Workspace<input value="Shri Sai Baba Stone Industries" readOnly /></label></section>
        <section className="admin-card admin-settings-card"><div className="admin-card-heading"><div><h2>Notifications</h2><p>Choose what you'd like to hear about.</p></div></div>{[['inquiry', 'New inquiries', 'Be notified when a customer reaches out.'], ['product', 'Product activity', 'Updates about your product catalog.'], ['weekly', 'Weekly summary', 'A short overview of your website activity.']].map(([key, title, desc]) => <label className="admin-toggle-row" key={key}><span><strong>{title}</strong><small>{desc}</small></span><input type="checkbox" checked={Boolean(notifications[key])} onChange={() => { const next = { ...notifications, [key]: !notifications[key] }; onNotificationsChange(next); onSaveNotifications(next) }} /></label>)}</section>
        <section className="admin-card admin-settings-card admin-contact-settings"><div className="admin-card-heading"><div><h2>Website contact & locations</h2><p>Saved details update the website header, contact page, and footer for all visitors.</p></div></div>
          <form onSubmit={(event) => { event.preventDefault(); onSaveSiteSettings() }}>
            <div className="admin-contact-fields"><label>Public contact email<input type="email" required value={siteSettings.contactEmail} onChange={(event) => onSiteSettingsChange({ ...siteSettings, contactEmail: event.target.value })} /></label><label>Primary phone<input type="tel" required value={siteSettings.primaryPhone} onChange={(event) => onSiteSettingsChange({ ...siteSettings, primaryPhone: event.target.value })} /></label><label>Secondary phone<input type="tel" required value={siteSettings.secondaryPhone} onChange={(event) => onSiteSettingsChange({ ...siteSettings, secondaryPhone: event.target.value })} /></label></div>
            <div className="admin-location-fields">{siteSettings.locations.map((location, index) => <fieldset className="admin-location-fieldset" key={location.type}><legend>{location.type}</legend><label>Location name<input required value={location.name} onChange={(event) => updateLocation(index, 'name', event.target.value)} /></label><label>Address<textarea required rows="2" value={location.address} onChange={(event) => updateLocation(index, 'address', event.target.value)} /></label><label>Google Maps URL<input type="url" required value={location.mapUrl} onChange={(event) => updateLocation(index, 'mapUrl', event.target.value)} /></label><a href={location.mapUrl} target="_blank" rel="noreferrer">Open current map link <AdminIcon name="arrow" size={13} /></a></fieldset>)}</div>
            <div className="admin-contact-save"><span>Saved directly to the database and reflected on the live website.</span><button className="admin-button admin-button-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save contact details'} <AdminIcon name="check" size={15} /></button></div>
          </form>
        </section>
      </div>
    </>
  )
}

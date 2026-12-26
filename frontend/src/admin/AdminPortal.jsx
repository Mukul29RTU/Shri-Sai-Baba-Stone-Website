import { useEffect, useMemo, useState } from 'react'
import './admin.css'
import { readSiteSettings, SITE_SETTINGS_STORAGE_KEY } from '../siteSettings.js'

const initialInquiries = [
  { id: 'ENQ-0248', name: 'Aarav Mehta', company: 'Studio A Architects', product: 'Dholpur Beige Sandstone', date: 'Today, 10:42 AM', status: 'New', initials: 'AM', color: 'peach' },
  { id: 'ENQ-0247', name: 'Priya Kapoor', company: 'Kapoor & Co.', product: 'Carved Door Mehrab', date: 'Today, 9:18 AM', status: 'In progress', initials: 'PK', color: 'lavender' },
  { id: 'ENQ-0246', name: 'Rohan Shah', company: 'Shah Buildworks', product: 'Agra Red Sandstone', date: 'Yesterday', status: 'New', initials: 'RS', color: 'blue' },
  { id: 'ENQ-0245', name: 'Ananya Rao', company: 'Independent', product: 'Stone Jali', date: 'Yesterday', status: 'Replied', initials: 'AR', color: 'green' },
]

const initialProducts = [
  { name: 'Agra Red Sandstone', category: 'Natural stone', status: 'Published', inquiries: 18, image: '/images/heritage-facade-evening.jpg' },
  { name: 'Dholpur Beige Sandstone', category: 'Natural stone', status: 'Published', inquiries: 24, image: '/images/sandstone-palace.jpg' },
  { name: 'Stone Jali', category: 'Architectural details', status: 'Published', inquiries: 12, image: '/images/jali-screen-pavilion.jpg' },
  { name: 'Carved Door Mehrab', category: 'Architectural details', status: 'Draft', inquiries: 7, image: '/images/carved-archway.jpg' },
]

const navItems = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'inquiries', label: 'Inquiries', icon: 'inbox', count: '8' },
  { id: 'products', label: 'Products', icon: 'box' },
  { id: 'content', label: 'Website content', icon: 'layout' },
]

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    inbox: <><path d="M4 4h16v16H4z" /><path d="M4 13h4l2 3h4l2-3h4" /></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8M12 13v9" /></>,
    layout: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M9 9v11" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" transform="translate(1 2) scale(.9)" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function readSession() {
  try {
    const saved = window.localStorage.getItem('ssb-admin-preview')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

function getAdminPage(pathname) {
  const page = pathname.replace(/\/+$/, '').split('/').pop()
  return ['login', 'signup', 'overview', 'inquiries', 'products', 'content', 'settings'].includes(page)
    ? page
    : 'overview'
}

function isDirectPreviewRoute() {
  return window.location.pathname.replace(/\/+$/, '') === '/admin/dashboard'
}

function AdminPortal() {
  const [user, setUser] = useState(() => readSession() || (isDirectPreviewRoute()
    ? { name: 'Admin Preview', email: 'preview@local' }
    : null))
  const [page, setPage] = useState(() => {
    const currentPage = getAdminPage(window.location.pathname)
    return !readSession() && currentPage !== 'signup' && !isDirectPreviewRoute() ? 'login' : currentPage
  })
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [inquiries, setInquiries] = useState(initialInquiries)
  const [products, setProducts] = useState(initialProducts)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All inquiries')
  const [productModal, setProductModal] = useState(false)
  const [content, setContent] = useState({ headline: 'Grounded in heritage. Made to endure.', intro: 'Dholpur stone and architectural details, shaped with care for spaces that feel like they have always belonged.' })
  const [siteSettings, setSiteSettings] = useState(readSiteSettings)

  useEffect(() => {
    const handlePopState = () => {
      setPage(getAdminPage(window.location.pathname))
      if (isDirectPreviewRoute() && !readSession()) {
        setUser({ name: 'Admin Preview', email: 'preview@local' })
      }
      setMenuOpen(false)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  function navigate(nextPage, path = `/admin/${nextPage}`) {
    window.history.pushState({}, '', path)
    setPage(nextPage)
    setMenuOpen(false)
  }

  function handleAuth(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const displayName = String(data.get('name') || '').trim() || email.split('@')[0]
    const nextUser = { name: displayName, email }
    window.localStorage.setItem('ssb-admin-preview', JSON.stringify(nextUser))
    setUser(nextUser)
    navigate('overview', '/admin')
    setToast('Welcome to your admin preview')
  }

  function logout() {
    window.localStorage.removeItem('ssb-admin-preview')
    setUser(null)
    navigate('login', '/admin/login')
  }

  function saveSiteSettings() {
    const mapLinksAreSafe = siteSettings.locations.every((location) => /^https?:\/\//i.test(location.mapUrl.trim()))
    if (!mapLinksAreSafe) {
      setToast('Map links must start with http:// or https://')
      return
    }

    try {
      window.localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(siteSettings))
      setToast('Contact details and map links updated on this browser')
    } catch (error) {
      console.error('Could not save the website contact settings.', error)
      setToast('Could not save contact settings. Check browser storage permissions.')
    }
  }

  const visibleInquiries = useMemo(() => inquiries.filter((item) => {
    const matchesSearch = `${item.name} ${item.company} ${item.product} ${item.id}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (statusFilter === 'All inquiries' || item.status === statusFilter)
  }), [inquiries, search, statusFilter])

  if (!user || page === 'login' || page === 'signup') {
    return <AuthScreen mode={page === 'signup' ? 'signup' : 'login'} onSubmit={handleAuth} onNavigate={navigate} />
  }

  function setInquiryStatus(id, status) {
    setInquiries((items) => items.map((item) => item.id === id ? { ...item, status } : item))
    setToast(`Inquiry marked ${status.toLowerCase()}`)
  }

  function addProduct(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setProducts((items) => [{ name: String(data.get('name')), category: String(data.get('category')), status: 'Draft', inquiries: 0, image: '/images/stone-details-collage.jpg' }, ...items])
    setProductModal(false)
    setToast('Product added as a draft')
  }

  const pageTitle = { overview: 'Overview', inquiries: 'Inquiries', products: 'Products', content: 'Website content', settings: 'Settings' }[page] || 'Overview'

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}>
        <a className="admin-brand" href="/admin" onClick={(event) => { event.preventDefault(); navigate('overview', '/admin') }}>
          <img src="/sai-baba-mark.svg" alt="" />
          <span><strong>SHRI SAI BABA</strong><small>STONE INDUSTRIES</small></span>
        </a>
        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map((item) => <button type="button" key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><Icon name={item.icon} /><span>{item.label}</span>{item.count && <small>{item.count}</small>}</button>)}
        </nav>
        <div className="admin-sidebar-label admin-tools-label">PREFERENCES</div>
        <nav className="admin-nav">
          <button type="button" className={page === 'settings' ? 'active' : ''} onClick={() => navigate('settings')}><Icon name="settings" /><span>Settings</span></button>
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-help-card"><span className="admin-help-icon">✦</span><strong>Need a hand?</strong><p>We're here to help you make the most of your workspace.</p><a href={`mailto:${siteSettings.contactEmail}`}>Contact support <Icon name="arrow" size={14} /></a></div>
          <div className="admin-user"><span className="admin-user-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="admin-user-details"><strong>{user.name}</strong><small>Administrator</small></span><button type="button" aria-label="Sign out" onClick={logout}><Icon name="logout" /></button></div>
        </div>
      </aside>
      {menuOpen && <button className="admin-mobile-scrim" aria-label="Close navigation" type="button" onClick={() => setMenuOpen(false)} />}
      <main className="admin-main">
        <header className="admin-topbar">
          <button className="admin-mobile-menu" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Icon name="menu" /></button>
          <div className="admin-breadcrumb"><span>Workspace</span><b>/</b><strong>{pageTitle}</strong></div>
          <div className="admin-top-actions">
            <a className="admin-view-site" href="/" target="_blank" rel="noreferrer">View website <Icon name="arrow" size={15} /></a>
            <button className="admin-icon-button" type="button" aria-label="Notifications" onClick={() => { navigate('inquiries'); setToast('You have 8 inquiries awaiting your attention') }}><Icon name="bell" /><i /></button>
            <span className="admin-top-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
          </div>
        </header>
        <div className="admin-content">
          <div className="admin-preview-note"><span>PREVIEW MODE</span> Contact settings save in this browser only; no backend or shared database is connected.</div>
          {page === 'overview' && <OverviewPage user={user} inquiries={inquiries} products={products} onNavigate={navigate} onStatusChange={setInquiryStatus} />}
          {page === 'inquiries' && <InquiriesPage inquiries={visibleInquiries} search={search} onSearch={setSearch} statusFilter={statusFilter} onFilter={setStatusFilter} onStatusChange={setInquiryStatus} />}
          {page === 'products' && <ProductsPage products={products} onAdd={() => setProductModal(true)} onToggle={(name) => { setProducts((items) => items.map((item) => item.name === name ? { ...item, status: item.status === 'Published' ? 'Draft' : 'Published' } : item)); setToast('Product visibility updated') }} />}
          {page === 'content' && <ContentPage content={content} onChange={setContent} onSave={() => setToast('Website content saved in this preview')} />}
          {page === 'settings' && <SettingsPage user={user} siteSettings={siteSettings} onSiteSettingsChange={setSiteSettings} onSaveSiteSettings={saveSiteSettings} onToast={setToast} />}
        </div>
      </main>
      {toast && <div className="admin-toast" role="status"><span><Icon name="check" size={16} /></span>{toast}<button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}><Icon name="close" size={15} /></button></div>}
      {productModal && <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setProductModal(false) }}><form className="admin-modal" onSubmit={addProduct}><div className="admin-modal-heading"><div><span className="admin-overline">PRODUCT CATALOG</span><h2>Add a product</h2></div><button type="button" aria-label="Close" onClick={() => setProductModal(false)}><Icon name="close" /></button></div><label>Product name<input name="name" placeholder="e.g. Bansi Pink Sandstone" required /></label><label>Category<select name="category"><option>Natural stone</option><option>Architectural details</option><option>CNC products</option></select></label><label>Short description<textarea name="description" placeholder="A few words about this product" rows="3" /></label><div className="admin-modal-actions"><button type="button" className="admin-button admin-button-quiet" onClick={() => setProductModal(false)}>Cancel</button><button className="admin-button admin-button-primary">Save as draft</button></div></form></div>}
    </div>
  )
}

function AuthScreen({ mode, onSubmit, onNavigate }) {
  const signup = mode === 'signup'
  return <main className="admin-auth">
    <section className="admin-auth-story">
      <a className="admin-brand admin-auth-brand" href="/"><img src="/sai-baba-mark.svg" alt="" /><span><strong>SHRI SAI BABA</strong><small>STONE INDUSTRIES</small></span></a>
      <div className="admin-auth-copy"><span className="admin-overline">THE STONE THAT TELLS A STORY</span><h1>Crafting your next<br /><em>chapter.</em></h1><p>A considered space to manage your collections, enquiries and the details that make your work yours.</p><div className="admin-auth-quote"><span>“</span><p>Rooted in Dholpur. Shaped for the world.</p><small>CRAFTED WITH CARE, SINCE 2010</small></div></div>
      <div className="admin-auth-foot"><span>© {new Date().getFullYear()} Shri Sai Baba Stone Industries</span><span>DHOLPUR, INDIA</span></div>
    </section>
    <section className="admin-auth-panel"><div className="admin-auth-form-wrap">
      <div className="admin-auth-mobile-brand"><img src="/sai-baba-mark.svg" alt="" /><span><strong>SHRI SAI BABA</strong><small>STONE INDUSTRIES</small></span></div>
      <span className="admin-overline">{signup ? 'CREATE YOUR WORKSPACE' : 'ADMIN WORKSPACE'}</span><h2>{signup ? <>A new beginning,<br /><em>beautifully made.</em></> : <>Welcome <em>back.</em></>}</h2><p className="admin-auth-subtitle">{signup ? 'Set up your preview workspace to get started.' : 'Sign in to manage your stone collections and enquiries.'}</p>
      <form className="admin-auth-form" onSubmit={onSubmit}>
        {signup && <label>Your name<div className="admin-input-wrap"><span>✧</span><input name="name" placeholder="Your full name" autoComplete="name" required /></div></label>}
        <label>Email address<div className="admin-input-wrap"><span>✉</span><input type="email" name="email" placeholder="you@company.com" autoComplete="email" required /></div></label>
        <label>Password<div className="admin-input-wrap"><span>⌑</span><input type="password" name="password" placeholder="At least 8 characters" minLength="8" autoComplete={signup ? 'new-password' : 'current-password'} required /></div></label>
        {!signup && <div className="admin-auth-inline"><label className="admin-checkbox"><input type="checkbox" /> <span>Remember me</span></label><button type="button" onClick={() => window.alert('Password reset will be available when authentication is connected.')}>Forgot password?</button></div>}
        <button className="admin-button admin-button-primary admin-auth-submit">{signup ? 'Create preview account' : 'Sign in to workspace'}<span>→</span></button>
      </form>
      <div className="admin-auth-switch">{signup ? 'Already have a workspace?' : 'New to the workspace?'} <button type="button" onClick={() => onNavigate(signup ? 'login' : 'signup', signup ? '/admin/login' : '/admin/signup')}>{signup ? 'Sign in' : 'Create an account'}</button></div>
      <p className="admin-auth-disclaimer">Preview only · No account is created and no data is sent to a server.</p>
    </div></section>
  </main>
}

function OverviewPage({ user, inquiries, products, onNavigate, onStatusChange }) {
  const newCount = inquiries.filter((item) => item.status === 'New').length
  return <>
    <div className="admin-page-heading"><div><span className="admin-overline">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}</span><h1>Good morning, {user.name.split(' ')[0]} <span>✦</span></h1><p>Here's what's happening with your business today.</p></div><button className="admin-button admin-button-primary" type="button" onClick={() => onNavigate('products')}><Icon name="plus" size={16} /> Manage products</button></div>
    <div className="admin-stats-grid">
      <StatCard label="Total inquiries" value="248" detail="+12.8% from last month" trend="up" icon="inbox" />
      <StatCard label="New inquiries" value={String(newCount + 6).padStart(2, '0')} detail="Needs your attention" icon="bell" accent />
      <StatCard label="Published products" value={String(products.filter((product) => product.status === 'Published').length + 8).padStart(2, '0')} detail="Across 4 collections" icon="box" />
      <StatCard label="Website visits" value="1,284" detail="+8.2% from last month" trend="up" icon="layout" />
    </div>
    <section className="admin-card admin-recent-card"><div className="admin-card-heading"><div><h2>Recent inquiries</h2><p>Stay close to every new project.</p></div><button className="admin-text-action" type="button" onClick={() => onNavigate('inquiries')}>View all inquiries <span>→</span></button></div><InquiryTable inquiries={inquiries.slice(0, 4)} onStatusChange={onStatusChange} compact /></section>
    <div className="admin-dashboard-grid">
      <section className="admin-card admin-activity-card"><div className="admin-card-heading"><div><h2>Enquiry activity</h2><p>Interest over the past 30 days</p></div><select aria-label="Activity date range" defaultValue="30 days"><option>30 days</option><option>7 days</option><option>12 months</option></select></div><div className="admin-chart-summary"><strong>86</strong><span><b>↑ 12.8%</b> vs. previous month</span></div><div className="admin-chart"><div className="admin-chart-y"><span>40</span><span>30</span><span>20</span><span>10</span><span>0</span></div><svg viewBox="0 0 640 190" preserveAspectRatio="none" role="img" aria-label="Inquiry activity trending upward over 30 days"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#64717c" stopOpacity=".16" /><stop offset="100%" stopColor="#64717c" stopOpacity="0" /></linearGradient></defs><path className="admin-chart-area" d="M0 150 C35 138 38 145 66 132 S101 120 132 130 S165 106 198 114 S231 128 264 96 S297 111 330 90 S363 99 396 72 S429 95 462 74 S495 84 528 52 S561 68 594 35 S621 40 640 21 V190 H0Z" /><path className="admin-chart-line" d="M0 150 C35 138 38 145 66 132 S101 120 132 130 S165 106 198 114 S231 128 264 96 S297 111 330 90 S363 99 396 72 S429 95 462 74 S495 84 528 52 S561 68 594 35 S621 40 640 21" /></svg><div className="admin-chart-x"><span>Dec 1</span><span>Dec 7</span><span>Dec 14</span><span>Dec 21</span><span>Dec 27</span></div></div></section>
      <section className="admin-card admin-quick-card"><div className="admin-card-heading"><div><h2>Quick actions</h2><p>Common tasks, one click away</p></div></div><button type="button" onClick={() => onNavigate('products')}><span className="admin-quick-icon peach"><Icon name="box" /></span><span><strong>Manage products</strong><small>Update your collections</small></span><b>↗</b></button><button type="button" onClick={() => onNavigate('content')}><span className="admin-quick-icon gold"><Icon name="layout" /></span><span><strong>Edit website content</strong><small>Keep your story current</small></span><b>↗</b></button><button type="button" onClick={() => onNavigate('inquiries')}><span className="admin-quick-icon sage"><Icon name="inbox" /></span><span><strong>View all inquiries</strong><small>{newCount + 6} waiting for a reply</small></span><b>↗</b></button><div className="admin-site-status"><span className="admin-status-dot" /><span><strong>Your website is live</strong><small>saibabastone.com</small></span><a href="/" target="_blank" rel="noreferrer" aria-label="Open website"><Icon name="arrow" size={16} /></a></div></section>
    </div>
  </>
}

function StatCard({ label, value, detail, trend, icon, accent }) {
  return <article className={`admin-stat-card${accent ? ' is-accent' : ''}`}><div className="admin-stat-top"><span>{label}</span><span className="admin-stat-icon"><Icon name={icon} size={17} /></span></div><strong>{value}</strong><div className="admin-stat-detail">{trend && <b>{trend === 'up' ? '↗' : '↘'}</b>}{detail}</div></article>
}

function InquiriesPage({ inquiries, search, onSearch, statusFilter, onFilter, onStatusChange }) {
  return <><div className="admin-page-heading"><div><span className="admin-overline">YOUR CUSTOMERS</span><h1>Inquiries</h1><p>Every great project starts with a conversation.</p></div></div><section className="admin-card admin-table-card"><div className="admin-table-toolbar"><label className="admin-search"><Icon name="search" size={17} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search inquiries..." /></label><select value={statusFilter} onChange={(event) => onFilter(event.target.value)} aria-label="Filter inquiries by status"><option>All inquiries</option><option>New</option><option>In progress</option><option>Replied</option></select></div>{inquiries.length ? <InquiryTable inquiries={inquiries} onStatusChange={onStatusChange} /> : <div className="admin-empty"><span>⌕</span><strong>No inquiries found</strong><p>Try changing your search or status filter.</p></div>}</section></>
}

function InquiryTable({ inquiries, onStatusChange, compact = false }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>CONTACT</th><th>INTERESTED IN</th><th>RECEIVED</th><th>STATUS</th><th aria-label="Actions" /></tr></thead><tbody>{inquiries.map((item) => <tr key={item.id}><td><div className="admin-contact-cell"><span className={`admin-contact-avatar ${item.color}`}>{item.initials}</span><span><strong>{item.name}</strong><small>{item.company}</small></span></div></td><td><span className="admin-inquiry-product">{item.product}</span><small className="admin-inquiry-id">{item.id}</small></td><td className="admin-received">{item.date}</td><td><select className={`admin-status-select status-${item.status.toLowerCase().replace(' ', '-')}`} value={item.status} aria-label={`Status for ${item.name}`} onChange={(event) => onStatusChange(item.id, event.target.value)}><option>New</option><option>In progress</option><option>Replied</option></select></td><td><button className="admin-row-action" type="button" aria-label={`More actions for ${item.name}`} onClick={() => onStatusChange(item.id, item.status === 'New' ? 'In progress' : 'Replied')}>···</button></td></tr>)}</tbody></table>{compact && <div className="admin-table-foot">Showing {inquiries.length} of 248 inquiries <span>Sample data</span></div>}</div>
}

function ProductsPage({ products, onAdd, onToggle }) {
  return <><div className="admin-page-heading"><div><span className="admin-overline">YOUR COLLECTIONS</span><h1>Products</h1><p>Present your stone and craftsmanship to the world.</p></div><button className="admin-button admin-button-primary" type="button" onClick={onAdd}><Icon name="plus" size={16} /> Add product</button></div><div className="admin-products-grid">{products.map((product, index) => <article className="admin-product-card" key={`${product.name}-${index}`}><div className="admin-product-image"><img src={product.image} alt="" /><span className={`admin-product-status ${product.status.toLowerCase()}`}><i />{product.status}</span><button type="button" aria-label={`Change ${product.name} visibility`} onClick={() => onToggle(product.name)}>···</button></div><div className="admin-product-body"><span className="admin-product-category">{product.category}</span><h2>{product.name}</h2><div className="admin-product-meta"><span>{product.inquiries} inquiries</span><button type="button" onClick={() => onToggle(product.name)}>{product.status === 'Published' ? 'Unpublish' : 'Publish'}</button></div></div></article>)}</div></>
}

function ContentPage({ content, onChange, onSave }) {
  return <><div className="admin-page-heading"><div><span className="admin-overline">YOUR BRAND, YOUR STORY</span><h1>Website content</h1><p>Shape the first impression visitors get from your website.</p></div><button className="admin-button admin-button-primary" type="button" onClick={onSave}>Save changes <Icon name="check" size={16} /></button></div><div className="admin-content-editor"><section className="admin-card admin-edit-card"><div className="admin-card-heading"><div><h2>Homepage introduction</h2><p>Make it unmistakably yours.</p></div></div><label>Hero headline<input value={content.headline} onChange={(event) => onChange({ ...content, headline: event.target.value })} /></label><label>Introduction<textarea rows="4" value={content.intro} onChange={(event) => onChange({ ...content, intro: event.target.value })} /></label><div className="admin-editor-note"><span>✦</span><p>Thoughtful words help people connect with the craft and care behind your stone.</p></div></section><section className="admin-card admin-preview-card"><div className="admin-card-heading"><div><h2>Live preview</h2><p>Homepage · Above the fold</p></div><span className="admin-preview-live"><i /> PREVIEW</span></div><div className="admin-live-preview"><img src="/images/carved-sandstone-courtyard.jpg" alt="Carved sandstone courtyard" /><div><span>THE SOUL OF STONE</span><h3>{content.headline}</h3><p>{content.intro}</p><button type="button">Explore our collections →</button></div></div></section></div></>
}

function SettingsPage({ user, siteSettings, onSiteSettingsChange, onSaveSiteSettings, onToast }) {
  const [alerts, setAlerts] = useState({ inquiry: true, product: false, weekly: true })

  function updateLocation(index, field, value) {
    onSiteSettingsChange({
      ...siteSettings,
      locations: siteSettings.locations.map((location, locationIndex) => (
        locationIndex === index ? { ...location, [field]: value } : location
      )),
    })
  }

  return <>
    <div className="admin-page-heading">
      <div><span className="admin-overline">MAKE IT YOURS</span><h1>Settings</h1><p>Manage the contact details and locations shown on your website.</p></div>
    </div>
    <div className="admin-settings-grid">
      <section className="admin-card admin-settings-card">
        <div className="admin-card-heading"><div><h2>Profile information</h2><p>Details for your admin account.</p></div></div>
        <div className="admin-settings-profile">
          <span className="admin-user-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
          <div><strong>{user.name}</strong><small>Administrator</small></div>
          <button className="admin-button admin-button-quiet" type="button" onClick={() => onToast('Profile editing will be available when authentication is connected')}>Edit profile</button>
        </div>
        <label>Email address<input value={user.email} readOnly /></label>
        <label>Workspace<input value="Shri Sai Baba Stone Industries" readOnly /></label>
      </section>
      <section className="admin-card admin-settings-card">
        <div className="admin-card-heading"><div><h2>Notifications</h2><p>Choose what you'd like to hear about.</p></div></div>
        {[
          ['inquiry', 'New inquiries', 'Be notified when a customer reaches out.'],
          ['product', 'Product activity', 'Updates about your product catalog.'],
          ['weekly', 'Weekly summary', 'A short overview of your website activity.'],
        ].map(([key, title, desc]) => (
          <label className="admin-toggle-row" key={key}>
            <span><strong>{title}</strong><small>{desc}</small></span>
            <input type="checkbox" checked={alerts[key]} onChange={() => setAlerts({ ...alerts, [key]: !alerts[key] })} />
          </label>
        ))}
      </section>
      <section className="admin-card admin-settings-card admin-contact-settings">
        <div className="admin-card-heading">
          <div><h2>Website contact & locations</h2><p>Saved details update the website header, contact page, footer, and enquiry email link.</p></div>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); onSaveSiteSettings() }}>
          <div className="admin-contact-fields">
          <label>Public contact email
            <input type="email" required value={siteSettings.contactEmail} onChange={(event) => onSiteSettingsChange({ ...siteSettings, contactEmail: event.target.value })} />
          </label>
          <label>Primary phone
            <input type="tel" required value={siteSettings.primaryPhone} onChange={(event) => onSiteSettingsChange({ ...siteSettings, primaryPhone: event.target.value })} />
          </label>
          <label>Secondary phone
            <input type="tel" required value={siteSettings.secondaryPhone} onChange={(event) => onSiteSettingsChange({ ...siteSettings, secondaryPhone: event.target.value })} />
          </label>
          </div>
          <div className="admin-location-fields">
          {siteSettings.locations.map((location, index) => (
            <fieldset className="admin-location-fieldset" key={location.type}>
              <legend>{location.type}</legend>
              <label>Location name
                <input required value={location.name} onChange={(event) => updateLocation(index, 'name', event.target.value)} />
              </label>
              <label>Address
                <textarea required rows="2" value={location.address} onChange={(event) => updateLocation(index, 'address', event.target.value)} />
              </label>
              <label>Google Maps URL
                <input type="url" required value={location.mapUrl} onChange={(event) => updateLocation(index, 'mapUrl', event.target.value)} />
              </label>
              <a href={location.mapUrl} target="_blank" rel="noreferrer">Open current map link <Icon name="arrow" size={13} /></a>
            </fieldset>
          ))}
          </div>
          <div className="admin-contact-save">
            <span>Saved in this browser preview. Changes appear on the public pages after saving.</span>
            <button className="admin-button admin-button-primary" type="submit">Save contact details <Icon name="check" size={15} /></button>
          </div>
        </form>
      </section>
    </div>
  </>
}

export default AdminPortal

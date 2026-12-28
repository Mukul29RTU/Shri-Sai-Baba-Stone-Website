import { useEffect, useMemo, useState } from 'react'
import './admin.css'
import AdminShell from './AdminShell.jsx'
import AuthScreen from './AuthScreen.jsx'
import { ContentPage, InquiriesPage, OverviewPage, ProductsPage, SettingsPage } from './AdminPages.jsx'
import { initialInquiries, initialProducts } from './adminData.js'
import { readSiteSettings, SITE_SETTINGS_STORAGE_KEY } from '../siteSettings.js'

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
  return ['login', 'signup', 'overview', 'inquiries', 'products', 'content', 'settings'].includes(page) ? page : 'overview'
}

function isDirectPreviewRoute() {
  return window.location.pathname.replace(/\/+$/, '') === '/admin/dashboard'
}

export default function AdminPortal() {
  const [user, setUser] = useState(() => readSession() || (isDirectPreviewRoute() ? { name: 'Admin Preview', email: 'preview@local' } : null))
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
      if (isDirectPreviewRoute() && !readSession()) setUser({ name: 'Admin Preview', email: 'preview@local' })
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
    if (!siteSettings.locations.every((location) => /^https?:\/\//i.test(location.mapUrl.trim()))) {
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
    <AdminShell user={user} page={page} menuOpen={menuOpen} setMenuOpen={setMenuOpen} siteSettings={siteSettings} navigate={navigate} logout={logout} toast={toast} setToast={setToast} pageTitle={pageTitle} productModal={productModal} setProductModal={setProductModal} addProduct={addProduct}>
      {page === 'overview' && <OverviewPage user={user} inquiries={inquiries} products={products} onNavigate={navigate} onStatusChange={setInquiryStatus} />}
      {page === 'inquiries' && <InquiriesPage inquiries={visibleInquiries} search={search} onSearch={setSearch} statusFilter={statusFilter} onFilter={setStatusFilter} onStatusChange={setInquiryStatus} />}
      {page === 'products' && <ProductsPage products={products} onAdd={() => setProductModal(true)} onToggle={(name) => { setProducts((items) => items.map((item) => item.name === name ? { ...item, status: item.status === 'Published' ? 'Draft' : 'Published' } : item)); setToast('Product visibility updated') }} />}
      {page === 'content' && <ContentPage content={content} onChange={setContent} onSave={() => setToast('Website content saved in this preview')} />}
      {page === 'settings' && <SettingsPage user={user} siteSettings={siteSettings} onSiteSettingsChange={setSiteSettings} onSaveSiteSettings={saveSiteSettings} onToast={setToast} />}
    </AdminShell>
  )
}

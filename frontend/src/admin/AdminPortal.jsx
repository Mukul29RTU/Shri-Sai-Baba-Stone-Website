import { useCallback, useEffect, useMemo, useState } from 'react'
import './admin.css'
import AdminShell from './AdminShell.jsx'
import AuthScreen from './AuthScreen.jsx'
import { ContentPage, InquiriesPage, OverviewPage, ProductsPage, SettingsPage } from './AdminPages.jsx'
import {
  authLogin,
  authLogout,
  authMe,
  authSignup,
  createAdminBlog,
  createAdminCategory,
  createAdminProduct,
  createAdminProject,
  createAdminSubcategory,
  createAdminTeamMember,
  deleteAdminBlog,
  deleteAdminCategory,
  deleteAdminInquiry,
  deleteAdminProduct,
  deleteAdminProject,
  deleteAdminSubcategory,
  deleteAdminTeamMember,
  getAdminBlogs,
  getAdminCategories,
  getAdminInquiries,
  getAdminOverview,
  getAdminProducts,
  getAdminProjects,
  getAdminSettings,
  getAdminSubcategories,
  getAdminTeam,
  updateAdminBlog,
  updateAdminCategory,
  updateAdminInquiry,
  updateAdminProduct,
  updateAdminProject,
  updateAdminSettings,
  updateAdminSubcategory,
  updateAdminTeamMember,
} from '../services/api.js'
import { readSiteSettings, SITE_SETTINGS_STORAGE_KEY } from '../siteSettings.js'

function getAdminPage(pathname) {
  const page = pathname.replace(/\/+$/, '').split('/').pop()
  return ['login', 'signup', 'overview', 'inquiries', 'products', 'content', 'settings'].includes(page) ? page : 'overview'
}

const DEFAULT_CONTENT = {
  headline: 'Grounded in heritage. Made to endure.',
  intro: 'Dholpur stone and architectural details, shaped with care for spaces that feel like they have always belonged.',
}

const DEFAULT_JOURNEY = [
  { value: '15', suffix: '+', label: 'Years of experience', detail: 'Established in 2010' },
  { value: 'XX', suffix: '+', label: 'Clients served', detail: 'Across projects and locations' },
  { value: 'XX', suffix: '%', label: 'Client satisfaction', detail: 'Replace with verified rate' },
  { value: 'XX', suffix: '+', label: 'Production', detail: 'Add capacity and unit' },
  { value: 'XX', suffix: '+', label: 'Skilled workforce', detail: 'Craftsmanship in every detail' },
]

const DEFAULT_NOTIFICATIONS = { inquiry: true, product: false, weekly: true }

function sortTeamMembers(members) {
  return [...members].sort((first, second) =>
    (Number(first.sortOrder ?? first.sort_order) || 0) -
      (Number(second.sortOrder ?? second.sort_order) || 0) ||
      Number(first.id) - Number(second.id),
  )
}

export default function AdminPortal() {
  const [user, setUser] = useState(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [authError, setAuthError] = useState('')
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [page, setPage] = useState(() => {
    const current = getAdminPage(window.location.pathname)
    return current === 'signup' ? 'signup' : current
  })
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [offlineNotice, setOfflineNotice] = useState('')
  const [overview, setOverview] = useState(null)
  const [activityDays, setActivityDays] = useState(30)
  const [inquiries, setInquiries] = useState([])
  const [products, setProducts] = useState([])
  const [mainCategories, setMainCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [projects, setProjects] = useState([])
  const [blogs, setBlogs] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [spaceApplications, setSpaceApplications] = useState([])
  const [infrastructureUnits, setInfrastructureUnits] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All inquiries')
  const [productModal, setProductModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [savingProduct, setSavingProduct] = useState(false)
  const [savingContent, setSavingContent] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  const [content, setContent] = useState(DEFAULT_CONTENT)
  const [journey, setJourney] = useState(DEFAULT_JOURNEY)
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS)
  const [siteSettings, setSiteSettings] = useState(readSiteSettings)

  const navigate = useCallback((nextPage, path = `/admin/${nextPage}`) => {
    window.history.pushState({}, '', path)
    setPage(nextPage)
    setAuthError('')
    setMenuOpen(false)
  }, [])

  const loadWorkspace = useCallback(async (days = 30) => {
    try {
      const [
        overviewRes,
        inquiriesRes,
        productsRes,
        categoriesRes,
        subcategoriesRes,
        projectsRes,
        blogsRes,
        teamRes,
        settingsRes,
      ] = await Promise.all([
        getAdminOverview(days),
        getAdminInquiries(),
        getAdminProducts(),
        getAdminCategories(),
        getAdminSubcategories(),
        getAdminProjects(),
        getAdminBlogs(),
        getAdminTeam(),
        getAdminSettings(),
      ])
      setOverview(overviewRes)
      setInquiries(inquiriesRes?.inquiries ?? [])
      setProducts(productsRes?.products ?? [])
      setMainCategories(categoriesRes?.categories ?? [])
      setSubcategories(subcategoriesRes?.subcategories ?? [])
      setProjects(projectsRes?.projects ?? [])
      setBlogs(blogsRes?.blogs ?? [])
      setTeamMembers(sortTeamMembers(teamRes?.members ?? []))
      if (settingsRes?.contact) {
        setSiteSettings(settingsRes.contact)
        try {
          window.localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(settingsRes.contact))
        } catch {
          // Ignore storage errors
        }
      }
      if (settingsRes?.content) setContent(settingsRes.content)
      if (Array.isArray(settingsRes?.journey) && settingsRes.journey.length > 0) setJourney(settingsRes.journey)
      if (Array.isArray(settingsRes?.spaceApplications)) setSpaceApplications(settingsRes.spaceApplications)
      if (Array.isArray(settingsRes?.infrastructureUnits)) setInfrastructureUnits(settingsRes.infrastructureUnits)
      if (settingsRes?.notifications) setNotifications(settingsRes.notifications)
      setOfflineNotice('')
    } catch (error) {
      if (error.status === 401) {
        setUser(null)
        navigate('login', '/admin/login')
        return
      }
      setOfflineNotice(error.message || 'Could not reach the backend API.')
    }
  }, [navigate])

  useEffect(() => {
    const handlePopState = () => {
      setPage(getAdminPage(window.location.pathname))
      setMenuOpen(false)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    let active = true
    authMe()
      .then((res) => {
        if (!active) return
        setUser(res.user)
        setPage((current) => (current === 'login' || current === 'signup' ? 'overview' : current))
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setPage((current) => (current === 'signup' ? 'signup' : 'login'))
      })
      .finally(() => {
        if (active) setAuthChecking(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (user) {
      loadWorkspace(activityDays)
    }
  }, [user, activityDays, loadWorkspace])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  async function handleAuth(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    const password = String(data.get('password') || '')
    const name = String(data.get('name') || '').trim()

    setAuthSubmitting(true)
    setAuthError('')
    try {
      const res = page === 'signup'
        ? await authSignup({ name, email, password })
        : await authLogin({ email, password })
      setUser(res.user)
      navigate('overview', '/admin')
      setToast(`Welcome back, ${res.user.name.split(' ')[0]}`)
    } catch (error) {
      setAuthError(error.message || 'Authentication failed. Check that the backend API is running.')
    } finally {
      setAuthSubmitting(false)
    }
  }

  async function logout() {
    try {
      await authLogout()
    } catch {
      // Ignore logout failure and clear local UI state
    }
    setUser(null)
    setOverview(null)
    navigate('login', '/admin/login')
  }

  async function setInquiryStatus(id, status) {
    try {
      const res = await updateAdminInquiry(id, { status })
      if (res?.inquiry) {
        setInquiries((items) => items.map((item) => (item.id === id ? res.inquiry : item)))
        getAdminOverview(activityDays).then(setOverview).catch(() => {})
      }
      setToast(`Inquiry marked ${status.toLowerCase()}`)
    } catch (error) {
      setToast(error.message || 'Could not update inquiry status')
    }
  }

  async function handleDeleteInquiry(id) {
    if (!window.confirm(`Delete inquiry ${id}?`)) return
    try {
      await deleteAdminInquiry(id)
      setInquiries((items) => items.filter((item) => item.id !== id))
      getAdminOverview(activityDays).then(setOverview).catch(() => {})
      setToast(`Inquiry ${id} deleted`)
    } catch (error) {
      setToast(error.message || 'Could not delete inquiry')
    }
  }

  function openAddProductModal() {
    setEditingProduct(null)
    setProductModal(true)
  }

  function openEditProductModal(product) {
    setEditingProduct(product)
    setProductModal(true)
  }

  function closeProductModal() {
    setProductModal(false)
    setEditingProduct(null)
  }

  async function saveProduct(payload, productId) {
    setSavingProduct(true)
    try {
      if (productId) {
        const res = await updateAdminProduct(productId, payload)
        if (res?.product) {
          setProducts((items) => items.map((item) => (item.id === productId ? res.product : item)))
          getAdminOverview(activityDays).then(setOverview).catch(() => {})
        }
        setToast('Product updated successfully')
      } else {
        const res = await createAdminProduct(payload)
        if (res?.product) {
          setProducts((items) => [res.product, ...items])
          getAdminOverview(activityDays).then(setOverview).catch(() => {})
        }
        setToast('Product created successfully')
      }
      closeProductModal()
    } finally {
      setSavingProduct(false)
    }
  }

  async function toggleProduct(product) {
    const nextStatus = product.status === 'Published' ? 'Draft' : 'Published'
    try {
      const res = await updateAdminProduct(product.id, { status: nextStatus })
      if (res?.product) {
        setProducts((items) => items.map((item) => (item.id === product.id ? res.product : item)))
        getAdminOverview(activityDays).then(setOverview).catch(() => {})
      }
      setToast(`Product ${nextStatus === 'Published' ? 'published' : 'moved to draft'}`)
    } catch (error) {
      setToast(error.message || 'Could not update product visibility')
    }
  }

  async function handleDeleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    try {
      await deleteAdminProduct(product.id)
      setProducts((items) => items.filter((item) => item.id !== product.id))
      getAdminOverview(activityDays).then(setOverview).catch(() => {})
      setToast(`${product.name} deleted`)
    } catch (error) {
      setToast(error.message || 'Could not delete product')
    }
  }

  async function saveCategory(payload, categoryId) {
    if (categoryId) {
      const res = await updateAdminCategory(categoryId, payload)
      if (res?.category) {
        setMainCategories((items) => items.map((item) => (item.id === categoryId ? res.category : item)))
      }
      setToast('Main category updated')
    } else {
      const res = await createAdminCategory(payload)
      if (res?.category) {
        setMainCategories((items) => [...items, res.category])
      }
      setToast('Main category created')
    }
  }

  async function handleDeleteCategory(category) {
    if (!window.confirm(`Delete main category "${category.name}"?`)) return
    try {
      await deleteAdminCategory(category.id)
      setMainCategories((items) => items.filter((item) => item.id !== category.id))
      setToast(`${category.name} deleted`)
    } catch (error) {
      setToast(error.message || 'Could not delete main category')
    }
  }

  async function saveSubcategory(payload, subcategoryId) {
    if (subcategoryId) {
      const res = await updateAdminSubcategory(subcategoryId, payload)
      if (res?.subcategory) {
        setSubcategories((items) => items.map((item) => (item.id === subcategoryId ? res.subcategory : item)))
      }
      setToast('Subcategory updated')
    } else {
      const res = await createAdminSubcategory(payload)
      if (res?.subcategory) {
        setSubcategories((items) => [...items, res.subcategory])
      }
      setToast('Subcategory created')
    }
  }

  async function handleDeleteSubcategory(subcategory) {
    if (!window.confirm(`Delete subcategory "${subcategory.name}"?`)) return
    try {
      await deleteAdminSubcategory(subcategory.id)
      setSubcategories((items) => items.filter((item) => item.id !== subcategory.id))
      setToast(`${subcategory.name} deleted`)
    } catch (error) {
      setToast(error.message || 'Could not delete subcategory')
    }
  }

  async function saveContent() {
    setSavingContent(true)
    try {
      const res = await updateAdminSettings({ content, journey })
      if (res?.content) setContent(res.content)
      if (Array.isArray(res?.journey)) setJourney(res.journey)
      setToast('Website content & journey numbers saved')
    } catch (error) {
      setToast(error.message || 'Could not save website content')
    } finally {
      setSavingContent(false)
    }
  }

  async function saveSpaceAndInfra() {
    setSavingContent(true)
    try {
      const res = await updateAdminSettings({ spaceApplications, infrastructureUnits })
      if (Array.isArray(res?.spaceApplications)) setSpaceApplications(res.spaceApplications)
      if (Array.isArray(res?.infrastructureUnits)) setInfrastructureUnits(res.infrastructureUnits)
      setToast('Space & Infrastructure sections saved')
    } catch (error) {
      setToast(error.message || 'Could not save sections')
    } finally {
      setSavingContent(false)
    }
  }

  async function saveProject(payload, projectId) {
    if (projectId) {
      const res = await updateAdminProject(projectId, payload)
      if (res?.project) setProjects((items) => items.map((item) => (item.id === projectId ? res.project : item)))
      setToast('Project image updated')
    } else {
      const res = await createAdminProject(payload)
      if (res?.project) setProjects((items) => [res.project, ...items])
      setToast('Project image added')
    }
  }

  async function handleDeleteProject(project) {
    if (!window.confirm('Delete this project image?')) return
    try {
      await deleteAdminProject(project.id)
      setProjects((items) => items.filter((item) => item.id !== project.id))
      setToast('Project image deleted')
    } catch (error) {
      setToast(error.message || 'Could not delete project image')
    }
  }

  async function saveBlog(payload, blogId) {
    if (blogId) {
      const res = await updateAdminBlog(blogId, payload)
      if (res?.blog) setBlogs((items) => items.map((item) => (item.id === blogId ? res.blog : item)))
      setToast('Blog post updated')
    } else {
      const res = await createAdminBlog(payload)
      if (res?.blog) setBlogs((items) => [res.blog, ...items])
      setToast('Blog post created')
    }
  }

  async function handleDeleteBlog(post) {
    if (!window.confirm(`Delete "${post.title}"?`)) return
    try {
      await deleteAdminBlog(post.id)
      setBlogs((items) => items.filter((item) => item.id !== post.id))
      setToast('Blog post deleted')
    } catch (error) {
      setToast(error.message || 'Could not delete blog post')
    }
  }

  async function saveTeamMember(payload, memberId) {
    if (memberId) {
      const res = await updateAdminTeamMember(memberId, payload)
      if (res?.member) setTeamMembers((items) => sortTeamMembers(items.map((item) => (item.id === memberId ? res.member : item))))
      setToast('Team member updated')
    } else {
      const res = await createAdminTeamMember(payload)
      if (res?.member) setTeamMembers((items) => sortTeamMembers([...items, res.member]))
      setToast('Team member added')
    }
  }

  async function handleDeleteTeamMember(member) {
    if (!window.confirm(`Delete "${member.name}" from team?`)) return
    try {
      await deleteAdminTeamMember(member.id)
      setTeamMembers((items) => items.filter((item) => item.id !== member.id))
      setToast('Team member deleted')
    } catch (error) {
      setToast(error.message || 'Could not delete team member')
    }
  }

  async function saveSiteSettings() {
    if (!siteSettings.locations.every((location) => /^https?:\/\//i.test(location.mapUrl.trim()))) {
      setToast('Map links must start with http:// or https://')
      return
    }
    setSavingSettings(true)
    try {
      const res = await updateAdminSettings({ contact: siteSettings })
      if (res?.contact) {
        setSiteSettings(res.contact)
        try {
          window.localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(res.contact))
        } catch {
          // Ignore storage errors
        }
      }
      setToast('Contact details and map links saved')
    } catch (error) {
      setToast(error.message || 'Could not save contact settings')
    } finally {
      setSavingSettings(false)
    }
  }

  async function saveNotifications(next) {
    try {
      const res = await updateAdminSettings({ notifications: next })
      if (res?.notifications) setNotifications(res.notifications)
      setToast('Notification preferences updated')
    } catch (error) {
      setToast(error.message || 'Could not update notifications')
    }
  }

  const visibleInquiries = useMemo(() => inquiries.filter((item) => {
    const matchesSearch = `${item.name} ${item.company} ${item.product} ${item.id}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (statusFilter === 'All inquiries' || item.status === statusFilter)
  }), [inquiries, search, statusFilter])

  const newInquiriesCount = overview?.stats?.newInquiries ?? inquiries.filter((item) => item.status === 'New').length

  if (authChecking) {
    return <main className="admin-auth" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}><p>Loading admin workspace...</p></main>
  }

  if (!user || page === 'login' || page === 'signup') {
    return <AuthScreen mode={page === 'signup' ? 'signup' : 'login'} onSubmit={handleAuth} onNavigate={navigate} error={authError} submitting={authSubmitting} />
  }

  const pageTitle = { overview: 'Overview', inquiries: 'Inquiries', products: 'Products', content: 'Website content', settings: 'Settings' }[page] || 'Overview'

  return (
    <AdminShell user={user} page={page} menuOpen={menuOpen} setMenuOpen={setMenuOpen} siteSettings={siteSettings} navigate={navigate} logout={logout} toast={toast} setToast={setToast} pageTitle={pageTitle} productModal={productModal} editingProduct={editingProduct} mainCategories={mainCategories} subcategories={subcategories} closeProductModal={closeProductModal} saveProduct={saveProduct} savingProduct={savingProduct} newInquiriesCount={newInquiriesCount} offlineNotice={offlineNotice}>
      {page === 'overview' && <OverviewPage user={user} overview={overview} inquiries={inquiries} products={products} activityDays={activityDays} onActivityDaysChange={setActivityDays} onNavigate={navigate} onStatusChange={setInquiryStatus} />}
      {page === 'inquiries' && <InquiriesPage inquiries={visibleInquiries} search={search} onSearch={setSearch} statusFilter={statusFilter} onFilter={setStatusFilter} onStatusChange={setInquiryStatus} onDelete={handleDeleteInquiry} />}
      {page === 'products' && <ProductsPage products={products} mainCategories={mainCategories} subcategories={subcategories} onAdd={openAddProductModal} onEdit={openEditProductModal} onToggle={toggleProduct} onDelete={handleDeleteProduct} onSaveCategory={saveCategory} onDeleteCategory={handleDeleteCategory} onSaveSubcategory={saveSubcategory} onDeleteSubcategory={handleDeleteSubcategory} />}
      {page === 'content' && (
        <ContentPage
          content={content}
          onChange={setContent}
          journey={journey}
          onJourneyChange={setJourney}
          spaceApplications={spaceApplications}
          onSpaceChange={setSpaceApplications}
          infrastructureUnits={infrastructureUnits}
          onInfraChange={setInfrastructureUnits}
          projects={projects}
          onSaveProject={saveProject}
          onDeleteProject={handleDeleteProject}
          blogs={blogs}
          onSaveBlog={saveBlog}
          onDeleteBlog={handleDeleteBlog}
          teamMembers={teamMembers}
          onSaveTeamMember={saveTeamMember}
          onDeleteTeamMember={handleDeleteTeamMember}
          onSave={saveContent}
          onSaveSpaceAndInfra={saveSpaceAndInfra}
          saving={savingContent}
        />
      )}
      {page === 'settings' && <SettingsPage user={user} siteSettings={siteSettings} notifications={notifications} onNotificationsChange={setNotifications} onSiteSettingsChange={setSiteSettings} onSaveSiteSettings={saveSiteSettings} onSaveNotifications={saveNotifications} saving={savingSettings} onToast={setToast} />}
    </AdminShell>
  )
}

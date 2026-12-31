import { useEffect, useState } from 'react'
import './App.css'
import AdminPortal from './admin/AdminPortal.jsx'
import { CataloguePage } from './components/CataloguePage.jsx'
import { EnquiryForm } from './components/Enquiry.jsx'
import { HomePage } from './components/HomePage.jsx'
import { Announcement, SiteFooter, SiteHeader } from './components/SiteChrome.jsx'
import { defaultMainCategories, defaultSubcategories } from './data/siteData.js'
import { AboutPage, BlogPage, ContactPage, InfrastructurePage, ProjectsPage, TeamPage } from './pages/PublicPages.jsx'
import { getPublicBlogs, getPublicCatalog, getPublicProjects, getPublicSite, optimizeCloudinaryUrl, recordVisit, submitInquiry } from './services/api.js'
import { readSiteSettings, SITE_SETTINGS_STORAGE_KEY } from './siteSettings.js'

const DEFAULT_HERO_CONTENT = {
  headline: 'Grounded in heritage. Made to endure.',
  intro: 'Dholpur stone and architectural details, shaped with care for spaces that feel like they have always belonged.',
}

const DEFAULT_JOURNEY_STATS = [
  { value: '15', suffix: '+', label: 'Years of experience', detail: 'Established in 2010' },
  { value: 'XX', suffix: '+', label: 'Clients served', detail: 'Across projects and locations' },
  { value: 'XX', suffix: '%', label: 'Client satisfaction', detail: 'Replace with verified rate' },
  { value: 'XX', suffix: '+', label: 'Production', detail: 'Add capacity and unit' },
  { value: 'XX', suffix: '+', label: 'Skilled workforce', detail: 'Craftsmanship in every detail' },
]

function getPageFromPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/about-us') return 'about'
  if (path === '/our-team') return 'team'
  if (path === '/contact-us') return 'contact'
  if (path === '/infrastructure') return 'infrastructure'
  if (path === '/projects') return 'projects'
  if (path === '/blog') return 'blog'
  return 'home'
}

function WebsiteApp() {
  const [siteSettings, setSiteSettings] = useState(readSiteSettings)
  const [heroContent, setHeroContent] = useState(DEFAULT_HERO_CONTENT)
  const [journeyStats, setJourneyStats] = useState(DEFAULT_JOURNEY_STATS)
  const [spaceApplications, setSpaceApplications] = useState(null)
  const [infrastructureUnits, setInfrastructureUnits] = useState(null)
  const [projects, setProjects] = useState([])
  const [blogs, setBlogs] = useState([])
  const [mainCategories, setMainCategories] = useState(defaultMainCategories)
  const [subcategories, setSubcategories] = useState(defaultSubcategories)
  const [products, setProducts] = useState([])
  const [page, setPage] = useState(() => getPageFromPath(window.location.pathname))
  const [activeFilter, setActiveFilter] = useState('All')
  const [menuOpen, setMenuOpen] = useState(false)
  const [productMenuDismissed, setProductMenuDismissed] = useState(false)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [enquirySubmitting, setEnquirySubmitting] = useState(false)
  const [selectedInterest, setSelectedInterest] = useState('Not sure yet')
  const [selectedProductName, setSelectedProductName] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [zoomImage, setZoomImage] = useState(null)
  const [activeSubcategoryName, setActiveSubcategoryName] = useState('')

  useEffect(() => {
    let active = true

    async function loadPublicData() {
      try {
        const site = await getPublicSite()
        if (!active || !site) return
        if (site.contactEmail && Array.isArray(site.locations)) {
          const nextSettings = {
            contactEmail: site.contactEmail,
            primaryPhone: site.primaryPhone,
            secondaryPhone: site.secondaryPhone,
            locations: site.locations,
          }
          setSiteSettings(nextSettings)
          try {
            window.localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings))
          } catch {
            // Ignore storage errors
          }
        }
        if (site.content?.headline || site.content?.intro) {
          setHeroContent({
            headline: site.content.headline || DEFAULT_HERO_CONTENT.headline,
            intro: site.content.intro || DEFAULT_HERO_CONTENT.intro,
          })
        }
        if (Array.isArray(site.journey) && site.journey.length > 0) {
          setJourneyStats(site.journey)
        }
        if (Array.isArray(site.spaceApplications) && site.spaceApplications.length > 0) {
          setSpaceApplications(site.spaceApplications)
        }
        if (Array.isArray(site.infrastructureUnits) && site.infrastructureUnits.length > 0) {
          setInfrastructureUnits(site.infrastructureUnits)
        }
      } catch {
        // Keep local defaults when API is unavailable
      }

      try {
        const [projRes, blogRes] = await Promise.all([getPublicProjects(), getPublicBlogs()])
        if (active && Array.isArray(projRes?.projects)) setProjects(projRes.projects)
        if (active && Array.isArray(blogRes?.blogs)) setBlogs(blogRes.blogs)
      } catch {
        // Keep empty defaults when API is unavailable
      }

      try {
        const catalog = await getPublicCatalog()
        if (!active || !catalog) return
        if (Array.isArray(catalog.mainCategories) && catalog.mainCategories.length > 0) {
          setMainCategories(catalog.mainCategories.map((cat) => ({
            ...cat,
            image: optimizeCloudinaryUrl(cat.image, 1200),
          })))
        }
        if (Array.isArray(catalog.subcategories) && catalog.subcategories.length > 0) {
          setSubcategories(catalog.subcategories.map((sub) => ({
            ...sub,
            image: optimizeCloudinaryUrl(sub.image, 900),
          })))
        }
        if (Array.isArray(catalog.products)) {
          setProducts(catalog.products.map((item) => ({
            ...item,
            image: optimizeCloudinaryUrl(item.image, 1200),
          })))
        }
      } catch {
        // Keep fallback catalog when API is unavailable
      }
    }

    loadPublicData()

    if (!window.sessionStorage.getItem('ssb-visit-recorded')) {
      window.sessionStorage.setItem('ssb-visit-recorded', '1')
      recordVisit().catch(() => {})
    }

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === SITE_SETTINGS_STORAGE_KEY) setSiteSettings(readSiteSettings())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromPath(window.location.pathname))
      setSelectedCategory(null)
      setMenuOpen(false)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!enquiryOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setEnquiryOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [enquiryOpen])

  async function handleEnquirySubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const payload = {
      name: String(formData.get('name') || '').trim(),
      company: String(formData.get('company') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      location: String(formData.get('location') || '').trim(),
      quantity: String(formData.get('quantity') || '').trim(),
      interest: String(formData.get('interest') || 'Not sure yet').trim(),
      productName: String(formData.get('productName') || '').trim(),
      project: String(formData.get('project') || '').trim(),
      message: String(formData.get('message') || '').trim(),
    }

    setEnquirySubmitting(true)
    setFormMessage('')
    try {
      const result = await submitInquiry(payload)
      form.reset()
      setSelectedProductName('')
      setSelectedInterest('Not sure yet')
      setFormMessage(`Thank you! Your enquiry (${result.referenceCode}) has been received. Our team will contact you soon.`)
    } catch (error) {
      setFormMessage(error.message || 'Could not send your enquiry right now. Please try again or call us directly.')
    } finally {
      setEnquirySubmitting(false)
    }
  }

  function selectCollectionForEnquiry(item) {
    setSelectedInterest(item.enquiryCategory || item.name)
    setSelectedProductName(item.name)
    setFormMessage('')
    setEnquiryOpen(true)
  }

  function openCategory(category, subcategoryName = '') {
    setSelectedCategory(category)
    setActiveSubcategoryName(subcategoryName)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openCategoryFromNavigation(event, category) {
    event.preventDefault()
    window.history.pushState({}, '', '/#collections')
    setPage('home')
    setSelectedCategory(category)
    setActiveSubcategoryName('')
    setProductMenuDismissed(true)
    closeMenu()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  function navigatePage(event, nextPage, hash = '') {
    event.preventDefault()
    const path = nextPage === 'home' ? '/' : `/${nextPage === 'about' ? 'about-us' : nextPage === 'team' ? 'our-team' : nextPage === 'contact' ? 'contact-us' : nextPage}`
    window.history.pushState({}, '', `${path}${hash ? `#${hash}` : ''}`)
    setPage(nextPage)
    setProductMenuDismissed(true)
    setSelectedCategory(null)
    if (nextPage === 'home') setActiveFilter('All')
    closeMenu()
    if (hash) window.requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }))
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Announcement siteSettings={siteSettings} />
      <SiteHeader mainCategories={mainCategories} menuOpen={menuOpen} setMenuOpen={setMenuOpen} productMenuDismissed={productMenuDismissed} setProductMenuDismissed={setProductMenuDismissed} navigatePage={navigatePage} openCategoryFromNavigation={openCategoryFromNavigation} closeMenu={closeMenu} openEnquiry={() => setEnquiryOpen(true)} />
      <main>
        {page === 'about' ? <AboutPage />
          : page === 'team' ? <TeamPage />
          : page === 'contact' ? <ContactPage onSubmit={handleEnquirySubmit} selectedInterest={selectedInterest} onInterestChange={setSelectedInterest} selectedProductName={selectedProductName} onProductNameChange={setSelectedProductName} formMessage={formMessage} submitting={enquirySubmitting} siteSettings={siteSettings} />
          : page === 'infrastructure' ? <InfrastructurePage units={infrastructureUnits} compact={false} />
          : page === 'projects' ? <ProjectsPage projects={projects} setZoomImage={setZoomImage} />
          : page === 'blog' ? <BlogPage blogs={blogs} setZoomImage={setZoomImage} />
          : selectedCategory ? <CataloguePage selectedCategory={selectedCategory} subcategories={subcategories} products={products} activeSubcategoryName={activeSubcategoryName} setActiveSubcategoryName={setActiveSubcategoryName} setZoomImage={setZoomImage} onBack={() => { setSelectedCategory(null); setZoomImage(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }} onEnquiry={selectCollectionForEnquiry} />
          : <HomePage mainCategories={mainCategories} subcategories={subcategories} products={products} heroContent={heroContent} journeyStats={journeyStats} spaceApplications={spaceApplications} infrastructureUnits={infrastructureUnits} activeFilter={activeFilter} setActiveFilter={setActiveFilter} openCategory={openCategory} navigatePage={navigatePage} />}
      </main>
      <SiteFooter siteSettings={siteSettings} mainCategories={mainCategories} navigatePage={navigatePage} openCategoryFromNavigation={openCategoryFromNavigation} openEnquiry={() => setEnquiryOpen(true)} />

      {zoomImage && <div className="image-zoom-backdrop" role="presentation" onClick={() => setZoomImage(null)}><button type="button" aria-label="Close enlarged image" onClick={() => setZoomImage(null)}>×</button><img src={zoomImage} alt="Enlarged placeholder product photograph" /></div>}
      {enquiryOpen && (
        <div className="enquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEnquiryOpen(false) }}>
          <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-modal-title">
            <div className="enquiry-modal-header"><div><p className="eyebrow"><span /> SHRI SAI BABA STONE INDUSTRIES</p><h2 id="enquiry-modal-title">Tell us about your <em>project.</em></h2><p>Share the details below and our team will get back to you.</p></div><button className="enquiry-modal-close" type="button" aria-label="Close enquiry form" onClick={() => setEnquiryOpen(false)}>×</button></div>
            <EnquiryForm onSubmit={handleEnquirySubmit} selectedInterest={selectedInterest} onInterestChange={setSelectedInterest} selectedProductName={selectedProductName} onProductNameChange={setSelectedProductName} formMessage={formMessage} submitting={enquirySubmitting} />
          </section>
        </div>
      )}
    </>
  )
}

function App() {
  return window.location.pathname.startsWith('/admin') ? <AdminPortal /> : <WebsiteApp />
}

export default App

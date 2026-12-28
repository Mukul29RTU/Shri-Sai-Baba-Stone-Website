import { useEffect, useState } from 'react'
import './App.css'
import AdminPortal from './admin/AdminPortal.jsx'
import { CataloguePage } from './components/CataloguePage.jsx'
import { EnquiryForm } from './components/Enquiry.jsx'
import { HomePage } from './components/HomePage.jsx'
import { Announcement, SiteFooter, SiteHeader } from './components/SiteChrome.jsx'
import { cncStoneDesigns } from './data/siteData.js'
import { AboutPage, ContactPage, InfrastructurePage, TeamPage } from './pages/PublicPages.jsx'
import { readSiteSettings, SITE_SETTINGS_STORAGE_KEY } from './siteSettings.js'

function getPageFromPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/about-us') return 'about'
  if (path === '/our-team') return 'team'
  if (path === '/contact-us') return 'contact'
  if (path === '/infrastructure') return 'infrastructure'
  return 'home'
}

function WebsiteApp() {
  const [siteSettings, setSiteSettings] = useState(readSiteSettings)
  const [page, setPage] = useState(() => getPageFromPath(window.location.pathname))
  const [activeFilter, setActiveFilter] = useState('All collections')
  const [menuOpen, setMenuOpen] = useState(false)
  const [productMenuDismissed, setProductMenuDismissed] = useState(false)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [selectedInterest, setSelectedInterest] = useState('Not sure yet')
  const [selectedProductName, setSelectedProductName] = useState('')
  const [selectedCollection, setSelectedCollection] = useState(null)
  const [zoomImage, setZoomImage] = useState(null)
  const [activeFinish, setActiveFinish] = useState('Natural')
  const [activeCncDesign, setActiveCncDesign] = useState(cncStoneDesigns[0].name)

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
      setSelectedCollection(null)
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

  function handleEnquirySubmit(event) {
    event.preventDefault()
    const contactEmail = siteSettings.contactEmail
    if (!contactEmail) {
      setFormMessage('Enquiry delivery is not configured yet. Add a contact email in Admin Settings to enable email enquiries.')
      return
    }
    const formData = new FormData(event.currentTarget)
    const subject = encodeURIComponent(`Stone enquiry from ${formData.get('name')} - ${formData.get('interest')}`)
    const body = encodeURIComponent(`Name: ${formData.get('name')}\nCompany: ${formData.get('company') || 'Not provided'}\nPhone: ${formData.get('phone')}\nEmail: ${formData.get('email') || 'Not provided'}\nProject location: ${formData.get('location') || 'Not provided'}\nStone or finish: ${formData.get('interest')}\nProduct name: ${formData.get('productName') || 'Not provided'}\nProject type: ${formData.get('project')}\nQuantity or project requirement: ${formData.get('quantity') || 'Not provided'}\n\n${formData.get('message')}`)
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`
    setFormMessage('Your email app should open with your draft. Review and send it to complete your enquiry.')
  }

  function selectCollectionForEnquiry(item) {
    setSelectedInterest(item.enquiryCategory)
    setSelectedProductName(item.name)
    setFormMessage('')
    setEnquiryOpen(true)
  }

  function openCollection(item) {
    setSelectedCollection(item)
    setActiveFinish('Natural')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openProductFromNavigation(event, item) {
    event.preventDefault()
    window.history.pushState({}, '', '/#collections')
    setPage('home')
    setSelectedCollection(item)
    setActiveFinish('Natural')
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
    setSelectedCollection(null)
    if (nextPage === 'home') setActiveFilter('All collections')
    closeMenu()
    if (hash) window.requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }))
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <Announcement siteSettings={siteSettings} />
      <SiteHeader menuOpen={menuOpen} setMenuOpen={setMenuOpen} productMenuDismissed={productMenuDismissed} setProductMenuDismissed={setProductMenuDismissed} navigatePage={navigatePage} openProductFromNavigation={openProductFromNavigation} closeMenu={closeMenu} openEnquiry={() => setEnquiryOpen(true)} />
      <main>
        {page === 'about' ? <AboutPage />
          : page === 'team' ? <TeamPage />
          : page === 'contact' ? <ContactPage onSubmit={handleEnquirySubmit} selectedInterest={selectedInterest} onInterestChange={setSelectedInterest} selectedProductName={selectedProductName} onProductNameChange={setSelectedProductName} formMessage={formMessage} siteSettings={siteSettings} />
          : page === 'infrastructure' ? <InfrastructurePage />
          : selectedCollection ? <CataloguePage selectedCollection={selectedCollection} activeFinish={activeFinish} setActiveFinish={setActiveFinish} activeCncDesign={activeCncDesign} setActiveCncDesign={setActiveCncDesign} setZoomImage={setZoomImage} onBack={() => { setSelectedCollection(null); setZoomImage(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }} onEnquiry={selectCollectionForEnquiry} />
          : <HomePage activeFilter={activeFilter} setActiveFilter={setActiveFilter} openCollection={openCollection} navigatePage={navigatePage} />}
      </main>
      <SiteFooter siteSettings={siteSettings} navigatePage={navigatePage} openEnquiry={() => setEnquiryOpen(true)} />

      {zoomImage && <div className="image-zoom-backdrop" role="presentation" onClick={() => setZoomImage(null)}><button type="button" aria-label="Close enlarged image" onClick={() => setZoomImage(null)}>×</button><img src={zoomImage} alt="Enlarged placeholder product photograph" /></div>}
      {enquiryOpen && (
        <div className="enquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEnquiryOpen(false) }}>
          <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-modal-title">
            <div className="enquiry-modal-header"><div><p className="eyebrow"><span /> SHRI SAI BABA STONE INDUSTRIES</p><h2 id="enquiry-modal-title">Tell us about your <em>project.</em></h2><p>Share the details below and prepare an enquiry for our team.</p></div><button className="enquiry-modal-close" type="button" aria-label="Close enquiry form" onClick={() => setEnquiryOpen(false)}>×</button></div>
            <EnquiryForm onSubmit={handleEnquirySubmit} selectedInterest={selectedInterest} onInterestChange={setSelectedInterest} selectedProductName={selectedProductName} onProductNameChange={setSelectedProductName} formMessage={formMessage} />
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

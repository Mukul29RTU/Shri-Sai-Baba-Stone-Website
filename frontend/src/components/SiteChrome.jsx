import { useState } from 'react'
import { defaultMainCategories } from '../data/siteData.js'
import { getTelephoneHref } from '../siteSettings.js'
import { ArrowIcon } from './Icons.jsx'
import { BrandMark } from './SharedSections.jsx'

export function Announcement({ siteSettings }) {
  return (
    <div className="announcement stone-grain">
      <div className="announcement-copy"><span>HERITAGE SINCE 2010</span><span className="announcement-divider" aria-hidden="true">✦</span><span>CRAFTED IN DHOLPUR, INDIA</span></div>
      <div className="announcement-contact">
        <a href={getTelephoneHref(siteSettings.primaryPhone)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>{siteSettings.primaryPhone}</span></a>
        <a href={getTelephoneHref(siteSettings.secondaryPhone)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>{siteSettings.secondaryPhone}</span></a>
        <a href={`mailto:${siteSettings.contactEmail}`}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg><span>{siteSettings.contactEmail}</span></a>
      </div>
      <div className="announcement-social" aria-label="Social media links">
        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.7" cy="6.5" r="1"/></svg></a>
        <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v10M5 5.2v.1M10 19v-6c0-2 1.1-3.3 3-3.3s3 1.3 3 3.3v6M10 10v9M3.8 9h2.4M3.8 19h2.4M8.8 19h2.4M14.8 19h2.4"/><circle cx="5" cy="5.2" r="1.2"/></svg></a>
        <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.8l.4-3.2h-3.2V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.2H7.3V13h2.8v8"/></svg></a>
        <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="m10 9 5.2 3-5.2 3z"/></svg></a>
      </div>
    </div>
  )
}

export function SiteHeader({ mainCategories = defaultMainCategories, menuOpen, setMenuOpen, productMenuDismissed, setProductMenuDismissed, navigatePage, openCategoryFromNavigation, closeMenu, openEnquiry }) {
  const [expandedMobileMenus, setExpandedMobileMenus] = useState({})

  function toggleMobileSubmenu(name) {
    setExpandedMobileMenus((menus) => ({ ...menus, [name]: !menus[name] }))
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <BrandMark onClick={(event) => navigatePage(event, 'home')} />
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => { setProductMenuDismissed(false); setExpandedMobileMenus({}); setMenuOpen(!menuOpen) }}><span /><span /></button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="/" onClick={(event) => navigatePage(event, 'home')}>Home</a>
          <div className={`nav-products${productMenuDismissed ? ' is-dismissed' : ''}${expandedMobileMenus.products ? ' is-expanded' : ''}`} onMouseEnter={() => setProductMenuDismissed(false)} onFocusCapture={() => setProductMenuDismissed(false)}>
            <a className="nav-products-link" href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Products</a>
            <button className="nav-submenu-toggle" type="button" aria-label={`${expandedMobileMenus.products ? 'Collapse' : 'Expand'} Products submenu`} aria-expanded={Boolean(expandedMobileMenus.products)} onClick={() => toggleMobileSubmenu('products')}><span aria-hidden="true">⌄</span></button>
            <div className="product-dropdown">{mainCategories.map((cat) => <a href="/#collections" key={cat.id ?? cat.name} onClick={(event) => openCategoryFromNavigation(event, cat)}>{cat.name}</a>)}</div>
          </div>
          <div className={`nav-company${productMenuDismissed ? ' is-dismissed' : ''}${expandedMobileMenus.company ? ' is-expanded' : ''}`} onMouseEnter={() => setProductMenuDismissed(false)} onFocusCapture={() => setProductMenuDismissed(false)}>
            <a className="nav-company-link" href="/about-us" onClick={(event) => navigatePage(event, 'about')}>Company</a>
            <button className="nav-submenu-toggle" type="button" aria-label={`${expandedMobileMenus.company ? 'Collapse' : 'Expand'} Company submenu`} aria-expanded={Boolean(expandedMobileMenus.company)} onClick={() => toggleMobileSubmenu('company')}><span aria-hidden="true">⌄</span></button>
            <div className="company-dropdown"><a href="/about-us" onClick={(event) => navigatePage(event, 'about')}>About Us</a><a href="/our-team" onClick={(event) => navigatePage(event, 'team')}>Our Team</a><a href="/infrastructure" onClick={(event) => navigatePage(event, 'infrastructure')}>Infrastructure</a></div>
          </div>
          <a href="/projects" onClick={(event) => navigatePage(event, 'projects')}>Projects</a>
          <a href="/blog" onClick={(event) => navigatePage(event, 'blog')}>Blog</a>
          <a href="/contact-us" onClick={(event) => navigatePage(event, 'contact')}>Contact Us</a>
          <a className="nav-contact" href="#enquire" onClick={(event) => { event.preventDefault(); closeMenu(); openEnquiry() }}>Enquiry <ArrowIcon /></a>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter({ siteSettings, mainCategories = defaultMainCategories, navigatePage, openCategoryFromNavigation, openEnquiry }) {
  return (
    <footer className="site-footer stone-grain" id="contact">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-location-group"><div className="footer-locations">{siteSettings.locations.map((location) => <div className="footer-location-card" key={location.type}><span className="location-type">{location.type}</span><h3>{location.name}</h3><p>{location.address}</p><a href={location.mapUrl} target="_blank" rel="noreferrer">VIEW ON GOOGLE MAPS ↗</a></div>)}</div></div>
          <div className="footer-column"><span className="footer-column-heading">OUR PRODUCTS</span>{mainCategories.map((cat) => <a key={cat.id ?? cat.name} href="/#collections" onClick={(event) => openCategoryFromNavigation ? openCategoryFromNavigation(event, cat) : navigatePage(event, 'home', 'collections')}>{cat.name}</a>)}</div>
          <div className="footer-column"><span className="footer-column-heading">QUICK LINKS</span><a href="/" onClick={(event) => navigatePage(event, 'home')}>Home</a><a href="/about-us" onClick={(event) => navigatePage(event, 'about')}>About Us</a><a href="/projects" onClick={(event) => navigatePage(event, 'projects')}>Projects</a><a href="/blog" onClick={(event) => navigatePage(event, 'blog')}>Blog</a><a href="/infrastructure" onClick={(event) => navigatePage(event, 'infrastructure')}>Infrastructure</a></div>
          <div className="footer-column footer-contact">
            <span className="footer-column-heading">CONTACT</span>
            <a href={getTelephoneHref(siteSettings.primaryPhone)}><svg className="footer-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>{siteSettings.primaryPhone}</span></a>
            <a href={getTelephoneHref(siteSettings.secondaryPhone)}><svg className="footer-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>{siteSettings.secondaryPhone}</span></a>
            <span className="footer-contact-label footer-email-label">EMAIL</span><a href={`mailto:${siteSettings.contactEmail}`}><svg className="footer-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg><span>{siteSettings.contactEmail}</span></a>
            <button className="footer-enquiry-link" type="button" onClick={openEnquiry}>SEND AN ENQUIRY <span>↗</span></button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SHRI SAI BABA STONE INDUSTRIES</span>
          <span>CRAFTED IN DHOLPUR, INDIA</span>
          <div className="footer-social-row" aria-label="Social media links">
            <div className="footer-social-links">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle className="social-dot" cx="17.7" cy="6.5" r="1"/></svg></a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v10M5 5.2v.1M10 19v-6c0-2 1.1-3.3 3-3.3s3 1.3 3 3.3v6M10 10v9M3.8 9h2.4M3.8 19h2.4M8.8 19h2.4M14.8 19h2.4"/><circle cx="5" cy="5.2" r="1.2"/></svg></a>
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.8l.4-3.2h-3.2V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.2H7.3V13h2.8v8"/></svg></a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="4"/><path className="social-fill" d="m10 9 5.2 3-5.2 3z"/></svg></a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

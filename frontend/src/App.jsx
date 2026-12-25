import { useEffect, useState } from 'react'
import './App.css'

const collections = [
  {
    name: 'Dholpur Stone',
    type: 'Stone',
    enquiryCategory: 'Dholpur sandstone',
    detail: 'A warm, enduring foundation for considered spaces.',
    image: '/images/red-stone-waterfront.jpg',
    imageAlt: 'Red sandstone pavilions and stone paving beside a waterfront',
    tag: 'Natural character',
  },
  {
    name: 'Stone Jali',
    type: 'Jali',
    enquiryCategory: 'Stone jali',
    detail: 'Carved screens that bring light, pattern and privacy together.',
    image: '/images/jali-screen-pavilion.jpg',
    imageAlt: 'Carved stone jali screen in a sandstone pavilion',
    tag: 'Light & shadow',
  },
  {
    name: 'Door Mehrabs',
    type: 'Mehrab',
    enquiryCategory: 'Door mehrabs',
    detail: 'An expressive entrance, shaped by timeless arches.',
    image: '/images/carved-archway.jpg',
    imageAlt: 'Carved stone archway framed by ornate columns',
    tag: 'Made to welcome',
  },
  {
    name: 'Artisan Creations',
    type: 'Details',
    enquiryCategory: 'Decorative stonework',
    detail: 'Finishing touches, panels and accents with a handcrafted feel.',
    image: '/images/carved-stone-ceiling.jpg',
    imageAlt: 'Intricately carved sandstone ceiling and pillar',
    tag: 'The finer details',
  },
]

const filters = ['All collections', 'Stone', 'Jali', 'Mehrab', 'Details']

const stoneApplications = [
  {
    title: 'Cladding',
    detail: 'Bring the natural color and texture of Dholpur stone to interior or exterior walls.',
    image: '/images/application-cladding.jpg',
    imageAlt: 'Warm Dholpur sandstone cladding on a contemporary building',
  },
  {
    title: 'Paving',
    detail: 'Create a grounded finish for courtyards, pathways and outdoor spaces.',
    image: '/images/application-paving.jpg',
    imageAlt: 'Natural stone paving across a landscaped courtyard',
  },
  {
    title: 'Flooring',
    detail: 'Use natural stone to add warmth and character to floors and verandas.',
    image: '/images/application-flooring.jpg',
    imageAlt: 'Polished natural stone flooring in a bright interior',
  },
  {
    title: 'Windows',
    detail: 'Frame views with elegant stone surrounds and light-filtering details.',
    image: '/images/application-windows.jpg',
    imageAlt: 'Large windows framed by natural stone architecture',
  },
  {
    title: 'Doorways',
    detail: 'Make an inviting entrance with distinctive stone frames and carved details.',
    image: '/images/application-doorways.jpg',
    imageAlt: 'Ornate sandstone doorway with carved architectural details',
  },
]


// Infrastructure cards: update these titles, descriptions and image paths when content changes.
const infrastructureUnits = [
  { name: 'Gangsaw Unit', detail: 'Large-format stone cutting and slab processing.', image: '/images/infrastructure-gangsaw.jpg', imageAlt: 'Gangsaw machine inside the stone manufacturing unit' },
  { name: 'CNC Unit', detail: 'Precision shaping and detailed stone craftsmanship.', image: '/images/infrastructure-cnc.jpg', imageAlt: 'CNC stone cutting and carving machine' },
  { name: 'Labour Unit', detail: 'A skilled team bringing care and experience to every stage.', image: '/images/infrastructure-labour.jpg', imageAlt: 'Stone workers carrying out skilled manufacturing work' },
  { name: 'Material Unit', detail: 'Stone selection, storage and material handling.', image: '/images/infrastructure-material.jpg', imageAlt: 'Natural stone material stock at the manufacturing unit' },
]

function BrandMark() {
  return (
    <a className="brand" href="#home" aria-label="Shri Sai Baba Stone Industries home">
      <span className="brand-mark" aria-hidden="true">
        <img src="/logo.png" alt="" />
      </span>
      <span className="brand-copy">
        <strong>SHRI SAI BABA</strong>
        <span>STONE INDUSTRIES</span>
      </span>
    </a>
  )
}

function ArrowIcon({ diagonal = false }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? 'arrow-icon arrow-icon-diagonal' : 'arrow-icon'}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  )
}

function FooterSymbol({ name }) {
  const symbols = {
    building: (
      <>
        <path d="M4 21V5l8-3 8 3v16M2 21h20M8 21v-4h8v4M8 7h2m4 0h2M8 11h2m4 0h2" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    person: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
    phone: <path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z" />,
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    factory: <path d="M3 21V9l6 4V9l6 4V5l6 4v12H3Zm4-4h2m3 0h2m3 0h2M9 5V3h4v4" />,
    diamond: <path d="M3 8 7 3h10l4 5-9 13L3 8Zm0 0h18M7 3l5 18 5-18m-10 5 5-5 5 5" />,
    shield: <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />,
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18M5 6h14M5 18h14" />
      </>
    ),
    heritage: (
      <>
        <path d="M3 21h18M5 18h14M6 15h12M4 8h16M3 6l9-4 9 4H3Zm4 2v7m5-7v7m5-7v7m-9 3v3m8-3v3" />
      </>
    ),
  }

  return (
    <svg aria-hidden="true" className="footer-symbol" viewBox="0 0 24 24" fill="none">
      {symbols[name]}
    </svg>
  )
}

function App() {
  const [activeFilter, setActiveFilter] = useState('All collections')
  const [menuOpen, setMenuOpen] = useState(false)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [selectedInterest, setSelectedInterest] = useState('Not sure yet')
  const [selectedProductName, setSelectedProductName] = useState('')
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

  const visibleCollections =
    activeFilter === 'All collections'
      ? collections
      : collections.filter((item) => item.type === activeFilter)

  function handleEnquirySubmit(event) {
    event.preventDefault()
    const contactEmail = import.meta.env.VITE_CONTACT_EMAIL

    if (!contactEmail) {
      setFormMessage(
        'Enquiry delivery is not configured yet. Add VITE_CONTACT_EMAIL to your frontend environment to enable email enquiries.',
      )
      return
    }

    const formData = new FormData(event.currentTarget)
    const subject = encodeURIComponent(
      `Stone enquiry from ${formData.get('name')} - ${formData.get('interest')}`,
    )
    const body = encodeURIComponent(
      `Name: ${formData.get('name')}\nCompany: ${formData.get('company') || 'Not provided'}\nPhone: ${formData.get('phone')}\nEmail: ${formData.get('email') || 'Not provided'}\nProject location: ${formData.get('location') || 'Not provided'}\nStone or finish: ${formData.get('interest')}\nProduct name: ${formData.get('productName') || 'Not provided'}\nProject type: ${formData.get('project')}\nQuantity or project requirement: ${formData.get('quantity') || 'Not provided'}\n\n${formData.get('message')}`,
    )
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`
    setFormMessage('Your email app should open with your draft. Review and send it to complete your enquiry.')
  }

  function selectCollectionForEnquiry(item) {
    setSelectedInterest(item.enquiryCategory)
    setSelectedProductName(item.name)
    setFormMessage('')
    setEnquiryOpen(true)
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <>
      <div className="announcement stone-grain">
        <span>HERITAGE SINCE 2010</span>
        <span className="announcement-divider" aria-hidden="true">
          ✦
        </span>
        <span>CRAFTED IN DHOLPUR, INDIA</span>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <BrandMark />
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>
          <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
            <a href="#collections" onClick={closeMenu}>Collections</a>
            <a href="#story" onClick={closeMenu}>Our story</a>
            <a href="#applications" onClick={closeMenu}>Applications</a>
            <a href="#infrastructure" onClick={closeMenu}>Infrastructure</a>
            <a className="nav-contact" href="#enquire" onClick={(event) => { event.preventDefault(); closeMenu(); setEnquiryOpen(true) }}>
              Start an enquiry <ArrowIcon diagonal />
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <p className="eyebrow"><span /> THE SOUL OF STONE</p>
            <h1>Grounded in heritage.<br /><em>Made to endure.</em></h1>
            <p className="hero-description">
              Dholpur stone and architectural details, shaped with care for
              spaces that feel like they have always belonged.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#collections">
                Explore our collections <ArrowIcon />
              </a>
              <a className="text-link" href="#story">A little about us <span>↓</span></a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-wrap">
              <img
                src="/images/carved-sandstone-courtyard.jpg"
                alt="Carved sandstone courtyard with arches and detailed stone columns"
                fetchPriority="high"
              />
            </div>
            <span className="hero-caption">A PLACE OF QUIET BEAUTY</span>
          </div>
        </section>

        <section className="collections-band stone-grain" id="collections">
          <div className="collections-section section-shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span /> THE COLLECTION</p>
              <h2>Stone, in all<br /><em>its expressions.</em></h2>
            </div>
            <p className="section-intro">
              From the quiet beauty of natural sandstone to intricate carved
              forms, discover pieces made to bring warmth and character home.
            </p>
          </div>
          <div className="collection-toolbar">
            <span>EXPLORE BY COLLECTION</span>
            <div className="filter-list" role="group" aria-label="Filter collections">
              {filters.map((filter) => (
                <button
                  className={activeFilter === filter ? 'filter-button active' : 'filter-button'}
                  key={filter}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
          <div className="collection-grid">
            {visibleCollections.map((item) => (
              <article className="collection-card" key={item.name}>
                <a
                  className="collection-image"
                  href="#enquire"
                  aria-label={`Enquire about ${item.name}`}
                  onClick={(event) => { event.preventDefault(); selectCollectionForEnquiry(item) }}
                >
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                  <span className="card-arrow"><ArrowIcon diagonal /></span>
                </a>
                <div className="collection-card-copy">
                  <div>
                    <span className="card-tag">{item.tag}</span>
                    <h3>{item.name}</h3>
                    <p>{item.detail}</p>
                  </div>
                  <a
                    href="#enquire"
                    className="card-link"
                    aria-label={`Ask about ${item.name}`}
                    onClick={(event) => { event.preventDefault(); selectCollectionForEnquiry(item) }}
                  >
                    <ArrowIcon diagonal />
                  </a>
                </div>
              </article>
            ))}
          </div>
          </div>
        </section>

        <section className="story-section stone-grain" id="story">
          <div className="story-image">
            <img
              src="/images/sandstone-palace.jpg"
              alt="Traditional Indian sandstone architecture with carved arches and detailed stonework"
              loading="lazy"
            />
            <span className="story-image-caption">NATURAL DHOLPUR STONE — MADE FOR ARCHITECTURE</span>
          </div>
          <div className="story-copy">
            <p className="eyebrow"><span /> ABOUT US</p>
            <h2>Dholpur sandstone.<br /><em>Crafted for architecture.</em></h2>
            <p className="story-body">
              Shri Sai Baba Stone Industries is a Dholpur sandstone manufacturer and supplier in India. Since 2010, we have brought the natural warmth and character of Indian sandstone to residential, commercial and architectural projects. Our range includes Dholpur Beige, Dholpur Pink, Agra Red and White Mint, alongside stone jali, door mehrabs and made-to-order architectural details.
            </p>
            <p className="story-body story-body-secondary">
              With dedicated stone-processing facilities and a focus on careful material selection, finishing and workmanship, we help turn design requirements into stone products suited to each project.
            </p>
            <div className="story-strengths">
              <p><span>01</span><strong>Client-focused, quality-driven</strong></p>
              <p><span>02</span><strong>Practical, cost-conscious project support</strong></p>
              <p><span>03</span><strong>Consistent attention to finish and detail</strong></p>
            </div>
            <div className="story-subcontractor">
              <span className="story-subcontractor-label">FOR BUILDERS &amp; SUBCONTRACTORS</span>
              <p>We support contractors, builders and project teams with stone material supply, custom sizes and finishes, fabrication coordination and planned dispatches. Share your drawings, BOQ or site requirements to discuss a suitable supply or subcontract scope.</p>
            </div>
            <a className="text-link story-link" href="#applications">
              Explore stone applications <ArrowIcon />
            </a>
            <div className="story-signature">
              <span className="signature-mark">SSB</span>
              <span>Shri Sai Baba<br />Stone Industries</span>
            </div>
          </div>
        </section>

        <section className="craft-section stone-grain" id="applications">
          <div className="craft-top">
            <div>
              <p className="eyebrow"><span /> STONE FOR YOUR SPACE</p>
              <h2>A natural fit for<br /><em>every space.</em></h2>
            </div>
            <p>
              From elegant interiors to enduring outdoor spaces, Dholpur stone brings natural texture, warmth and character to every project.
            </p>
          </div>
          <div className="stone-use-grid">
            {stoneApplications.map((application) => (
              <article className="stone-use-card" key={application.title}>
                <div className="stone-use-image-wrap">
                  <img src={application.image} alt={application.imageAlt} loading="lazy" />
                </div>
                <div className="stone-use-copy">
                  <h3>{application.title}</h3>
                  <p>{application.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="infrastructure-section" id="infrastructure">
          <div className="infrastructure-inner">
            <div className="infrastructure-heading">
              <div>
                <p className="eyebrow"><span /> OUR INFRASTRUCTURE</p>
                <h2>Built for precision.<br /><em>Powered by people.</em></h2>
              </div>
              <p>Explore the machinery, skilled teams and material facilities that support our stone manufacturing process.</p>
            </div>
            <div className="infrastructure-grid">
              {infrastructureUnits.map((unit, index) => (
                <article className="infrastructure-card" key={unit.name}>
                  <div className="infrastructure-image-wrap">
                    <img src={unit.image} alt={unit.imageAlt} loading="lazy" />
                    <span className="infrastructure-index">0{index + 1}</span>
                  </div>
                  <div className="infrastructure-card-copy">
                    <h3>{unit.name}</h3>
                    <p>{unit.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="stats-section" id="testimonials">
          <div className="stats-inner">
            <div className="stats-heading">
              <p className="eyebrow"><span /> OUR JOURNEY IN NUMBERS</p>
              <h2>Experience you can trust.<br /><em>Strength you can count on.</em></h2>
              {/* <p>Built on years of stone craftsmanship, lasting client relationships and a dedicated team in Dholpur.</p> */}
            </div>

            <div className="stats-grid">
              <article className="stat-card stat-card-featured">
                <span className="stat-number">25<span>+</span></span>
                <span className="stat-label">Years of experience</span>
  
              </article>
              <article className="stat-card">
                <span className="stat-number">200<span>+</span></span>
                <span className="stat-label">Clients served</span>
              
              </article>
              <article className="stat-card">
                <span className="stat-number">98<span>%</span></span>
                <span className="stat-label">Client satisfaction</span>
              
              </article>
              <article className="stat-card">
                <span className="stat-number">250<span>+TON</span></span>
                <span className="stat-label">Monthly Production</span>
     
              </article>
              <article className="stat-card">
                <span className="stat-number">50<span>+</span></span>
                <span className="stat-label">Skilled workforce</span>
    
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer stone-grain" id="contact">
        <div className="footer-topline" />

        <div className="footer-main footer-main-redesigned">
          <div className="footer-column footer-address-column">
            <span className="footer-column-heading">HEAD OFFICE</span>
            <h3>Shri Sai Baba Stone Industries</h3>
            <p>Nadanpur Mod, Baseri, Dholpur, Rajasthan - 328022, India</p>
            <a className="footer-map-link" href="https://www.google.com/maps/place/Shri+Sai+Baba+Stone+Industries/@26.7209298,77.5475214,17z/data=!3m1!4b1!4m6!3m5!1s0x3973dd20cd2b5f29:0x2d7e0caf7a85de7e!8m2!3d26.720925!4d77.5500963!16s%2Fg%2F11zgyhpwj6?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noreferrer">View on Google Maps <ArrowIcon diagonal /></a>
          </div>

          <div className="footer-column footer-address-column">
            <span className="footer-column-heading">MANUFACTURING UNIT</span>
            <h3>Ambika Stone Industries</h3>
            <p>Rundh ka pura, Sarmathura Road, Bari, Dholpur, Rajasthan - 328021, India</p>
            <a className="footer-map-link" href="https://www.google.com/maps/search/?api=1&query=Ambika+Stone+Industries%2C+Rundh+ka+pura%2C+Sarmathura+Road%2C+Bari%2C+Dholpur%2C+Rajasthan+328021%2C+India" target="_blank" rel="noreferrer">View on Google Maps <ArrowIcon diagonal /></a>
          </div>

          <div className="footer-column">
            <span className="footer-column-heading">OUR PRODUCTS</span>
            <a href="#collections">Dholpur sandstone</a>
            <a href="#collections">Stone jali</a>
            <a href="#collections">Door mehrabs</a>
            <a href="#collections">Artisan creations</a>
            <a href="#applications">Stone applications</a>
          </div>

          <div className="footer-column">
            <span className="footer-column-heading">QUICK LINKS</span>
            <a href="#home">Home</a>
            <a href="#story">About us</a>
            <a href="#collections">Collections</a>
            <a href="#applications">Applications</a>
            <a href="#infrastructure">Infrastructure</a>
          </div>

          <div className="footer-column footer-contact">
            <span className="footer-column-heading">CONTACT</span>
            <span className="footer-contact-label">CALL OUR TEAM</span>
            <a href="tel:+919309046886">+91 93090 46886</a>
            <a href="tel:+918905802640">+91 89058 02640</a>
            <span className="footer-contact-label">EMAIL</span>
            <a href="mailto:info.saibabastone@gmail.com">info.saibabastone@gmail.com</a>
            <a className="footer-map-link" href="mailto:info.saibabastone@gmail.com?subject=Stone%20Enquiry">Send an enquiry <ArrowIcon /></a>
          </div>
        </div>

      

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SHRI SAI BABA STONE INDUSTRIES</span>
          <span className="footer-bottom-center"><span>✦</span> CRAFTED IN DHOLPUR, INDIA</span>
        </div>
      </footer>

      {enquiryOpen && (
        <div className="enquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEnquiryOpen(false) }}>
          <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-modal-title">
            <div className="enquiry-modal-header">
              <div>
                <p className="eyebrow"><span /> SHRI SAI BABA STONE INDUSTRIES</p>
                <h2 id="enquiry-modal-title">Tell us about your <em>project.</em></h2>
                <p>Share the details below and prepare an enquiry for our team.</p>
              </div>
              <button className="enquiry-modal-close" type="button" aria-label="Close enquiry form" onClick={() => setEnquiryOpen(false)}>×</button>
            </div>
            <form className="enquiry-form" onSubmit={handleEnquirySubmit}>
              <div className="form-row">
                <label><span>Your name <span className="required-mark" aria-hidden="true">*</span></span><input autoComplete="name" name="name" placeholder="How should we address you?" required /></label>
                <label><span>Company name (optional)</span><input autoComplete="organization" name="company" placeholder="Your company" /></label>
              </div>
              <div className="form-row">
                <label><span>Phone number <span className="required-mark" aria-hidden="true">*</span></span><input autoComplete="tel" name="phone" placeholder="+91" required type="tel" /></label>
                <label><span>Email address (optional)</span><input autoComplete="email" name="email" placeholder="you@example.com" type="email" /></label>
              </div>
              <div className="form-row">
                <label><span>Project location (optional)</span><input autoComplete="address-level2" name="location" placeholder="City or site location" /></label>
                <label><span>Quantity or area (optional)</span><input name="quantity" placeholder="Approximate quantity or area" /></label>
              </div>
              <label><span>Product category or finish</span>
                <select name="interest" value={selectedInterest} onChange={(event) => setSelectedInterest(event.target.value)}>
                  <option>Not sure yet</option><option>Dholpur sandstone</option><option>Polished finish</option><option>Sandblasted finish</option><option>Stone slabs</option><option>Stone jali</option><option>Door mehrabs</option><option>Decorative stonework</option>
                </select>
              </label>
              <label><span>Product name (optional)</span><input name="productName" onChange={(event) => setSelectedProductName(event.target.value)} placeholder="Product or collection name" value={selectedProductName} /></label>
              <label><span>What are you working on? <span className="required-mark" aria-hidden="true">*</span></span>
                <select defaultValue="" name="project" required><option disabled value="">Choose a project type</option><option>Home or renovation</option><option>Commercial or hospitality</option><option>Architectural project</option><option>Something else</option></select>
              </label>
              <label><span>A few details <span className="required-mark" aria-hidden="true">*</span></span><textarea name="message" placeholder="Tell us about the stone or space you have in mind..." required rows="3" /></label>
              <div className="form-submit-row">
                <button className="button button-gold" type="submit">Prepare enquiry <ArrowIcon /></button>
                <span>Your email app opens; the draft sends only when you choose. * Required fields.</span>
              </div>
              {formMessage && <p className="form-message" role="status">{formMessage}</p>}
            </form>
          </section>
        </div>
      )}
    </>
  )
}

export default App

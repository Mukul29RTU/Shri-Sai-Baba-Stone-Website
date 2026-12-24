import { useState } from 'react'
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
    title: 'Wall cladding',
    detail: 'Bring the natural color and texture of Dholpur stone to interior or exterior walls.',
  },
  {
    title: 'Paving',
    detail: 'Create a grounded finish for courtyards, pathways and outdoor spaces.',
  },
  {
    title: 'Flooring',
    detail: 'Use natural stone to add warmth and character to floors and verandas.',
  },
  {
    title: 'Window jali',
    detail: 'Carved screens add pattern while filtering light and offering privacy.',
  },
  {
    title: 'Doorways & mehrabs',
    detail: 'Frame an entrance with arches and carved architectural details.',
  },
  {
    title: 'Architectural details',
    detail: 'Complete a space with stone panels, columns and decorative elements.',
  },
]

const stoneFinishes = ['Honed', 'Sandblasted', 'Natural split']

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
  const [formMessage, setFormMessage] = useState('')
  const [selectedInterest, setSelectedInterest] = useState('Not sure yet')
  const [selectedProductName, setSelectedProductName] = useState('')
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
            <a href="#project-guide" onClick={closeMenu}>Project guide</a>
            <a className="nav-contact" href="#enquire" onClick={closeMenu}>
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
            <div className="hero-note">
              <span className="note-line" />
              <p>Natural stone. Thoughtful craft.<br />A legacy carried forward.</p>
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
            <div className="hero-stamp" aria-label="Heritage since 2010">
              <span className="stamp-top">SHAPED WITH CARE</span>
              <span className="stamp-year">2010</span>
              <span className="stamp-bottom">HERITAGE SINCE</span>
            </div>
            <span className="hero-caption">A PLACE OF QUIET BEAUTY</span>
          </div>
          <div className="hero-bottom">
            <span className="hero-bottom-line" />
            <span>STONE THAT TELLS A STORY</span>
            <span className="hero-scroll">SCROLL TO DISCOVER ↓</span>
          </div>
        </section>

        <section className="intro-strip stone-grain" aria-label="Our approach">
          <p>For generations of living.</p>
          <span className="intro-ornament" aria-hidden="true">✳</span>
          <p>For the details that make it yours.</p>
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
                  onClick={() => selectCollectionForEnquiry(item)}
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
                    onClick={() => selectCollectionForEnquiry(item)}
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
              alt="Sandstone palace facade with carved arches and jali details"
              loading="lazy"
            />
            <span className="story-image-caption">A SENSE OF PLACE — DHOLPUR STONE</span>
          </div>
          <div className="story-copy">
            <p className="eyebrow"><span /> OUR STORY</p>
            <h2>Rooted in place.<br /><em>Made by hand.</em></h2>
            <p className="story-body">
              Since 2010, Shri Sai Baba Stone Industries has worked with the
              enduring character of Dholpur stone. We bring together natural
              material and considered workmanship for homes, entrances and
              architectural spaces.
            </p>
            <p className="story-body story-body-secondary">
              Every piece carries its own variation. That is the beauty of
              working with stone—and the beginning of a space that feels
              unmistakably yours.
            </p>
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
              <h2>Where Dholpur<br /><em>stone belongs.</em></h2>
            </div>
            <p>
              From broad surfaces to carved features, explore ways to use
              Dholpur stone throughout your home or project.
            </p>
          </div>
          <div className="stone-use-grid">
            {stoneApplications.map((application) => (
              <article className="stone-use-card" key={application.title}>
                <h3>{application.title}</h3>
                <p>{application.detail}</p>
              </article>
            ))}
          </div>
          <div className="stone-finishes">
            <div className="stone-finishes-heading">
              <div>
                <p className="eyebrow"><span /> FINISH DETAILS</p>
                <h3>See the stone up close.</h3>
              </div>
              <p>
                Authentic close-up photos are coming soon. These spaces are
                reserved for genuine Dholpur stone finish samples.
              </p>
            </div>
            <div className="stone-finish-grid">
              {stoneFinishes.map((finish) => (
                <article className="stone-finish-card" key={finish}>
                  <div className="finish-photo-placeholder" aria-hidden="true">
                    <svg viewBox="0 0 32 32" fill="none">
                      <rect x="4.5" y="6.5" width="23" height="19" rx="2" />
                      <circle cx="21" cy="12.5" r="2" />
                      <path d="m6 23 6.5-7 4.5 4 3-3 6 6" />
                    </svg>
                    <span>Photo to be added</span>
                  </div>
                  <h4>{finish}</h4>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="project-guide stone-grain" id="project-guide">
          <div className="project-guide-inner section-shell">
            <div className="project-guide-heading">
              <div>
                <p className="eyebrow"><span /> A GOOD PLACE TO BEGIN</p>
                <h2>From your idea<br /><em>to the right stone.</em></h2>
              </div>
              <p>
                A few project details help us guide you toward the right stone,
                finish and form.
              </p>
            </div>
            <div className="project-guide-steps">
              <article>
                <h3>Tell us about the space</h3>
                <p>Share the application, project location and any measurements you have.</p>
              </article>
              <article>
                <h3>Explore stone &amp; finish</h3>
                <p>Ask about Dholpur stone, polished or sandblasted finishes, slabs, jali and mehrabs.</p>
              </article>
              <article>
                <h3>Discuss the details</h3>
                <p>Talk through sizes, quantities and delivery requirements before moving ahead.</p>
              </article>
            </div>
            <a className="text-link project-guide-link" href="#enquire">
              Tell us about your project <ArrowIcon />
            </a>
          </div>
        </section>

        <section className="enquiry-section stone-grain" id="enquire">
          <div className="enquiry-copy">
            <p className="eyebrow"><span /> BEGIN A CONVERSATION</p>
            <h2>What are you<br /><em>dreaming up?</em></h2>
            <p>
              Tell us a little about your space. We would love to help you find
              the right stone and details for it.
            </p>
            <span className="enquiry-ornament" aria-hidden="true">✳</span>
          </div>
          <form className="enquiry-form" onSubmit={handleEnquirySubmit}>
            <div className="form-row">
              <label>
                <span>Your name <span className="required-mark" aria-hidden="true">*</span></span>
                <input autoComplete="name" name="name" placeholder="How should we address you?" required />
              </label>
              <label>
                <span>Company name (optional)</span>
                <input autoComplete="organization" name="company" placeholder="Your company" />
              </label>
            </div>
            <div className="form-row">
              <label>
                <span>Phone number <span className="required-mark" aria-hidden="true">*</span></span>
                <input autoComplete="tel" name="phone" placeholder="+91" required type="tel" />
              </label>
              <label>
                <span>Email address (optional)</span>
                <input autoComplete="email" name="email" placeholder="you@example.com" type="email" />
              </label>
            </div>
            <div className="form-row">
              <label>
                <span>Project location (optional)</span>
                <input autoComplete="address-level2" name="location" placeholder="City or site location" />
              </label>
              <label>
                <span>Quantity or area (optional)</span>
                <input name="quantity" placeholder="Approximate quantity or area" />
              </label>
            </div>
            <label>
              <span>Product category or finish</span>
              <select
                name="interest"
                value={selectedInterest}
                onChange={(event) => setSelectedInterest(event.target.value)}
              >
                <option>Not sure yet</option>
                <option>Dholpur sandstone</option>
                <option>Polished finish</option>
                <option>Sandblasted finish</option>
                <option>Stone slabs</option>
                <option>Stone jali</option>
                <option>Door mehrabs</option>
                <option>Decorative stonework</option>
              </select>
            </label>
            <label>
              <span>Product name (optional)</span>
              <input
                name="productName"
                onChange={(event) => setSelectedProductName(event.target.value)}
                placeholder="Product or collection name"
                value={selectedProductName}
              />
            </label>
            <label>
              <span>What are you working on? <span className="required-mark" aria-hidden="true">*</span></span>
              <select defaultValue="" name="project" required>
                <option disabled value="">Choose a project type</option>
                <option>Home or renovation</option>
                <option>Commercial or hospitality</option>
                <option>Architectural project</option>
                <option>Something else</option>
              </select>
            </label>
            <label>
              <span>A few details <span className="required-mark" aria-hidden="true">*</span></span>
              <textarea name="message" placeholder="Tell us about the stone or space you have in mind..." required rows="3" />
            </label>
            <div className="form-submit-row">
              <button className="button button-dark" type="submit">
                Send an enquiry <ArrowIcon />
              </button>
              <span>Your email app opens; the draft sends only when you choose. * Required fields.</span>
            </div>
            {formMessage && (
              <p className="form-message" role="status">{formMessage}</p>
            )}
          </form>
        </section>
      </main>

      <footer className="site-footer stone-grain">
        <div className="footer-main">
          <div className="footer-brand">
            <BrandMark />
            <p>Natural stone, shaped by heritage and hand.</p>
          </div>
          <div className="footer-nav">
            <span>EXPLORE</span>
            <a href="#collections">Collections</a>
            <a href="#story">Our story</a>
            <a href="#applications">Stone applications</a>
          </div>
          <div className="footer-nav">
            <span>LET’S TALK</span>
            <a href="#enquire">Start an enquiry <ArrowIcon diagonal /></a>
            <a href="mailto:info.saibabastone@gmail.com">Email our team</a>
          </div>
        </div>
        <div className="footer-details-heading">
          <div>
            <span>VISIT OR GET IN TOUCH</span>
            <h2>Our locations &amp; contacts</h2>
          </div>
          <p>Speak with our team about stone, finishes and project details.</p>
        </div>
        <div className="footer-details">
          <section className="footer-detail-card">
            <h2><FooterSymbol name="building" />Corporate Headquarters</h2>
            <div className="footer-detail-row">
              <FooterSymbol name="pin" />
              <address>Nadanpur Mod, Baseri, Dholpur,<br />Rajasthan - 328022, India</address>
            </div>
          </section>
          <section className="footer-detail-card">
            <h2><FooterSymbol name="person" />Inquiries &amp; Logistics</h2>
            <div className="footer-detail-row">
              <FooterSymbol name="person" />
              <span>Mr. Santosh Garg, Mr. Mukul Garg</span>
            </div>
            <div className="footer-detail-row">
              <FooterSymbol name="phone" />
              <span><a href="tel:+919309046886">+91 93090 46886</a>, <a href="tel:+918905802640">+91 89058 02640</a></span>
            </div>
            <div className="footer-detail-row">
              <FooterSymbol name="mail" />
              <a href="mailto:info.saibabastone@gmail.com">info.saibabastone@gmail.com</a>
            </div>
          </section>
          <section className="footer-detail-card footer-manufacturing">
            <h2><FooterSymbol name="factory" />Other Manufacturing Unit</h2>
            <div className="footer-detail-row">
              <FooterSymbol name="pin" />
              <address><strong>Ambika Stone Industries</strong><br />Rundh ka pura, Sarmathura road,<br />Bari, Dholpur, Rajasthan - 328021, India</address>
            </div>
          </section>
        </div>
        <div className="footer-values" aria-label="Our values">
          <div className="footer-value">
            <FooterSymbol name="diamond" />
            <h3>Dholpur Stone</h3>
            <p>Natural sandstone shaped for architectural spaces</p>
          </div>
          <div className="footer-value">
            <FooterSymbol name="factory" />
            <h3>Architectural Stonework</h3>
            <p>Stone, jali, mehrabs and carved details</p>
          </div>
          <div className="footer-value">
            <FooterSymbol name="person" />
            <h3>Project Discussions</h3>
            <p>Talk through finish, application and requirements</p>
          </div>
          <div className="footer-value">
            <FooterSymbol name="heritage" />
            <h3>Heritage Craftsmanship</h3>
            <p>Natural stone and careful workmanship, rooted in Dholpur</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SHRI SAI BABA STONE INDUSTRIES</span>
          <span>HERITAGE SINCE 2010</span>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </>
  )
}

export default App

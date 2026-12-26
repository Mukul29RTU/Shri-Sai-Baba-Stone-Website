import { useEffect, useState } from 'react'
import './App.css'

const dummyStoneImages = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=85',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=85',
  'https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=1200&q=85',
]

const collections = [
  ...[
    ['Agra Red Sandstone', 'Shades of warm Agra red, suited to timeless architectural spaces.', 'Natural red tones'],
    ['Dholpur Beige Sandstone', 'Soft beige hues that bring a calm, understated warmth.', 'Warm beige tones'],
    ['Bansi Pink Sandstone', 'Gentle pink shades with a distinctive natural character.', 'Soft pink tones'],
    ['Dholpur Pink Sandstone', 'A classic Dholpur pink palette for expressive indoor and outdoor spaces.', 'Dholpur pink'],
  ].map(([name, detail, tag], index) => ({ name, type: 'Stone', enquiryCategory: name, detail, image: dummyStoneImages[index], imageAlt: `${name} placeholder stone photograph`, tag })),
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
  {
    name: 'Embossed Wall Tile',
    type: 'CNC Products',
    enquiryCategory: 'CNC Products - Embossed Wall Tile',
    detail: 'CNC-carved embossed sandstone tiles with raised patterns and dimensional detail for feature walls.',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85',
    imageAlt: 'Embossed decorative wall tile placeholder photograph',
    tag: 'CNC carved detail',
  },
]

const filters = ['All collections', 'Stone', 'Jali', 'Mehrab', 'Details', 'CNC Products']

function getPageFromPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/about-us') return 'about'
  if (path === '/our-team') return 'team'
  if (path === '/contact-us') return 'contact'
  if (path === '/infrastructure') return 'infrastructure'
  return 'home'
}

const stoneProducts = [
  { name: 'Agra Red Sandstone', colour: 'Shades of Agra red', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Both hand chiseled and machine cut (sawn)', tileSize: '27×27, 56×42, 56×27.5, 56×56, 56×84, 29×29, 29×60, 60×60, 60×45, 60×90; cut-to-size tiles', thickness: '15–22 mm (natural); 18, 20, 22 mm (calibrated)', slabSize: 'Cut-to-size slabs up to 200 cm length and 60 cm width', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85', finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
  { name: 'Dholpur Beige Sandstone', colour: 'Warm beige and soft earthy tones', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Hand chiseled and machine cut (sawn)', tileSize: 'Standard and custom sizes available', thickness: 'Natural and calibrated thickness options', slabSize: 'Cut-to-size slabs available on request', image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=85', finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
  { name: 'Bansi Pink Sandstone', colour: 'Soft, warm shades of pink', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Hand chiseled and machine cut (sawn)', tileSize: 'Standard and custom sizes available', thickness: 'Natural and calibrated thickness options', slabSize: 'Cut-to-size slabs available on request', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=85', finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
  { name: 'Dholpur Pink Sandstone', colour: 'Natural shades of Dholpur pink', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Hand chiseled and machine cut (sawn)', tileSize: 'Standard and custom sizes available', thickness: 'Natural and calibrated thickness options', slabSize: 'Cut-to-size slabs available on request', image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=1200&q=85', finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
]
const cncStoneDesigns = [
  {
    name: 'Jali Screens',
    products: [
      { name: 'Geometric Stone Jali', detail: 'Clean geometric patterns for screens, facades and partitions.', image: '/images/jali-screen-pavilion.jpg' },
      { name: 'Floral Motif Jali', detail: 'Decorative floral carving that brings texture and filtered light to a space.', image: '/images/stone-details-collage.jpg' },
      { name: 'Custom CNC Jali Panel', detail: 'Made-to-measure patterns and dimensions for your project.', image: '/images/carved-stone-ceiling.jpg' },
    ],
  },
  {
    name: 'Mehrabs',
    products: [
      { name: 'Carved Door Mehrab', detail: 'A distinctive stone surround with a graceful carved arch.', image: '/images/carved-archway.jpg' },
      { name: 'Floral Arch Mehrab', detail: 'An ornamental arch with detailed stonework for entrances and interiors.', image: '/images/sandstone-palace.jpg' },
      { name: 'Custom Entrance Mehrab', detail: 'Custom dimensions and CNC-carved details for a considered entrance.', image: '/images/carved-sandstone-courtyard.jpg' },
    ],
  },
  {
    name: 'Pillars & Columns',
    products: [
      { name: 'Carved Sandstone Pillar', detail: 'A shaped pillar with carved details for traditional and contemporary spaces.', image: '/images/carved-sandstone-courtyard.jpg' },
      { name: 'Decorative Stone Column', detail: 'A custom column profile for verandas, halls and architectural features.', image: '/images/carved-stone-ceiling.jpg' },
      { name: 'Custom CNC Column', detail: 'Made-to-order dimensions and patterns to complement your design.', image: '/images/stone-pavilion.jpg' },
    ],
  },
  {
    name: 'Stone Fountains',
    products: [
      { name: 'Courtyard Stone Fountain', detail: 'A natural stone feature designed for courtyards and garden spaces.', image: '/images/red-stone-waterfront.jpg' },
      { name: 'Tiered Garden Fountain', detail: 'A tiered focal point with custom stone profiles and detailing.', image: '/images/stone-pavilion.jpg' },
      { name: 'Custom Stone Water Feature', detail: 'Made-to-order forms and dimensions for your landscape project.', image: '/images/sandstone-palace.jpg' },
    ],
  },
  {
    name: 'Lamps & Lanterns',
    products: [
      { name: 'Carved Stone Lamp', detail: 'Decorative stonework designed to bring warmth and pattern to a space.', image: '/images/stone-details-collage.jpg' },
      { name: 'Jali Stone Lantern', detail: 'A patterned stone form that creates a soft play of light and shadow.', image: '/images/jali-screen-pavilion.jpg' },
      { name: 'Custom Stone Light', detail: 'A custom carved lighting feature tailored to your project.', image: '/images/carved-stone-ceiling.jpg' },
    ],
  },
]
const teamMembers = [
  { name: 'Team Member 1', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700&q=85' },
  { name: 'Team Member 2', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700&q=85' },
  { name: 'Team Member 3', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=700&q=85' },
  { name: 'Team Member 4', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=700&q=85' },
]
const craftGalleries = {
  Jali: [
    { name: 'Stone Jali Screens', detail: 'Decorative carved screens that filter daylight while adding privacy and traditional character.', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85' },
    { name: 'Geometric Jali', detail: 'Pattern-led stone screens for facades, courtyards and interior partitions.', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85' },
    { name: 'Custom Carved Jali', detail: 'Made-to-order patterns, dimensions and detailing for architectural projects.', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=85' },
  ],
  'CNC Products': [
    { name: 'Embossed Wall Tile', detail: 'Raised CNC-carved patterns bring depth, texture and a distinctive architectural finish to feature walls.', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85' },
    { name: 'Geometric Embossed Tile', detail: 'Precision-cut geometric relief patterns for contemporary and traditional wall applications.', image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=85' },
    { name: 'Custom CNC Wall Panel', detail: 'Custom patterns and dimensions crafted to complement your project and design vision.', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=85' },
  ],
  Mehrab: [
    { name: 'Carved Door Mehrab', detail: 'Distinctive stone door surrounds with graceful arches and handcrafted details.', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=85' },
    { name: 'Architectural Arch', detail: 'A timeless entrance feature designed to complement traditional and contemporary spaces.', image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=85' },
    { name: 'Custom Door Frame', detail: 'Made-to-measure stone frames with optional carved motifs and detailing.', image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=1200&q=85' },
  ],
}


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
  { name: 'Gangsaw Unit', detail: 'Large-format stone cutting and slab processing.', image: '/images/stone-pavilion.jpg', imageAlt: 'Stone pavilion with detailed stone construction' },
  { name: 'CNC Unit', detail: 'Precision shaping and detailed stone craftsmanship.', image: '/images/stone-details-collage.jpg', imageAlt: 'Close-up collage of carved stone details' },
  { name: 'Labour Unit', detail: 'A skilled team bringing care and experience to every stage.', image: '/images/carved-sandstone-courtyard.jpg', imageAlt: 'Handcrafted sandstone courtyard architecture' },
  { name: 'Material Unit', detail: 'Stone selection, storage and material handling.', image: '/images/heritage-roofline.jpg', imageAlt: 'Heritage sandstone architecture and roofline' },
]

function BrandMark({ onClick }) {
  return (
    <a className="brand" href="/" onClick={onClick} aria-label="Shri Sai Baba Stone Industries home">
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

function OurTeamPage() {
  return (
    <>
      <PageHeading
        variant="team"
        eyebrow="OUR TEAM"
        title={<>The people behind<br /><em>our craft.</em></>}
        description="Meet the team supporting our stone craftsmanship, manufacturing and project work."
      />
      <TeamContent />
    </>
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

function PageHeading({ eyebrow, title, description, variant = 'default' }) {
  return (
    <section className={`content-page-heading content-page-heading--${variant} stone-grain`}>
      <p className="eyebrow"><span /> {eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  )
}

function AboutContent({ compact = false }) {
  return (
    <section className={`story-section stone-grain${compact ? ' about-page-story' : ''}`} id="story">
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
          Shri Sai Baba Stone Industries is a Dholpur sandstone manufacturer and supplier in India. Since 1995, we have brought the natural warmth and character of Indian sandstone to residential, commercial and architectural projects. Our range includes Dholpur Beige, Dholpur Pink, Agra Red, Bansi Pink and White Mint, alongside stone jali, door mehrabs, 3D wall tile and made-to-order architectural details.
        </p>
        <div className="story-subcontractor">
          <span className="story-subcontractor-label">FOR BUILDERS &amp; SUBCONTRACTORS</span>
          <p>We support contractors, builders and project teams with stone material supply, custom sizes and finishes, fabrication coordination and planned dispatches. Share your drawings, BOQ or site requirements to discuss a suitable supply or subcontract scope.</p>
        </div>
      </div>
    </section>
  )
}

function InfrastructureContent({ compact = false }) {
  return (
    <section className={`infrastructure-section ${compact ? 'infrastructure-home-section' : 'infrastructure-page-section'}`} id="infrastructure">
      <div className="infrastructure-inner">
        <div className="infrastructure-heading">
          <div>
            <p className="eyebrow"><span /> OUR INFRASTRUCTURE</p>
            <h2>Built for precision. <em>Powered by people.</em></h2>
          </div>
        </div>
        <div className="infrastructure-grid">
          {infrastructureUnits.map((unit) => (
            <article className="infrastructure-card" key={unit.name}>
              <div className="infrastructure-image-wrap">
                <img src={unit.image} alt={unit.imageAlt} loading="lazy" />
              </div>
              {!compact && <div className="infrastructure-card-copy">
                <h3>{unit.name}</h3>
                <p>{unit.detail}</p>
              </div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function AboutPage() {
  return (
    <>
      <PageHeading
        variant="about"
        eyebrow="OUR STORY"
        title={<>Rooted in Dholpur.<br /><em>Made for lasting spaces.</em></>}
        description="Discover the people, craft and natural stone behind Shri Sai Baba Stone Industries."
      />
      <AboutContent compact />
    </>
  )
}

function TeamContent() {
  return (
    <section className="infrastructure-section team-section" id="our-team">
      <div className="infrastructure-inner">
        <div className="infrastructure-heading">
          <div>
            <p className="eyebrow"><span /> OUR TEAM</p>
            <h2>People behind <em>the craft.</em></h2>
          </div>
          <p>Meet the people behind our stone craftsmanship, manufacturing and project support.</p>
        </div>
        <div className="team-grid">
          {teamMembers.map((member) => (
            <article className="team-card" key={member.name}>
              <img src={member.image} alt={`Placeholder portrait for ${member.name}`} loading="lazy" />
              <div className="team-card-copy">
                <h3>{member.name}</h3>
                <p className="team-designation">{member.designation}</p>
                <p>Email: {member.email}</p>
                <p>Contact: {member.contact}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function EnquiryForm({ onSubmit, selectedInterest, onInterestChange, selectedProductName, onProductNameChange, formMessage }) {
  return (
    <form className="enquiry-form" onSubmit={onSubmit}>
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
        <select name="interest" value={selectedInterest} onChange={(event) => onInterestChange(event.target.value)}>
          <option>Not sure yet</option><option>Dholpur sandstone</option><option>Polished finish</option><option>Sandblasted finish</option><option>Stone slabs</option><option>Stone jali</option><option>Door mehrabs</option><option>Decorative stonework</option>
        </select>
      </label>
      <label><span>Product name (optional)</span><input name="productName" onChange={(event) => onProductNameChange(event.target.value)} placeholder="Product or collection name" value={selectedProductName} /></label>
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
  )
}

function ContactPage({ onSubmit, selectedInterest, onInterestChange, selectedProductName, onProductNameChange, formMessage }) {
  return (
    <>
      <PageHeading
        variant="contact"
        eyebrow="CONTACT US"
        title={<>Let’s talk about<br /><em>your next project.</em></>}
        description="Connect with our team for sandstone, architectural details and project supply enquiries."
      />
      <section className="contact-page-content">
        <div className="contact-page-information">
          <div className="contact-page-direct">
            <p className="eyebrow"><span /> GET IN TOUCH</p>
            <h2>We’re here to help.</h2>
            <a href="tel:+919309046886">+91 93090 46886</a>
            <a href="tel:+918905802640">+91 89058 02640</a>
            <a href="mailto:info.saibabastone@gmail.com">info.saibabastone@gmail.com</a>
            <a className="contact-map-button" href="https://www.google.com/maps/place/Shri+Sai+Baba+Stone+Industries/@26.7209298,77.5475214,17z/" target="_blank" rel="noreferrer">View on Google Maps ↗</a>
          </div>
          <div className="contact-page-locations">
            <article>
              <span className="location-type">HEAD OFFICE</span>
              <h3>Shri Sai Baba Stone Industries</h3>
              <address>Nadanpur Mod, Baseri, Dholpur, Rajasthan - 328022, India</address>
              <a href="https://www.google.com/maps/place/Shri+Sai+Baba+Stone+Industries/@26.7209298,77.5475214,17z/" target="_blank" rel="noreferrer">View on Google Maps ↗</a>
            </article>
            <article>
              <span className="location-type">MANUFACTURING UNIT</span>
              <h3>Ambika Stone Industries</h3>
              <address>Rundh ka pura, Sarmathura Road, Bari, Dholpur, Rajasthan - 328021, India</address>
              <a href="https://www.google.com/maps/search/?api=1&query=Ambika+Stone+Industries+Rundh+ka+pura+Bari+Dholpur+Rajasthan+328021" target="_blank" rel="noreferrer">View on Google Maps ↗</a>
            </article>
          </div>
        </div>
        <div className="contact-page-form-panel">
          <h2>Send an enquiry</h2>
          <p>Tell us a little about your project and our team will be in touch.</p>
          <EnquiryForm onSubmit={onSubmit} selectedInterest={selectedInterest} onInterestChange={onInterestChange} selectedProductName={selectedProductName} onProductNameChange={onProductNameChange} formMessage={formMessage} />
        </div>
      </section>
    </>
  )
}

function InfrastructurePage() {
  return (
    <>
      <PageHeading
        variant="infrastructure"
        eyebrow="OUR INFRASTRUCTURE"
        title={<>Built for precision.<br /><em>Powered by people.</em></>}
        description="Meet the facilities and skilled teams supporting every stage of our stone manufacturing."
      />
      <InfrastructureContent />
    </>
  )
}

function App() {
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

  const visibleCollections =
    activeFilter === 'All collections'
      ? collections
      : collections.filter((item) => item.type === activeFilter)
  const activeCncCategory = cncStoneDesigns.find((item) => item.name === activeCncDesign) || cncStoneDesigns[0]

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

  function openCollection(item) { setSelectedCollection(item); setActiveFinish('Natural'); window.scrollTo({ top: 0, behavior: 'smooth' }) }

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
    if (hash) {
      window.requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }))
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <>
      <div className="announcement stone-grain">
        <div className="announcement-copy">
          <span>HERITAGE SINCE 2010</span>
          <span className="announcement-divider" aria-hidden="true">✦</span>
          <span>CRAFTED IN DHOLPUR, INDIA</span>
        </div>
        <div className="announcement-contact">
          <a href="tel:+919309046886"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>+91 93090 46886</span></a>
          <a href="tel:+918905802640"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>+91 89058 02640</span></a>
          <a href="mailto:info.saibabastone@gmail.com"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg><span>info.saibabastone@gmail.com</span></a>
        </div>
        <div className="announcement-social" aria-label="Social media links">
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.7" cy="6.5" r="1"/></svg>
          </a>
          <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v10M5 5.2v.1M10 19v-6c0-2 1.1-3.3 3-3.3s3 1.3 3 3.3v6M10 10v9M3.8 9h2.4M3.8 19h2.4M8.8 19h2.4M14.8 19h2.4"/><circle cx="5" cy="5.2" r="1.2"/></svg>
          </a>
          <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.8l.4-3.2h-3.2V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.2H7.3V13h2.8v8"/></svg>
          </a>
          <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="m10 9 5.2 3-5.2 3z"/></svg>
          </a>
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <BrandMark onClick={(event) => navigatePage(event, 'home')} />
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => { setProductMenuDismissed(false); setMenuOpen(!menuOpen) }}
          >
            <span />
            <span />
          </button>
          <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
            <a href="/" onClick={(event) => navigatePage(event, 'home')}>Home</a>
            <div
              className={productMenuDismissed ? 'nav-products is-dismissed' : 'nav-products'}
              onMouseEnter={() => setProductMenuDismissed(false)}
              onFocusCapture={() => setProductMenuDismissed(false)}
            >
              <a className="nav-products-link" href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Products</a>
              <div className="product-dropdown">
                {collections.slice(0, 4).map((item, index) => (
                  <a href="/#collections" key={item.name} onClick={(event) => openProductFromNavigation(event, item)}>
                    {['Red', 'Dholpur Beige', 'Bansi Pink', 'Dholpur Pink'][index]}
                  </a>
                ))}
              </div>
            </div>
            <div
              className={productMenuDismissed ? 'nav-company is-dismissed' : 'nav-company'}
              onMouseEnter={() => setProductMenuDismissed(false)}
              onFocusCapture={() => setProductMenuDismissed(false)}
            >
              <a className="nav-company-link" href="/about-us" onClick={(event) => navigatePage(event, 'about')}>Company</a>
              <div className="company-dropdown">
                <a href="/about-us" onClick={(event) => navigatePage(event, 'about')}>About Us</a>
                <a href="/our-team" onClick={(event) => navigatePage(event, 'team')}>Our Team</a>
                <a href="/infrastructure" onClick={(event) => navigatePage(event, 'infrastructure')}>Infrastructure</a>
              </div>
            </div>
            <a href="/contact-us" onClick={(event) => navigatePage(event, 'contact')}>Contact Us</a>
            <a className="nav-contact" href="#enquire" onClick={(event) => { event.preventDefault(); closeMenu(); setEnquiryOpen(true) }}>
              Start an enquiry <ArrowIcon />
            </a>
          </nav>
        </div>
      </header>

      <main>
        {page === 'about' ? (
          <AboutPage />
        ) : page === 'team' ? (
          <OurTeamPage />
        ) : page === 'contact' ? (
          <ContactPage
            onSubmit={handleEnquirySubmit}
            selectedInterest={selectedInterest}
            onInterestChange={setSelectedInterest}
            selectedProductName={selectedProductName}
            onProductNameChange={setSelectedProductName}
            formMessage={formMessage}
          />
        ) : page === 'infrastructure' ? (
          <InfrastructurePage />
        ) : selectedCollection ? (
          <section className="catalogue-page stone-grain" aria-label={`${selectedCollection.name} details`}>
            <div className="catalogue-page-inner">
              <button className="catalogue-back" type="button" onClick={() => { setSelectedCollection(null); setZoomImage(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>← Back to all collections</button>
              {selectedCollection.type === 'Stone' ? (() => {
                const stone = stoneProducts.find((item) => item.name === selectedCollection.name) || stoneProducts[0]
                return <>
                  <div className="catalogue-modal-heading"><p className="eyebrow"><span /> NATURAL SANDSTONE COLLECTION</p><h2>{stone.name}</h2><p>Explore the natural character, available finishes and specifications of this stone.</p></div>
                  <div className="stone-detail-layout">
                    <button className="stone-detail-main-image" type="button" onClick={() => setZoomImage(stone.image)}><img src={stone.image} alt={`${stone.name} placeholder photograph`} /><span>Click to enlarge ↗</span></button>
                    <div className="stone-specifications"><h3>Specifications</h3><dl>
                      {[['COLOUR', stone.colour], ['AVAILABILITY', stone.availability], ['EDGES', stone.edges], ['TILE SIZE (cms)', stone.tileSize], ['THICKNESS', stone.thickness], ['SLAB SIZE (cms)', stone.slabSize]].map(([label, value]) => <div className="spec-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                    </dl></div>
                  </div>
                  <div className="finish-gallery">
                    <div className="finish-heading"><h3>Surfaces & formats</h3><p>Choose a finish to explore the available look.</p></div>
                    <div className="finish-tabs">{stone.finishes.map((finish) => <button type="button" className={activeFinish === finish ? 'active' : ''} key={finish} onClick={() => setActiveFinish(finish)}>{finish}</button>)}</div>
                    <div className="finish-image-grid">{[0, 1, 2].map((n) => <button type="button" key={n} onClick={() => setZoomImage(`https://images.unsplash.com/photo-${['1600607687939-ce8a6c25118c', '1600566753086-00f18fb6b3ea', '1600607687920-4e2a09cf159d'][n]}?w=1600&q=90`)}><img src={`https://images.unsplash.com/photo-${['1600607687939-ce8a6c25118c', '1600566753086-00f18fb6b3ea', '1600607687920-4e2a09cf159d'][n]}?w=700&q=80`} alt={`${stone.name} ${activeFinish} placeholder ${n + 1}`} /><span>{activeFinish} · View larger</span></button>)}</div>
                  </div>
                  <div className="finish-gallery cnc-design-gallery">
                    <div className="finish-heading"><h3>CNC carved designs</h3><p>Choose a design category available in {stone.name}.</p></div>
                    <div className="finish-tabs">{cncStoneDesigns.map((design) => <button type="button" className={activeCncDesign === design.name ? 'active' : ''} key={design.name} onClick={() => setActiveCncDesign(design.name)}>{design.name}</button>)}</div>
                    <div className="craft-gallery-grid cnc-product-grid">{activeCncCategory.products.map((product) => (
                      <article key={product.name}>
                        <button type="button" onClick={() => setZoomImage(product.image)}>
                          <img src={product.image} alt={`${product.name} design inspiration in ${stone.name}`} />
                          <span>View design ↗</span>
                        </button>
                        <h3>{product.name}</h3>
                        <p>{product.detail}</p>
                      </article>
                    ))}</div>
                  </div>
                </>
              })() : <>
                <div className="catalogue-modal-heading"><p className="eyebrow"><span /> HANDCRAFTED ARCHITECTURAL DETAILS</p><h2>{selectedCollection.name}</h2><p>{selectedCollection.detail}</p></div>
                <div className="craft-gallery-grid">{(craftGalleries[selectedCollection.type] || [{name:selectedCollection.name,detail:selectedCollection.detail,image:selectedCollection.image}]).map((craft) => <article key={craft.name}><button type="button" onClick={() => setZoomImage(craft.image)}><img src={craft.image} alt={`${craft.name} placeholder photograph`} /><span>Click to zoom ↗</span></button><h3>{craft.name}</h3><p>{craft.detail}</p></article>)}</div>
              </>}
              <div className="catalogue-modal-actions"><button className="button button-gold" type="button" onClick={() => selectCollectionForEnquiry(selectedCollection)}>Enquire about this product <ArrowIcon /></button></div>
            </div>
          </section>
        ) : (
          <>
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
              <a className="text-link" href="/about-us" onClick={(event) => navigatePage(event, 'about')}>A little about us <span>↓</span></a>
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
              <h2>Stone, in all <em>its expressions.</em></h2>
            </div>
          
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
                  onClick={(event) => { event.preventDefault(); openCollection(item) }}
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
                    onClick={(event) => { event.preventDefault(); openCollection(item) }}
                  >
                    <ArrowIcon diagonal />
                  </a>
                </div>
              </article>
            ))}
          </div>
          </div>
        </section>

        <AboutContent />

        <section className="craft-section stone-grain" id="applications">
          <div className="craft-top">
            <div>
              <p className="eyebrow"><span /> STONE FOR YOUR SPACE </p>
              <h2>A natural fit for <em>every space.</em></h2>
            </div>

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

        <InfrastructureContent compact />

        <section className="stats-section" id="testimonials">
          <div className="stats-inner">
            <div className="stats-heading">
              <p className="eyebrow"><span /> OUR JOURNEY IN NUMBERS</p>
              <h2>Experience you can trust.<br /><em>Strength you can count on.</em></h2>
            </div>

            <div className="stats-grid">
              <article className="stat-card stat-card-featured">
                <span className="stat-number">15<span>+</span></span>
                <span className="stat-label">Years of experience</span>
                <span className="stat-detail">Established in 2010</span>
              </article>
              <article className="stat-card">
                <span className="stat-number">XX<span>+</span></span>
                <span className="stat-label">Clients served</span>
                <span className="stat-detail">Across projects and locations</span>
              </article>
              <article className="stat-card">
                <span className="stat-number">XX<span>%</span></span>
                <span className="stat-label">Client satisfaction</span>
                <span className="stat-detail">Replace with verified rate</span>
              </article>
              <article className="stat-card">
                <span className="stat-number">XX<span>+</span></span>
                <span className="stat-label">Production</span>
                <span className="stat-detail">Add capacity and unit</span>
              </article>
              <article className="stat-card">
                <span className="stat-number">XX<span>+</span></span>
                <span className="stat-label">Skilled workforce</span>
                <span className="stat-detail">Craftsmanship in every detail</span>
              </article>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer className="site-footer stone-grain" id="contact">
        <div className="footer-inner">
          <div className="footer-main">
            <div className="footer-location-group">
              <div className="footer-locations">
                <div className="footer-location-card">
                  <span className="location-type">HEAD OFFICE</span>
                  <h3>Shri Sai Baba Stone Industries</h3>
                  <p>Nadanpur Mod, Baseri, Dholpur, Rajasthan - 328022, India</p>
                  <a href="https://www.google.com/maps/place/Shri+Sai+Baba+Stone+Industries/@26.7209298,77.5475214,17z/" target="_blank" rel="noreferrer">VIEW ON GOOGLE MAPS ↗</a>
                </div>
                <div className="footer-location-card">
                  <span className="location-type">MANUFACTURING UNIT</span>
                  <h3>Ambika Stone Industries</h3>
                  <p>Rundh ka pura, Sarmathura Road, Bari, Dholpur, Rajasthan - 328021, India</p>
                  <a href="https://www.google.com/maps/search/?api=1&query=Ambika+Stone+Industries+Rundh+ka+pura+Bari+Dholpur+Rajasthan+328021" target="_blank" rel="noreferrer">VIEW ON GOOGLE MAPS ↗</a>
                </div>
              </div>
            </div>

            <div className="footer-column">
              <span className="footer-column-heading">OUR PRODUCTS</span>
              <a href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Agra Red Sandstone</a>
              <a href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Dholpur Beige Sandstone</a>
              <a href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Bansi Pink Sandstone</a>
              <a href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Dholpur Pink Sandstone</a>
              <a href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Embossed Wall Tile</a>
              <a href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Stone Jali &amp; Mehrab</a>
            </div>

            <div className="footer-column">
              <span className="footer-column-heading">QUICK LINKS</span>
              <a href="/" onClick={(event) => navigatePage(event, 'home')}>Home</a>
              <a href="/about-us" onClick={(event) => navigatePage(event, 'about')}>About Us</a>
              <a href="/#collections" onClick={(event) => navigatePage(event, 'home', 'collections')}>Collections</a>
              <a href="/#applications" onClick={(event) => navigatePage(event, 'home', 'applications')}>Applications</a>
              <a href="/infrastructure" onClick={(event) => navigatePage(event, 'infrastructure')}>Infrastructure</a>
            </div>

            <div className="footer-column footer-contact">
              <span className="footer-column-heading">CONTACT</span>
              <a href="tel:+919309046886"><svg className="footer-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>+91 93090 46886</span></a>
              <a href="tel:+918905802640"><svg className="footer-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-2l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z"/></svg><span>+91 89058 02640</span></a>
              <span className="footer-contact-label footer-email-label">EMAIL</span>
              <a href="mailto:info.saibabastone@gmail.com"><svg className="footer-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg><span>info.saibabastone@gmail.com</span></a>
              <button className="footer-enquiry-link" type="button" onClick={() => setEnquiryOpen(true)}>SEND AN ENQUIRY <span>↗</span></button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} SHRI SAI BABA STONE INDUSTRIES</span>
            <span>CRAFTED IN DHOLPUR, INDIA</span>
            <div className="footer-social-row" aria-label="Social media links">
              <div className="footer-social-links">
                <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle className="social-dot" cx="17.7" cy="6.5" r="1"/></svg>
                </a>
                <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v10M5 5.2v.1M10 19v-6c0-2 1.1-3.3 3-3.3s3 1.3 3 3.3v6M10 10v9M3.8 9h2.4M3.8 19h2.4M8.8 19h2.4M14.8 19h2.4"/><circle cx="5" cy="5.2" r="1.2"/></svg>
                </a>
                <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.8l.4-3.2h-3.2V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.2H7.3V13h2.8v8"/></svg>
                </a>
                <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="4"/><path className="social-fill" d="m10 9 5.2 3-5.2 3z"/></svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {zoomImage && <div className="image-zoom-backdrop" role="presentation" onClick={() => setZoomImage(null)}><button type="button" aria-label="Close enlarged image" onClick={() => setZoomImage(null)}>×</button><img src={zoomImage} alt="Enlarged placeholder product photograph" /></div>}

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
            <EnquiryForm
              onSubmit={handleEnquirySubmit}
              selectedInterest={selectedInterest}
              onInterestChange={setSelectedInterest}
              selectedProductName={selectedProductName}
              onProductNameChange={setSelectedProductName}
              formMessage={formMessage}
            />
          </section>
        </div>
      )}
    </>
  )
}

export default App

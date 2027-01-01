import { useState } from 'react'
import { optimizeCloudinaryUrl } from '../services/api.js'
import { getTelephoneHref } from '../siteSettings.js'
import { EnquiryForm } from '../components/Enquiry.jsx'
import { AboutContent, InfrastructureContent, PageHeading, TeamContent } from '../components/SharedSections.jsx'

export function AboutPage() {
  return (
    <>
      <PageHeading variant="about" eyebrow="OUR STORY" title={<>Rooted in Dholpur.<br /><em>Made for lasting spaces.</em>
      </>} description="Discover the people, craft and natural stone behind Shri Sai Baba Stone Industries." />
      <AboutContent compact />
    </>
  )
}

export function TeamPage() {
  return (
    <>
      <PageHeading variant="team" eyebrow="OUR TEAM" title={<>The people behind<br /><em>our craft.</em></>} description="Meet the team supporting our dholpur stone craftsmanship, manufacturing, operations and project work." />
      <TeamContent />
    </>
  )
}

export function InfrastructurePage({ units }) {
  return (
    <>
      <PageHeading variant="infrastructure" eyebrow="OUR INFRASTRUCTURE" title={<>Built for precision.<br /><em>Powered by people.</em></>} description="Meet the facilities and skilled teams supporting every stage of our stone manufacturing." />
      <InfrastructureContent units={units} />
    </>
  )
}

export function ProjectsPage({ projects = [], setZoomImage }) {
  return (
    <>
      <PageHeading variant="infrastructure" eyebrow="OUR WORK" title={<>Crafted across<br /><em>real spaces.</em></>} description="A visual gallery of sandstone and architectural stonework from our completed and ongoing projects." />
      <section className="catalogue-page stone-grain">
        <div className="catalogue-page-inner">
          {projects.length === 0 ? (
            <p style={{ color: '#6b655e', textAlign: 'center', padding: '40px 0' }}>
              Project photographs will appear here once uploaded from the Admin Portal.
            </p>
          ) : (
            <div className="craft-gallery-grid">
              {projects.map((item) => (
                <article key={item.id ?? item.image}>
                  <button
                    type="button"
                    onClick={() => setZoomImage?.(optimizeCloudinaryUrl(item.image, 1600))}
                  >
                    <img
                      src={optimizeCloudinaryUrl(item.image, 900)}
                      alt={item.title || 'Project photograph'}
                      loading="lazy"
                    />
                    <span>Click to enlarge ↗</span>
                  </button>
                  {item.title && <h3>{item.title}</h3>}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export function BlogPage({ blogs = [], setZoomImage }) {
  const [selectedBlog, setSelectedBlog] = useState(null)

  if (selectedBlog) {
    return (
      <section className="catalogue-page stone-grain" aria-label={selectedBlog.title}>
        <div className="catalogue-page-inner" style={{ maxWidth: '860px' }}>
          <button className="catalogue-back" type="button" onClick={() => setSelectedBlog(null)}>
            ← Back to all blogs
          </button>
          <div className="catalogue-modal-heading">
            <p className="eyebrow"><span /> JOURNAL &amp; INSIGHTS</p>
            <h2>{selectedBlog.title}</h2>
          </div>
          {selectedBlog.image && (
            <button
              type="button"
              className="stone-detail-main-image"
              style={{ width: '100%', maxHeight: '460px', marginBottom: '24px' }}
              onClick={() => setZoomImage?.(optimizeCloudinaryUrl(selectedBlog.image, 1600))}
            >
              <img
                src={optimizeCloudinaryUrl(selectedBlog.image, 1200)}
                alt={selectedBlog.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }}
              />
              <span>Click to enlarge ↗</span>
            </button>
          )}
          <div style={{ fontSize: '1.05rem', lineHeight: 1.75, color: '#2b2622', whiteSpace: 'pre-line' }}>
            {selectedBlog.description}
          </div>
        </div>
      </section>
    )
  }

  return (
    <>
      <PageHeading variant="about" eyebrow="OUR BLOG" title={<>Stories from<br /><em>the stone yard.</em></>} description="Articles, architectural notes, and updates from Shri Sai Baba Stone Industries." />
      <section className="catalogue-page stone-grain">
        <div className="catalogue-page-inner">
          {blogs.length === 0 ? (
            <p style={{ color: '#6b655e', textAlign: 'center', padding: '40px 0' }}>
              Blog posts will appear here once published from the Admin Portal.
            </p>
          ) : (
            <div className="craft-gallery-grid">
              {blogs.map((post) => (
                <article key={post.id ?? post.slug}>
                  <button type="button" onClick={() => { setSelectedBlog(post); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                    <img
                      src={optimizeCloudinaryUrl(post.image || '/images/sandstone-palace.jpg', 900)}
                      alt={post.title}
                      loading="lazy"
                    />
                    <span>Read article ↗</span>
                  </button>
                  <h3>{post.title}</h3>
                  <p>{post.description.length > 140 ? `${post.description.slice(0, 140)}…` : post.description}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export function ContactPage({ onSubmit, selectedInterest, onInterestChange, selectedProductName, onProductNameChange, formMessage, submitting = false, siteSettings }) {
  return (
    <>
      <PageHeading variant="contact" eyebrow="CONTACT US" title={<>Let’s talk about<br /><em>your next project.</em></>} description="Connect with our team for sandstone, architectural details and project supply enquiries." />
      <section className="contact-page-content">
        <div className="contact-page-information">
          <div className="contact-page-direct">
            <p className="eyebrow"><span /> GET IN TOUCH</p>
            <h2>We’re here to help.</h2>
            <a href={getTelephoneHref(siteSettings.primaryPhone)}>{siteSettings.primaryPhone}</a>
            <a href={getTelephoneHref(siteSettings.secondaryPhone)}>{siteSettings.secondaryPhone}</a>
            <a href={`mailto:${siteSettings.contactEmail}`}>{siteSettings.contactEmail}</a>
            <a className="contact-map-button" href={siteSettings.locations[0].mapUrl} target="_blank" rel="noreferrer">View on Google Maps ↗</a>
          </div>
          <div className="contact-page-locations">
            {siteSettings.locations.map((location) => (
              <article key={location.type}><span className="location-type">{location.type}</span><h3>{location.name}</h3><address>{location.address}</address><a href={location.mapUrl} target="_blank" rel="noreferrer">View on Google Maps ↗</a></article>
            ))}
          </div>
        </div>
        <div className="contact-page-form-panel">
          <h2>Send an enquiry</h2>
          <p>Tell us a little about your project and our team will be in touch.</p>
          <EnquiryForm onSubmit={onSubmit} selectedInterest={selectedInterest} onInterestChange={onInterestChange} selectedProductName={selectedProductName} onProductNameChange={onProductNameChange} formMessage={formMessage} submitting={submitting} />
        </div>
      </section>
    </>
  )
}

import { getTelephoneHref } from '../siteSettings.js'
import { EnquiryForm } from '../components/Enquiry.jsx'
import { AboutContent, InfrastructureContent, PageHeading, TeamContent } from '../components/SharedSections.jsx'

export function AboutPage() {
  return (
    <>
      <PageHeading variant="about" eyebrow="OUR STORY" title={<>Rooted in Dholpur.<br /><em>Made for lasting spaces.</em></>} description="Discover the people, craft and natural stone behind Shri Sai Baba Stone Industries." />
      <AboutContent compact />
    </>
  )
}

export function TeamPage() {
  return (
    <>
      <PageHeading variant="team" eyebrow="OUR TEAM" title={<>The people behind<br /><em>our craft.</em></>} description="Meet the team supporting our stone craftsmanship, manufacturing and project work." />
      <TeamContent />
    </>
  )
}

export function InfrastructurePage() {
  return (
    <>
      <PageHeading variant="infrastructure" eyebrow="OUR INFRASTRUCTURE" title={<>Built for precision.<br /><em>Powered by people.</em></>} description="Meet the facilities and skilled teams supporting every stage of our stone manufacturing." />
      <InfrastructureContent />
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

import { ArrowIcon } from './Icons.jsx'

export function EnquiryForm({ onSubmit, selectedInterest, onInterestChange, selectedProductName, onProductNameChange, formMessage, submitting = false }) {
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
          <option>Not sure yet</option><option>Dholpur sandstone</option><option>Agra Red Sandstone</option><option>Dholpur Beige Sandstone</option><option>Bansi Pink Sandstone</option><option>Dholpur Pink Sandstone</option><option>Polished finish</option><option>Sandblasted finish</option><option>Stone slabs</option><option>Stone jali</option><option>Door mehrabs</option><option>Decorative stonework</option><option>CNC Products - Embossed Wall Tile</option>
        </select>
      </label>
      <label><span>Product name (optional)</span><input name="productName" onChange={(event) => onProductNameChange(event.target.value)} placeholder="Product or collection name" value={selectedProductName} /></label>
      <label><span>What are you working on? <span className="required-mark" aria-hidden="true">*</span></span>
        <select defaultValue="" name="project" required><option disabled value="">Choose a project type</option><option>Home or renovation</option><option>Commercial or hospitality</option><option>Architectural project</option><option>Something else</option></select>
      </label>
      <label><span>A few details <span className="required-mark" aria-hidden="true">*</span></span><textarea name="message" placeholder="Tell us about the stone or space you have in mind..." required rows="3" /></label>
      <div className="form-submit-row">
        <button className="button button-gold" type="submit" disabled={submitting}>{submitting ? 'Sending enquiry...' : 'Send enquiry'} <ArrowIcon /></button>
        <span>Our team will review your enquiry and get back to you. * Required fields.</span>
      </div>
      {formMessage && <p className="form-message" role="status">{formMessage}</p>}
    </form>
  )
}

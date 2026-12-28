import { useState } from 'react'
import AdminIcon from './AdminIcon.jsx'

export function InquiryTable({ inquiries, onStatusChange, compact = false }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr><th>CONTACT</th><th>INTERESTED IN</th><th>RECEIVED</th><th>STATUS</th><th aria-label="Actions" /></tr></thead>
        <tbody>{inquiries.map((item) => (
          <tr key={item.id}>
            <td><div className="admin-contact-cell"><span className={`admin-contact-avatar ${item.color}`}>{item.initials}</span><span><strong>{item.name}</strong><small>{item.company}</small></span></div></td>
            <td><span className="admin-inquiry-product">{item.product}</span><small className="admin-inquiry-id">{item.id}</small></td>
            <td className="admin-received">{item.date}</td>
            <td><select className={`admin-status-select status-${item.status.toLowerCase().replace(' ', '-')}`} value={item.status} aria-label={`Status for ${item.name}`} onChange={(event) => onStatusChange(item.id, event.target.value)}><option>New</option><option>In progress</option><option>Replied</option></select></td>
            <td><button className="admin-row-action" type="button" aria-label={`More actions for ${item.name}`} onClick={() => onStatusChange(item.id, item.status === 'New' ? 'In progress' : 'Replied')}>···</button></td>
          </tr>
        ))}</tbody>
      </table>
      {compact && <div className="admin-table-foot">Showing {inquiries.length} of 248 inquiries <span>Sample data</span></div>}
    </div>
  )
}

function StatCard({ label, value, detail, trend, icon, accent }) {
  return (
    <article className={`admin-stat-card${accent ? ' is-accent' : ''}`}>
      <div className="admin-stat-top"><span>{label}</span><span className="admin-stat-icon"><AdminIcon name={icon} size={17} /></span></div>
      <strong>{value}</strong><div className="admin-stat-detail">{trend && <b>{trend === 'up' ? '↗' : '↘'}</b>}{detail}</div>
    </article>
  )
}

export function OverviewPage({ user, inquiries, products, onNavigate, onStatusChange }) {
  const newCount = inquiries.filter((item) => item.status === 'New').length
  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}</span><h1>Good morning, {user.name.split(' ')[0]} <span>✦</span></h1><p>Here's what's happening with your business today.</p></div><button className="admin-button admin-button-primary" type="button" onClick={() => onNavigate('products')}><AdminIcon name="plus" size={16} /> Manage products</button></div>
      <div className="admin-stats-grid">
        <StatCard label="Total inquiries" value="248" detail="+12.8% from last month" trend="up" icon="inbox" />
        <StatCard label="New inquiries" value={String(newCount + 6).padStart(2, '0')} detail="Needs your attention" icon="bell" accent />
        <StatCard label="Published products" value={String(products.filter((product) => product.status === 'Published').length + 8).padStart(2, '0')} detail="Across 4 collections" icon="box" />
        <StatCard label="Website visits" value="1,284" detail="+8.2% from last month" trend="up" icon="layout" />
      </div>
      <section className="admin-card admin-recent-card"><div className="admin-card-heading"><div><h2>Recent inquiries</h2><p>Stay close to every new project.</p></div><button className="admin-text-action" type="button" onClick={() => onNavigate('inquiries')}>View all inquiries <span>→</span></button></div><InquiryTable inquiries={inquiries.slice(0, 4)} onStatusChange={onStatusChange} compact /></section>
      <div className="admin-dashboard-grid">
        <section className="admin-card admin-activity-card"><div className="admin-card-heading"><div><h2>Enquiry activity</h2><p>Interest over the past 30 days</p></div><select aria-label="Activity date range" defaultValue="30 days"><option>30 days</option><option>7 days</option><option>12 months</option></select></div><div className="admin-chart-summary"><strong>86</strong><span><b>↑ 12.8%</b> vs. previous month</span></div><div className="admin-chart"><div className="admin-chart-y"><span>40</span><span>30</span><span>20</span><span>10</span><span>0</span></div><svg viewBox="0 0 640 190" preserveAspectRatio="none" role="img" aria-label="Inquiry activity trending upward over 30 days"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#64717c" stopOpacity=".16" /><stop offset="100%" stopColor="#64717c" stopOpacity="0" /></linearGradient></defs><path className="admin-chart-area" d="M0 150 C35 138 38 145 66 132 S101 120 132 130 S165 106 198 114 S231 128 264 96 S297 111 330 90 S363 99 396 72 S429 95 462 74 S495 84 528 52 S561 68 594 35 S621 40 640 21 V190 H0Z" /><path className="admin-chart-line" d="M0 150 C35 138 38 145 66 132 S101 120 132 130 S165 106 198 114 S231 128 264 96 S297 111 330 90 S363 99 396 72 S429 95 462 74 S495 84 528 52 S561 68 594 35 S621 40 640 21" /></svg><div className="admin-chart-x"><span>Dec 1</span><span>Dec 7</span><span>Dec 14</span><span>Dec 21</span><span>Dec 27</span></div></div></section>
        <section className="admin-card admin-quick-card"><div className="admin-card-heading"><div><h2>Quick actions</h2><p>Common tasks, one click away</p></div></div><button type="button" onClick={() => onNavigate('products')}><span className="admin-quick-icon peach"><AdminIcon name="box" /></span><span><strong>Manage products</strong><small>Update your collections</small></span><b>↗</b></button><button type="button" onClick={() => onNavigate('content')}><span className="admin-quick-icon gold"><AdminIcon name="layout" /></span><span><strong>Edit website content</strong><small>Keep your story current</small></span><b>↗</b></button><button type="button" onClick={() => onNavigate('inquiries')}><span className="admin-quick-icon sage"><AdminIcon name="inbox" /></span><span><strong>View all inquiries</strong><small>{newCount + 6} waiting for a reply</small></span><b>↗</b></button><div className="admin-site-status"><span className="admin-status-dot" /><span><strong>Your website is live</strong><small>saibabastone.com</small></span><a href="/" target="_blank" rel="noreferrer" aria-label="Open website"><AdminIcon name="arrow" size={16} /></a></div></section>
      </div>
    </>
  )
}

export function InquiriesPage({ inquiries, search, onSearch, statusFilter, onFilter, onStatusChange }) {
  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">YOUR CUSTOMERS</span><h1>Inquiries</h1><p>Every great project starts with a conversation.</p></div></div>
      <section className="admin-card admin-table-card"><div className="admin-table-toolbar"><label className="admin-search"><AdminIcon name="search" size={17} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search inquiries..." /></label><select value={statusFilter} onChange={(event) => onFilter(event.target.value)} aria-label="Filter inquiries by status"><option>All inquiries</option><option>New</option><option>In progress</option><option>Replied</option></select></div>{inquiries.length ? <InquiryTable inquiries={inquiries} onStatusChange={onStatusChange} /> : <div className="admin-empty"><span>⌕</span><strong>No inquiries found</strong><p>Try changing your search or status filter.</p></div>}</section>
    </>
  )
}

export function ProductsPage({ products, onAdd, onToggle }) {
  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">YOUR COLLECTIONS</span><h1>Products</h1><p>Present your stone and craftsmanship to the world.</p></div><button className="admin-button admin-button-primary" type="button" onClick={onAdd}><AdminIcon name="plus" size={16} /> Add product</button></div>
      <div className="admin-products-grid">{products.map((product, index) => <article className="admin-product-card" key={`${product.name}-${index}`}><div className="admin-product-image"><img src={product.image} alt="" /><span className={`admin-product-status ${product.status.toLowerCase()}`}><i />{product.status}</span><button type="button" aria-label={`Change ${product.name} visibility`} onClick={() => onToggle(product.name)}>···</button></div><div className="admin-product-body"><span className="admin-product-category">{product.category}</span><h2>{product.name}</h2><div className="admin-product-meta"><span>{product.inquiries} inquiries</span><button type="button" onClick={() => onToggle(product.name)}>{product.status === 'Published' ? 'Unpublish' : 'Publish'}</button></div></div></article>)}</div>
    </>
  )
}

export function ContentPage({ content, onChange, onSave }) {
  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">YOUR BRAND, YOUR STORY</span><h1>Website content</h1><p>Shape the first impression visitors get from your website.</p></div><button className="admin-button admin-button-primary" type="button" onClick={onSave}>Save changes <AdminIcon name="check" size={16} /></button></div>
      <div className="admin-content-editor"><section className="admin-card admin-edit-card"><div className="admin-card-heading"><div><h2>Homepage introduction</h2><p>Make it unmistakably yours.</p></div></div><label>Hero headline<input value={content.headline} onChange={(event) => onChange({ ...content, headline: event.target.value })} /></label><label>Introduction<textarea rows="4" value={content.intro} onChange={(event) => onChange({ ...content, intro: event.target.value })} /></label><div className="admin-editor-note"><span>✦</span><p>Thoughtful words help people connect with the craft and care behind your stone.</p></div></section><section className="admin-card admin-preview-card"><div className="admin-card-heading"><div><h2>Live preview</h2><p>Homepage · Above the fold</p></div><span className="admin-preview-live"><i /> PREVIEW</span></div><div className="admin-live-preview"><img src="/images/carved-sandstone-courtyard.jpg" alt="Carved sandstone courtyard" /><div><span>THE SOUL OF STONE</span><h3>{content.headline}</h3><p>{content.intro}</p><button type="button">Explore our collections →</button></div></div></section></div>
    </>
  )
}

export function SettingsPage({ user, siteSettings, onSiteSettingsChange, onSaveSiteSettings, onToast }) {
  const [alerts, setAlerts] = useState({ inquiry: true, product: false, weekly: true })
  function updateLocation(index, field, value) {
    onSiteSettingsChange({ ...siteSettings, locations: siteSettings.locations.map((location, locationIndex) => locationIndex === index ? { ...location, [field]: value } : location) })
  }
  return (
    <>
      <div className="admin-page-heading"><div><span className="admin-overline">MAKE IT YOURS</span><h1>Settings</h1><p>Manage the contact details and locations shown on your website.</p></div></div>
      <div className="admin-settings-grid">
        <section className="admin-card admin-settings-card"><div className="admin-card-heading"><div><h2>Profile information</h2><p>Details for your admin account.</p></div></div><div className="admin-settings-profile"><span className="admin-user-avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>Administrator</small></div><button className="admin-button admin-button-quiet" type="button" onClick={() => onToast('Profile editing will be available when authentication is connected')}>Edit profile</button></div><label>Email address<input value={user.email} readOnly /></label><label>Workspace<input value="Shri Sai Baba Stone Industries" readOnly /></label></section>
        <section className="admin-card admin-settings-card"><div className="admin-card-heading"><div><h2>Notifications</h2><p>Choose what you'd like to hear about.</p></div></div>{[['inquiry', 'New inquiries', 'Be notified when a customer reaches out.'], ['product', 'Product activity', 'Updates about your product catalog.'], ['weekly', 'Weekly summary', 'A short overview of your website activity.']].map(([key, title, desc]) => <label className="admin-toggle-row" key={key}><span><strong>{title}</strong><small>{desc}</small></span><input type="checkbox" checked={alerts[key]} onChange={() => setAlerts({ ...alerts, [key]: !alerts[key] })} /></label>)}</section>
        <section className="admin-card admin-settings-card admin-contact-settings"><div className="admin-card-heading"><div><h2>Website contact & locations</h2><p>Saved details update the website header, contact page, footer, and enquiry email link.</p></div></div>
          <form onSubmit={(event) => { event.preventDefault(); onSaveSiteSettings() }}>
            <div className="admin-contact-fields"><label>Public contact email<input type="email" required value={siteSettings.contactEmail} onChange={(event) => onSiteSettingsChange({ ...siteSettings, contactEmail: event.target.value })} /></label><label>Primary phone<input type="tel" required value={siteSettings.primaryPhone} onChange={(event) => onSiteSettingsChange({ ...siteSettings, primaryPhone: event.target.value })} /></label><label>Secondary phone<input type="tel" required value={siteSettings.secondaryPhone} onChange={(event) => onSiteSettingsChange({ ...siteSettings, secondaryPhone: event.target.value })} /></label></div>
            <div className="admin-location-fields">{siteSettings.locations.map((location, index) => <fieldset className="admin-location-fieldset" key={location.type}><legend>{location.type}</legend><label>Location name<input required value={location.name} onChange={(event) => updateLocation(index, 'name', event.target.value)} /></label><label>Address<textarea required rows="2" value={location.address} onChange={(event) => updateLocation(index, 'address', event.target.value)} /></label><label>Google Maps URL<input type="url" required value={location.mapUrl} onChange={(event) => updateLocation(index, 'mapUrl', event.target.value)} /></label><a href={location.mapUrl} target="_blank" rel="noreferrer">Open current map link <AdminIcon name="arrow" size={13} /></a></fieldset>)}</div>
            <div className="admin-contact-save"><span>Saved in this browser preview. Changes appear on the public pages after saving.</span><button className="admin-button admin-button-primary" type="submit">Save contact details <AdminIcon name="check" size={15} /></button></div>
          </form>
        </section>
      </div>
    </>
  )
}

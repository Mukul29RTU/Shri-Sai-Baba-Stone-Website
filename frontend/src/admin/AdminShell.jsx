import AdminIcon from './AdminIcon.jsx'
import { navItems } from './adminData.js'

export default function AdminShell({
  user, page, menuOpen, setMenuOpen, siteSettings, navigate, logout,
  toast, setToast, pageTitle, children, productModal, setProductModal, addProduct,
}) {
  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}>
        <a className="admin-brand" href="/admin" onClick={(event) => { event.preventDefault(); navigate('overview', '/admin') }}><img src="/sai-baba-mark.svg" alt="" /><span><strong>SHRI SAI BABA</strong><small>STONE INDUSTRIES</small></span></a>
        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">{navItems.map((item) => <button type="button" key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><AdminIcon name={item.icon} /><span>{item.label}</span>{item.count && <small>{item.count}</small>}</button>)}</nav>
        <div className="admin-sidebar-label admin-tools-label">PREFERENCES</div>
        <nav className="admin-nav"><button type="button" className={page === 'settings' ? 'active' : ''} onClick={() => navigate('settings')}><AdminIcon name="settings" /><span>Settings</span></button></nav>
        <div className="admin-sidebar-bottom"><div className="admin-help-card"><span className="admin-help-icon">✦</span><strong>Need a hand?</strong><p>We're here to help you make the most of your workspace.</p><a href={`mailto:${siteSettings.contactEmail}`}>Contact support <AdminIcon name="arrow" size={14} /></a></div><div className="admin-user"><span className="admin-user-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="admin-user-details"><strong>{user.name}</strong><small>Administrator</small></span><button type="button" aria-label="Sign out" onClick={logout}><AdminIcon name="logout" /></button></div></div>
      </aside>
      {menuOpen && <button className="admin-mobile-scrim" aria-label="Close navigation" type="button" onClick={() => setMenuOpen(false)} />}
      <main className="admin-main">
        <header className="admin-topbar">
          <button className="admin-mobile-menu" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><AdminIcon name="menu" /></button>
          <div className="admin-breadcrumb"><span>Workspace</span><b>/</b><strong>{pageTitle}</strong></div>
          <div className="admin-top-actions"><a className="admin-view-site" href="/" target="_blank" rel="noreferrer">View website <AdminIcon name="arrow" size={15} /></a><button className="admin-icon-button" type="button" aria-label="Notifications" onClick={() => { navigate('inquiries'); setToast('You have 8 inquiries awaiting your attention') }}><AdminIcon name="bell" /><i /></button><span className="admin-top-avatar">{user.name.slice(0, 1).toUpperCase()}</span></div>
        </header>
        <div className="admin-content">
          <div className="admin-preview-note"><span>PREVIEW MODE</span> Contact settings save in this browser only; no backend or shared database is connected.</div>
          {children}
        </div>
      </main>
      {toast && <div className="admin-toast" role="status"><span><AdminIcon name="check" size={16} /></span>{toast}<button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}><AdminIcon name="close" size={15} /></button></div>}
      {productModal && (
        <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setProductModal(false) }}>
          <form className="admin-modal" onSubmit={addProduct}>
            <div className="admin-modal-heading"><div><span className="admin-overline">PRODUCT CATALOG</span><h2>Add a product</h2></div><button type="button" aria-label="Close" onClick={() => setProductModal(false)}><AdminIcon name="close" /></button></div>
            <label>Product name<input name="name" placeholder="e.g. Bansi Pink Sandstone" required /></label>
            <label>Category<select name="category"><option>Natural stone</option><option>Architectural details</option><option>CNC products</option></select></label>
            <label>Short description<textarea name="description" placeholder="A few words about this product" rows="3" /></label>
            <div className="admin-modal-actions"><button type="button" className="admin-button admin-button-quiet" onClick={() => setProductModal(false)}>Cancel</button><button className="admin-button admin-button-primary">Save as draft</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

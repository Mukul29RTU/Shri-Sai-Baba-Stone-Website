import AdminIcon from './AdminIcon.jsx'
import { navItems } from './adminData.js'
import ProductEditorModal from './ProductEditorModal.jsx'

export default function AdminShell({
  user, page, menuOpen, setMenuOpen, siteSettings, navigate, logout,
  toast, setToast, pageTitle, children, productModal, editingProduct, mainCategories = [], subcategories = [], closeProductModal,
  saveProduct, savingProduct, newInquiriesCount = 0, offlineNotice = '',
}) {
  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}>
        <a className="admin-brand" href="/admin" onClick={(event) => { event.preventDefault(); navigate('overview', '/admin') }}><img src="/sai-baba-mark.svg" alt="" /><span><strong>SHRI SAI BABA</strong><small>STONE INDUSTRIES</small></span></a>
        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map((item) => {
            const count = item.id === 'inquiries' ? (newInquiriesCount > 0 ? String(newInquiriesCount) : '') : item.count
            return (
              <button type="button" key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}>
                <AdminIcon name={item.icon} />
                <span>{item.label}</span>
                {count && <small>{count}</small>}
              </button>
            )
          })}
        </nav>
        <div className="admin-sidebar-label admin-tools-label">PREFERENCES</div>
        <nav className="admin-nav"><button type="button" className={page === 'settings' ? 'active' : ''} onClick={() => navigate('settings')}><AdminIcon name="settings" /><span>Settings</span></button></nav>
        <div className="admin-sidebar-bottom"><div className="admin-help-card"><span className="admin-help-icon">✦</span><strong>Need a hand?</strong><p>We're here to help you make the most of your workspace.</p><a href={`mailto:${siteSettings.contactEmail}`}>Contact support <AdminIcon name="arrow" size={14} /></a></div><div className="admin-user"><span className="admin-user-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="admin-user-details"><strong>{user.name}</strong><small>Administrator</small></span><button type="button" aria-label="Sign out" onClick={logout}><AdminIcon name="logout" /></button></div></div>
      </aside>
      {menuOpen && <button className="admin-mobile-scrim" aria-label="Close navigation" type="button" onClick={() => setMenuOpen(false)} />}
      <main className="admin-main">
        <header className="admin-topbar">
          <button className="admin-mobile-menu" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><AdminIcon name="menu" /></button>
          <div className="admin-breadcrumb"><span>Workspace</span><b>/</b><strong>{pageTitle}</strong></div>
          <div className="admin-top-actions"><a className="admin-view-site" href="/" target="_blank" rel="noreferrer">View website <AdminIcon name="arrow" size={15} /></a><button className="admin-icon-button" type="button" aria-label="Notifications" onClick={() => { navigate('inquiries'); setToast(newInquiriesCount > 0 ? `You have ${newInquiriesCount} new inquiries awaiting attention` : 'No new inquiries right now') }}><AdminIcon name="bell" />{newInquiriesCount > 0 && <i />}</button><span className="admin-top-avatar">{user.name.slice(0, 1).toUpperCase()}</span></div>
        </header>
        <div className="admin-content">
          {offlineNotice && <div className="admin-preview-note"><span>API NOTICE</span> {offlineNotice}</div>}
          {children}
        </div>
      </main>
      {toast && <div className="admin-toast" role="status"><span><AdminIcon name="check" size={16} /></span>{toast}<button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}><AdminIcon name="close" size={15} /></button></div>}
      {productModal && (
        <ProductEditorModal
          key={editingProduct?.id ?? 'new'}
          product={editingProduct}
          mainCategories={mainCategories}
          subcategories={subcategories}
          onClose={closeProductModal}
          onSave={saveProduct}
          saving={savingProduct}
        />
      )}
    </div>
  )
}

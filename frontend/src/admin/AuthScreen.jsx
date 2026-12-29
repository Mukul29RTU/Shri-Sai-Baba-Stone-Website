export default function AuthScreen({ mode, onSubmit, onNavigate, error = '', submitting = false }) {
  const signup = mode === 'signup'
  return (
    <main className="admin-auth">
      <section className="admin-auth-story">
        <a className="admin-brand admin-auth-brand" href="/"><img src="/sai-baba-mark.svg" alt="" /><span><strong>SHRI SAI BABA</strong><small>STONE INDUSTRIES</small></span></a>
        <div className="admin-auth-copy"><span className="admin-overline">THE STONE THAT TELLS A STORY</span><h1>Crafting your next<br /><em>chapter.</em></h1><p>A considered space to manage your collections, enquiries and the details that make your work yours.</p><div className="admin-auth-quote"><span>“</span><p>Rooted in Dholpur. Shaped for the world.</p><small>CRAFTED WITH CARE, SINCE 2010</small></div></div>
        <div className="admin-auth-foot"><span>© {new Date().getFullYear()} Shri Sai Baba Stone Industries</span><span>DHOLPUR, INDIA</span></div>
      </section>
      <section className="admin-auth-panel">
        <div className="admin-auth-form-wrap">
          <div className="admin-auth-mobile-brand"><img src="/sai-baba-mark.svg" alt="" /><span><strong>SHRI SAI BABA</strong><small>STONE INDUSTRIES</small></span></div>
          <span className="admin-overline">{signup ? 'CREATE YOUR WORKSPACE' : 'ADMIN WORKSPACE'}</span>
          <h2>{signup ? <>A new beginning,<br /><em>beautifully made.</em></> : <>Welcome <em>back.</em></>}</h2>
          <p className="admin-auth-subtitle">{signup ? 'Create your admin account to get started.' : 'Sign in to manage your stone collections and enquiries.'}</p>
          <form className="admin-auth-form" onSubmit={onSubmit}>
            {signup && <label>Your name<div className="admin-input-wrap"><span>✧</span><input name="name" placeholder="Your full name" autoComplete="name" required /></div></label>}
            <label>Email address<div className="admin-input-wrap"><span>✉</span><input type="email" name="email" placeholder="you@company.com" autoComplete="email" required /></div></label>
            <label>Password<div className="admin-input-wrap"><span>⌑</span><input type="password" name="password" placeholder="At least 8 characters" minLength="8" autoComplete={signup ? 'new-password' : 'current-password'} required /></div></label>
            {error && <p className="admin-auth-error" role="alert" style={{ color: '#b42318', fontSize: '12px', margin: '4px 0 0' }}>{error}</p>}
            {!signup && <div className="admin-auth-inline"><label className="admin-checkbox"><input type="checkbox" /> <span>Remember me</span></label><button type="button" onClick={() => window.alert('Contact the site administrator to reset your password.')}>Forgot password?</button></div>}
            <button className="admin-button admin-button-primary admin-auth-submit" disabled={submitting}>{submitting ? (signup ? 'Creating account...' : 'Signing in...') : (signup ? 'Create admin account' : 'Sign in to workspace')}<span>→</span></button>
          </form>
          <div className="admin-auth-switch">{signup ? 'Already have a workspace?' : 'First time setting up?'} <button type="button" onClick={() => onNavigate(signup ? 'login' : 'signup', signup ? '/admin/login' : '/admin/signup')}>{signup ? 'Sign in' : 'Create an account'}</button></div>
        </div>
      </section>
    </main>
  )
}

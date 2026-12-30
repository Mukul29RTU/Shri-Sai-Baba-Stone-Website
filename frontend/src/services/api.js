const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, '')
const AUTH_TOKEN_KEY = 'ssb_auth_token'

function getAuthToken() {
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token) {
  try {
    if (token) window.sessionStorage.setItem(AUTH_TOKEN_KEY, token)
    else window.sessionStorage.removeItem(AUTH_TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest(path, options = {}) {
  const token = getAuthToken()
  const headers = {
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    body: options.body !== undefined && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  })

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login' && path !== '/auth/signup') {
      setAuthToken(null)
    }
    const error = new Error(payload?.error || `Request failed with status ${response.status}`)
    error.status = response.status
    error.details = payload?.details
    throw error
  }

  return payload
}

// Injects Cloudinary auto-format/quality optimization when a URL comes from res.cloudinary.com
export function optimizeCloudinaryUrl(url, width = 1000) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url
  }
  if (url.includes('/image/upload/f_auto')) {
    return url
  }
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`)
}

// Health & Public Website
export function getHealth() {
  return apiRequest('/health')
}

export function getPublicSite() {
  return apiRequest('/site')
}

export function getPublicCatalog() {
  return apiRequest('/catalog')
}

export function getPublicProducts(params = {}) {
  const query = new URLSearchParams()
  if (params.type) query.set('type', params.type)
  if (params.category) query.set('category', params.category)
  const suffix = query.toString() ? `?${query}` : ''
  return apiRequest(`/products${suffix}`)
}

export function getPublicTeam() {
  return apiRequest('/team')
}

export function getPublicProjects() {
  return apiRequest('/projects')
}

export function getPublicBlogs() {
  return apiRequest('/blogs')
}

export function submitInquiry(payload) {
  return apiRequest('/inquiries', { method: 'POST', body: payload })
}

export function recordVisit() {
  return apiRequest('/visits', { method: 'POST' })
}

// Auth
export async function authSignup(payload) {
  const res = await apiRequest('/auth/signup', { method: 'POST', body: payload })
  if (res?.token) setAuthToken(res.token)
  return res
}

export async function authLogin(payload) {
  const res = await apiRequest('/auth/login', { method: 'POST', body: payload })
  if (res?.token) setAuthToken(res.token)
  return res
}

export async function authLogout() {
  try {
    return await apiRequest('/auth/logout', { method: 'POST' })
  } finally {
    setAuthToken(null)
  }
}

export function authMe() {
  return apiRequest('/auth/me')
}

// Admin Dashboard
export function getAdminOverview(days = 30) {
  return apiRequest(`/admin/overview?days=${encodeURIComponent(days)}`)
}

export function getAdminInquiries(params = {}) {
  const query = new URLSearchParams()
  if (params.search) query.set('search', params.search)
  if (params.status && params.status !== 'All inquiries') query.set('status', params.status)
  const suffix = query.toString() ? `?${query}` : ''
  return apiRequest(`/admin/inquiries${suffix}`)
}

export function updateAdminInquiry(id, payload) {
  return apiRequest(`/admin/inquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export function deleteAdminInquiry(id) {
  return apiRequest(`/admin/inquiries/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminProducts() {
  return apiRequest('/admin/products')
}

export function createAdminProduct(payload) {
  return apiRequest('/admin/products', { method: 'POST', body: payload })
}

export function updateAdminProduct(id, payload) {
  return apiRequest(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export function deleteAdminProduct(id) {
  return apiRequest(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminCategories() {
  return apiRequest('/admin/categories')
}

export function createAdminCategory(payload) {
  return apiRequest('/admin/categories', { method: 'POST', body: payload })
}

export function updateAdminCategory(id, payload) {
  return apiRequest(`/admin/categories/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export function deleteAdminCategory(id) {
  return apiRequest(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminSubcategories() {
  return apiRequest('/admin/subcategories')
}

export function createAdminSubcategory(payload) {
  return apiRequest('/admin/subcategories', { method: 'POST', body: payload })
}

export function updateAdminSubcategory(id, payload) {
  return apiRequest(`/admin/subcategories/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export function deleteAdminSubcategory(id) {
  return apiRequest(`/admin/subcategories/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminProjects() {
  return apiRequest('/admin/projects')
}

export function createAdminProject(payload) {
  return apiRequest('/admin/projects', { method: 'POST', body: payload })
}

export function updateAdminProject(id, payload) {
  return apiRequest(`/admin/projects/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export function deleteAdminProject(id) {
  return apiRequest(`/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminBlogs() {
  return apiRequest('/admin/blogs')
}

export function createAdminBlog(payload) {
  return apiRequest('/admin/blogs', { method: 'POST', body: payload })
}

export function updateAdminBlog(id, payload) {
  return apiRequest(`/admin/blogs/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export function deleteAdminBlog(id) {
  return apiRequest(`/admin/blogs/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminTeam() {
  return apiRequest('/admin/team')
}

export function createAdminTeamMember(payload) {
  return apiRequest('/admin/team', { method: 'POST', body: payload })
}

export function updateAdminTeamMember(id, payload) {
  return apiRequest(`/admin/team/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })
}

export function deleteAdminTeamMember(id) {
  return apiRequest(`/admin/team/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminSettings() {
  return apiRequest('/admin/settings')
}

export function updateAdminSettings(payload) {
  return apiRequest('/admin/settings', { method: 'PUT', body: payload })
}

export function requestMediaUploadSignature(purpose, publicId) {
  return apiRequest('/admin/media/sign', {
    method: 'POST',
    body: publicId ? { purpose, publicId } : { purpose },
  })
}

export function deleteMediaAsset(publicId, resourceType = 'image') {
  return apiRequest('/admin/media', {
    method: 'DELETE',
    body: { publicId, resourceType },
  })
}

export async function uploadImageToCloudinary(file, purpose = 'product') {
  const signed = await requestMediaUploadSignature(purpose)

  const formData = new FormData()
  formData.append('file', file)
  formData.append('api_key', signed.apiKey)
  formData.append('timestamp', String(signed.timestamp))
  formData.append('folder', signed.folder)
  formData.append('signature', signed.signature)
  if (signed.publicId) {
    formData.append('public_id', signed.publicId)
  }

  const response = await fetch(signed.uploadUrl, { method: 'POST', body: formData })
  const result = await response.json().catch(() => null)

  if (!response.ok || !result?.secure_url) {
    throw new Error(result?.error?.message || 'Cloudinary image upload failed')
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
  }
}

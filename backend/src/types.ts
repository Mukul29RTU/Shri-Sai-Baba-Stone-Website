export interface Env {
  DB: D1Database
  SESSION_SECRET: string
  CLOUDINARY_CLOUD_NAME: string
  CLOUDINARY_API_KEY: string
  CLOUDINARY_API_SECRET: string
  CORS_ORIGINS?: string
  ALLOW_ADMIN_SIGNUP?: string
  APP_ENV?: string
}

export interface AdminUser {
  id: number
  name: string
  email: string
  role: string
  created_at: string
  updated_at: string
}

export interface AppVariables {
  user: AdminUser
  sessionTokenHash: string
}

export type AppEnv = {
  Bindings: Env
  Variables: AppVariables
}

export interface ProductRow {
  id: number
  slug: string
  name: string
  category: string
  collection_type: string
  enquiry_category: string
  tag: string
  detail: string
  image_url: string
  image_public_id: string | null
  image_alt: string
  colour: string | null
  availability: string | null
  edges: string | null
  tile_size: string | null
  thickness: string | null
  slab_size: string | null
  finishes_json: string
  gallery_json: string
  status: 'Published' | 'Draft'
  inquiry_count: number
  sort_order: number
  created_at: string
  updated_at: string
}

export interface InquiryRow {
  id: number
  reference_code: string
  name: string
  company: string
  phone: string
  email: string
  location: string
  quantity: string
  interest: string
  product_name: string
  product_id: number | null
  project_type: string
  message: string
  status: 'New' | 'In progress' | 'Replied'
  admin_notes: string
  created_at: string
  updated_at: string
}

export interface TeamMemberRow {
  id: number
  name: string
  designation: string
  email: string
  contact: string
  image_url: string
  image_public_id: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface LocationSetting {
  type: string
  name: string
  address: string
  mapUrl: string
}

export interface ContactSettings {
  contactEmail: string
  primaryPhone: string
  secondaryPhone: string
  locations: LocationSetting[]
}

export interface ContentSettings {
  headline: string
  intro: string
}

export interface JourneyStat {
  value: string
  suffix: string
  label: string
  detail: string
}

export interface NotificationSettings {
  inquiry: boolean
  product: boolean
  weekly: boolean
}

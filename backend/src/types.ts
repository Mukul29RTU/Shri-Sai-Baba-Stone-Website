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

export interface ProductMediaItem {
  url: string
  publicId?: string | null
  caption?: string
}

export interface ProductSurface {
  name: string
  images: ProductMediaItem[]
}

export interface ProductCncItem {
  name: string
  detail: string
  image: string
  imagePublicId?: string | null
}

export interface ProductCncCategory {
  name: string
  products: ProductCncItem[]
}

export interface ProductGalleryItem {
  name: string
  detail: string
  image: string
  imagePublicId?: string | null
}

export interface ProductDetailsBundle {
  surfaces: ProductSurface[]
  cncDesigns: ProductCncCategory[]
  items: ProductGalleryItem[]
}

export interface SpecItem {
  label: string
  value: string
}

export interface MainCategoryRow {
  id: number
  slug: string
  name: string
  kind: 'stone' | 'carving'
  intro: string
  image_url: string
  image_public_id: string | null
  specs_json: string
  sort_order: number
  created_at: string
  updated_at: string
}

export interface SubcategoryRow {
  id: number
  slug: string
  name: string
  scope: 'stone' | 'carving'
  main_category_id: number | null
  intro: string
  image_url: string
  image_public_id: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface ProductRow {
  id: number
  slug: string
  name: string
  category: string
  collection_type: string
  main_category_id: number | null
  subcategory_id: number | null
  main_category_name?: string | null
  subcategory_name?: string | null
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

export interface SpaceApplicationItem {
  title: string
  detail: string
  image: string
  imagePublicId?: string | null
  imageAlt?: string
}

export interface InfrastructureUnitItem {
  name: string
  detail: string
  image: string
  imagePublicId?: string | null
  imageAlt?: string
}

export interface ProjectRow {
  id: number
  title: string
  image_url: string
  image_public_id: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface BlogRow {
  id: number
  slug: string
  title: string
  description: string
  image_url: string
  image_public_id: string | null
  status: 'Published' | 'Draft'
  created_at: string
  updated_at: string
}

import type {
  BlogRow,
  ContactSettings,
  ContentSettings,
  InfrastructureUnitItem,
  InquiryRow,
  JourneyStat,
  MainCategoryRow,
  NotificationSettings,
  ProductDetailsBundle,
  ProductRow,
  ProjectRow,
  SpaceApplicationItem,
  SpecItem,
  SubcategoryRow,
  TeamMemberRow,
} from '../types.js'

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  contactEmail: 'info.saibabastone@gmail.com',
  primaryPhone: '+91 93090 46886',
  secondaryPhone: '+91 89058 02640',
  locations: [
    {
      type: 'HEAD OFFICE',
      name: 'Shri Sai Baba Stone Industries',
      address: 'Nadanpur Mod, Baseri, Dholpur, Rajasthan - 328022, India',
      mapUrl: 'https://www.google.com/maps/place/Shri+Sai+Baba+Stone+Industries/@26.7209298,77.5475214,17z/',
    },
    {
      type: 'MANUFACTURING UNIT',
      name: 'Ambika Stone Industries',
      address: 'Rundh ka pura, Sarmathura Road, Bari, Dholpur, Rajasthan - 328021, India',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ambika+Stone+Industries+Rundh+ka+pura+Bari+Dholpur+Rajasthan+328021',
    },
  ],
}

export const DEFAULT_CONTENT_SETTINGS: ContentSettings = {
  headline: 'Grounded in heritage. Made to endure.',
  intro: 'Dholpur stone and architectural details, shaped with care for spaces that feel like they have always belonged.',
}

export const DEFAULT_JOURNEY_STATS: JourneyStat[] = [
  { value: '15', suffix: '+', label: 'Years of experience', detail: 'Established in 2010' },
  { value: 'XX', suffix: '+', label: 'Clients served', detail: 'Across projects and locations' },
  { value: 'XX', suffix: '%', label: 'Client satisfaction', detail: 'Replace with verified rate' },
  { value: 'XX', suffix: '+', label: 'Production', detail: 'Add capacity and unit' },
  { value: 'XX', suffix: '+', label: 'Skilled workforce', detail: 'Craftsmanship in every detail' },
]

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  inquiry: true,
  product: false,
  weekly: true,
}

export const DEFAULT_SPACE_APPLICATIONS: SpaceApplicationItem[] = [
  {
    title: 'Stone for Outdoor Spaces',
    detail: 'For pathways, courtyards, facades and landscape elements built to weather naturally.',
    image: '/images/carved-sandstone-courtyard.jpg',
    imageAlt: 'Sandstone courtyard and outdoor architectural pathway',
  },
  {
    title: 'Stone for Indoor Spaces',
    detail: 'For flooring, feature walls and carved architectural accents that bring warmth inside.',
    image: '/images/carved-stone-ceiling.jpg',
    imageAlt: 'Carved sandstone interior ceiling and wall detailing',
  },
]

export const DEFAULT_INFRASTRUCTURE_UNITS: InfrastructureUnitItem[] = [
  {
    name: 'Stone Processing & Cutting Unit',
    detail: 'Equipped for gangsaw cutting, calibration, edge finishing, and custom sizing.',
    image: '/images/sandstone-palace.jpg',
    imageAlt: 'Stone processing and cutting infrastructure',
  },
  {
    name: 'CNC & Hand Carving Workshop',
    detail: 'Dedicated bays for precision CNC carving alongside master stone artisans.',
    image: '/images/carved-archway.jpg',
    imageAlt: 'CNC and hand carving stone workshop',
  },
  {
    name: 'Dispatch & Quality Yard',
    detail: 'Organized inspection, crating, and dispatch yard for domestic and export orders.',
    image: '/images/red-stone-waterfront.jpg',
    imageAlt: 'Stone quality inspection and dispatch yard',
  },
]

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || `item-${Date.now()}`
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

function parseProductDetails(raw: string | null | undefined): ProductDetailsBundle {
  const parsed = safeJsonParse<unknown>(raw, null)
  if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
    return { surfaces: [], cncDesigns: [], items: [] }
  }
  const obj = parsed as Partial<ProductDetailsBundle>
  return {
    surfaces: Array.isArray(obj.surfaces) ? obj.surfaces : [],
    cncDesigns: Array.isArray(obj.cncDesigns) ? obj.cncDesigns : [],
    items: Array.isArray(obj.items) ? obj.items : [],
  }
}

export function formatMainCategory(row: MainCategoryRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    intro: row.intro,
    image: row.image_url,
    imagePublicId: row.image_public_id,
    specs: safeJsonParse<SpecItem[]>(row.specs_json, []),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function formatSubcategory(row: SubcategoryRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    scope: row.scope,
    mainCategoryId: row.main_category_id,
    intro: row.intro,
    image: row.image_url,
    imagePublicId: row.image_public_id,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function formatProduct(row: ProductRow) {
  const details = parseProductDetails(row.gallery_json)
  const storedFinishes = safeJsonParse<string[]>(row.finishes_json, [])
  const finishes = storedFinishes.length > 0
    ? storedFinishes
    : details.surfaces.map((s) => s.name)

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    type: row.collection_type,
    mainCategoryId: row.main_category_id ?? null,
    subcategoryId: row.subcategory_id ?? null,
    mainCategoryName: row.main_category_name ?? null,
    subcategoryName: row.subcategory_name ?? null,
    enquiryCategory: row.enquiry_category || row.name,
    tag: row.tag,
    detail: row.detail,
    image: row.image_url,
    imagePublicId: row.image_public_id,
    imageAlt: row.image_alt || `${row.name} photograph`,
    colour: row.colour,
    availability: row.availability,
    edges: row.edges,
    tileSize: row.tile_size,
    thickness: row.thickness,
    slabSize: row.slab_size,
    finishes,
    surfaces: details.surfaces,
    cncDesigns: details.cncDesigns,
    galleryItems: details.items,
    status: row.status,
    inquiries: row.inquiry_count,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function serializeProductDetails(input: {
  surfaces?: ProductDetailsBundle['surfaces']
  cncDesigns?: ProductDetailsBundle['cncDesigns']
  galleryItems?: ProductDetailsBundle['items']
}, fallbackRaw?: string | null): string {
  const existing = parseProductDetails(fallbackRaw)
  const next: ProductDetailsBundle = {
    surfaces: input.surfaces !== undefined ? input.surfaces : existing.surfaces,
    cncDesigns: input.cncDesigns !== undefined ? input.cncDesigns : existing.cncDesigns,
    items: input.galleryItems !== undefined ? input.galleryItems : existing.items,
  }
  return JSON.stringify(next)
}

export function collectProductPublicIds(row: ProductRow): string[] {
  const ids = new Set<string>()
  if (row.image_public_id) ids.add(row.image_public_id)
  const details = parseProductDetails(row.gallery_json)
  for (const surface of details.surfaces) {
    for (const img of surface.images ?? []) {
      if (img.publicId) ids.add(img.publicId)
    }
  }
  for (const cat of details.cncDesigns) {
    for (const p of cat.products ?? []) {
      if (p.imagePublicId) ids.add(p.imagePublicId)
    }
  }
  for (const item of details.items) {
    if (item.imagePublicId) ids.add(item.imagePublicId)
  }
  return Array.from(ids)
}

const AVATAR_COLORS = ['peach', 'lavender', 'blue', 'green'] as const

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function formatInquiry(row: InquiryRow) {
  return {
    id: row.reference_code,
    dbId: row.id,
    name: row.name,
    company: row.company || 'Independent',
    phone: row.phone,
    email: row.email,
    location: row.location,
    quantity: row.quantity,
    interest: row.interest,
    product: row.product_name || row.interest,
    productId: row.product_id,
    projectType: row.project_type,
    message: row.message,
    status: row.status,
    notes: row.admin_notes,
    initials: getInitials(row.name),
    color: AVATAR_COLORS[row.id % AVATAR_COLORS.length],
    date: row.created_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function formatTeamMember(row: TeamMemberRow) {
  return {
    id: row.id,
    name: row.name,
    designation: row.designation,
    email: row.email,
    contact: row.contact,
    image: row.image_url,
    imagePublicId: row.image_public_id,
    sortOrder: row.sort_order,
  }
}

export function formatProject(row: ProjectRow) {
  return {
    id: row.id,
    title: row.title,
    image: row.image_url,
    imagePublicId: row.image_public_id,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function formatBlog(row: BlogRow) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    image: row.image_url,
    imagePublicId: row.image_public_id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function getSetting<T>(db: D1Database, key: string, fallback: T): Promise<T> {
  const row = await db
    .prepare('SELECT value_json FROM site_settings WHERE setting_key = ?1')
    .bind(key)
    .first<{ value_json: string }>()

  return safeJsonParse<T>(row?.value_json, fallback)
}

export async function setSetting<T>(db: D1Database, key: string, value: T): Promise<void> {
  await db
    .prepare(
      `INSERT INTO site_settings (setting_key, value_json, updated_at)
       VALUES (?1, ?2, datetime('now'))
       ON CONFLICT(setting_key) DO UPDATE SET
         value_json = excluded.value_json,
         updated_at = datetime('now')`,
    )
    .bind(key, JSON.stringify(value))
    .run()
}

export async function generateInquiryCode(db: D1Database): Promise<string> {
  const row = await db
    .prepare('SELECT COALESCE(MAX(id), 0) AS max_id FROM inquiries')
    .first<{ max_id: number }>()
  const nextNumber = (row?.max_id ?? 0) + 1
  return `ENQ-${String(nextNumber).padStart(4, '0')}`
}

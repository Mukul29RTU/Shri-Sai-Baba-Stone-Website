import { Hono } from 'hono'
import { createSignedUpload, destroyCloudinaryAsset } from '../lib/cloudinary.js'
import {
  collectProductPublicIds,
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_CONTENT_SETTINGS,
  DEFAULT_INFRASTRUCTURE_UNITS,
  DEFAULT_JOURNEY_STATS,
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_SPACE_APPLICATIONS,
  formatBlog,
  formatInquiry,
  formatMainCategory,
  formatProduct,
  formatProject,
  formatSubcategory,
  formatTeamMember,
  getSetting,
  serializeProductDetails,
  setSetting,
  slugify,
} from '../lib/db.js'
import {
  blogSchema,
  createMainCategorySchema,
  createProductSchema,
  createSubcategorySchema,
  mediaDeleteSchema,
  mediaSignSchema,
  projectSchema,
  teamMemberSchema,
  updateBlogSchema,
  updateInquirySchema,
  updateMainCategorySchema,
  updateProductSchema,
  updateProjectSchema,
  updateSettingsSchema,
  updateSubcategorySchema,
  updateTeamMemberSchema,
} from '../lib/validation.js'
import { requireAdmin } from '../middleware/auth.js'
import type { AppEnv, BlogRow, InquiryRow, MainCategoryRow, ProductRow, ProjectRow, SubcategoryRow, TeamMemberRow } from '../types.js'

export const adminRoutes = new Hono<AppEnv>()

adminRoutes.use('*', requireAdmin)

// Dashboard overview stats + recent inquiries + activity series
adminRoutes.get('/overview', async (c) => {
  const daysParam = Number(c.req.query('days') ?? 30)
  const days = [7, 30, 365].includes(daysParam) ? daysParam : 30

  const [
    totalInquiriesRow,
    newInquiriesRow,
    publishedProductsRow,
    totalProductsRow,
    totalVisitsRow,
    recentInquiriesRes,
    activityRes,
  ] = await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM inquiries').first<{ count: number }>(),
    c.env.DB.prepare(`SELECT COUNT(*) AS count FROM inquiries WHERE status = 'New'`).first<{ count: number }>(),
    c.env.DB.prepare(`SELECT COUNT(*) AS count FROM products WHERE status = 'Published'`).first<{ count: number }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS count FROM products').first<{ count: number }>(),
    c.env.DB.prepare('SELECT COALESCE(SUM(visits), 0) AS total FROM daily_stats').first<{ total: number }>(),
    c.env.DB.prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 4').all<InquiryRow>(),
    c.env.DB.prepare(
      `SELECT stat_date AS date, visits, inquiries
       FROM daily_stats
       WHERE stat_date >= date('now', ?1)
       ORDER BY stat_date ASC`,
    )
      .bind(`-${days} days`)
      .all<{ date: string; visits: number; inquiries: number }>(),
  ])

  return c.json({
    stats: {
      totalInquiries: totalInquiriesRow?.count ?? 0,
      newInquiries: newInquiriesRow?.count ?? 0,
      publishedProducts: publishedProductsRow?.count ?? 0,
      totalProducts: totalProductsRow?.count ?? 0,
      websiteVisits: totalVisitsRow?.total ?? 0,
    },
    recentInquiries: (recentInquiriesRes.results ?? []).map(formatInquiry),
    activity: activityRes.results ?? [],
  })
})

// Inquiries management
adminRoutes.get('/inquiries', async (c) => {
  const search = c.req.query('search')?.trim().toLowerCase() ?? ''
  const status = c.req.query('status')?.trim() ?? ''

  const conditions: string[] = []
  const params: string[] = []

  if (status && status !== 'All inquiries') {
    params.push(status)
    conditions.push(`status = ?${params.length}`)
  }

  if (search) {
    const pattern = `%${search}%`
    params.push(pattern, pattern, pattern, pattern, pattern)
    const start = params.length - 4
    conditions.push(
      `(LOWER(name) LIKE ?${start}
        OR LOWER(company) LIKE ?${start + 1}
        OR LOWER(product_name) LIKE ?${start + 2}
        OR LOWER(interest) LIKE ?${start + 3}
        OR LOWER(reference_code) LIKE ?${start + 4})`,
    )
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const result = await c.env.DB.prepare(
    `SELECT * FROM inquiries ${whereClause} ORDER BY id DESC`,
  )
    .bind(...params)
    .all<InquiryRow>()

  return c.json({ inquiries: (result.results ?? []).map(formatInquiry) })
})

adminRoutes.patch('/inquiries/:id', async (c) => {
  const idParam = c.req.param('id')
  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateInquirySchema.safeParse(rawBody)

  if (!parsed.success) {
    return c.json({ error: 'Invalid inquiry update', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const isNumeric = /^\d+$/.test(idParam)
  const existing = await c.env.DB.prepare(
    isNumeric ? 'SELECT * FROM inquiries WHERE id = ?1' : 'SELECT * FROM inquiries WHERE reference_code = ?1',
  )
    .bind(isNumeric ? Number(idParam) : idParam)
    .first<InquiryRow>()

  if (!existing) {
    return c.json({ error: 'Inquiry not found' }, 404)
  }

  const updated = await c.env.DB.prepare(
    `UPDATE inquiries
     SET status = ?1, admin_notes = ?2, updated_at = datetime('now')
     WHERE id = ?3
     RETURNING *`,
  )
    .bind(
      parsed.data.status ?? existing.status,
      parsed.data.notes ?? existing.admin_notes,
      existing.id,
    )
    .first<InquiryRow>()

  return c.json({ inquiry: updated ? formatInquiry(updated) : null })
})

adminRoutes.delete('/inquiries/:id', async (c) => {
  const idParam = c.req.param('id')
  const isNumeric = /^\d+$/.test(idParam)

  const result = await c.env.DB.prepare(
    isNumeric ? 'DELETE FROM inquiries WHERE id = ?1' : 'DELETE FROM inquiries WHERE reference_code = ?1',
  )
    .bind(isNumeric ? Number(idParam) : idParam)
    .run()

  if (!result.meta.changes) {
    return c.json({ error: 'Inquiry not found' }, 404)
  }

  return c.json({ ok: true })
})

// Products management
adminRoutes.get('/products', async (c) => {
  const result = await c.env.DB.prepare(
    `SELECT p.*, mc.name AS main_category_name, sc.name AS subcategory_name
     FROM products p
     LEFT JOIN main_categories mc ON p.main_category_id = mc.id
     LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
     ORDER BY p.sort_order ASC, p.id DESC`,
  ).all<ProductRow>()

  return c.json({ products: (result.results ?? []).map(formatProduct) })
})

adminRoutes.post('/products', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = createProductSchema.safeParse(rawBody)

  if (!parsed.success) {
    return c.json({ error: 'Invalid product data', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const input = parsed.data
  const baseSlug = slugify(input.slug || input.name)
  const existingSlug = await c.env.DB.prepare('SELECT id FROM products WHERE slug = ?1')
    .bind(baseSlug)
    .first<{ id: number }>()
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug

  const detail = input.detail || input.description || ''
  const finishesToStore = input.finishes.length > 0
    ? input.finishes
    : input.surfaces.map((s) => s.name)
  const galleryJson = serializeProductDetails({
    surfaces: input.surfaces,
    cncDesigns: input.cncDesigns,
    galleryItems: input.galleryItems,
  })

  const created = await c.env.DB.prepare(
    `INSERT INTO products (
      slug, name, category, collection_type, main_category_id, subcategory_id,
      enquiry_category, tag, detail,
      image_url, image_public_id, image_alt, colour, availability, edges,
      tile_size, thickness, slab_size, finishes_json, gallery_json, status, sort_order
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22)
    RETURNING *`,
  )
    .bind(
      slug,
      input.name,
      input.category,
      input.type,
      input.mainCategoryId ?? null,
      input.subcategoryId ?? null,
      input.enquiryCategory || input.name,
      input.tag,
      detail,
      input.image || '/images/stone-details-collage.jpg',
      input.imagePublicId,
      input.imageAlt || `${input.name} photograph`,
      input.colour,
      input.availability,
      input.edges,
      input.tileSize,
      input.thickness,
      input.slabSize,
      JSON.stringify(finishesToStore),
      galleryJson,
      input.status,
      input.sortOrder,
    )
    .first<ProductRow>()

  const enriched = created
    ? await c.env.DB.prepare(
        `SELECT p.*, mc.name AS main_category_name, sc.name AS subcategory_name
         FROM products p
         LEFT JOIN main_categories mc ON p.main_category_id = mc.id
         LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
         WHERE p.id = ?1`,
      )
        .bind(created.id)
        .first<ProductRow>()
    : null

  return c.json({ product: enriched ? formatProduct(enriched) : null }, 201)
})

adminRoutes.patch('/products/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid product id' }, 400)
  }

  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateProductSchema.safeParse(rawBody)

  if (!parsed.success) {
    return c.json({ error: 'Invalid product update', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?1')
    .bind(idParam)
    .first<ProductRow>()

  if (!existing) {
    return c.json({ error: 'Product not found' }, 404)
  }

  const input = parsed.data
  const nextImagePublicId =
    input.imagePublicId !== undefined ? input.imagePublicId : existing.image_public_id

  const nextGalleryJson =
    input.surfaces !== undefined || input.cncDesigns !== undefined || input.galleryItems !== undefined
      ? serializeProductDetails(
          {
            surfaces: input.surfaces,
            cncDesigns: input.cncDesigns,
            galleryItems: input.galleryItems,
          },
          existing.gallery_json,
        )
      : existing.gallery_json

  const nextFinishesJson =
    input.finishes !== undefined
      ? JSON.stringify(input.finishes)
      : input.surfaces !== undefined
        ? JSON.stringify(input.surfaces.map((s) => s.name))
        : existing.finishes_json

  const updated = await c.env.DB.prepare(
    `UPDATE products SET
      name = ?1,
      category = ?2,
      collection_type = ?3,
      main_category_id = ?4,
      subcategory_id = ?5,
      enquiry_category = ?6,
      tag = ?7,
      detail = ?8,
      image_url = ?9,
      image_public_id = ?10,
      image_alt = ?11,
      colour = ?12,
      availability = ?13,
      edges = ?14,
      tile_size = ?15,
      thickness = ?16,
      slab_size = ?17,
      finishes_json = ?18,
      gallery_json = ?19,
      status = ?20,
      sort_order = ?21,
      updated_at = datetime('now')
     WHERE id = ?22
     RETURNING *`,
  )
    .bind(
      input.name ?? existing.name,
      input.category ?? existing.category,
      input.type ?? existing.collection_type,
      input.mainCategoryId !== undefined ? input.mainCategoryId : existing.main_category_id,
      input.subcategoryId !== undefined ? input.subcategoryId : existing.subcategory_id,
      input.enquiryCategory ?? existing.enquiry_category,
      input.tag ?? existing.tag,
      input.detail ?? input.description ?? existing.detail,
      input.image ?? existing.image_url,
      nextImagePublicId,
      input.imageAlt ?? existing.image_alt,
      input.colour !== undefined ? input.colour : existing.colour,
      input.availability !== undefined ? input.availability : existing.availability,
      input.edges !== undefined ? input.edges : existing.edges,
      input.tileSize !== undefined ? input.tileSize : existing.tile_size,
      input.thickness !== undefined ? input.thickness : existing.thickness,
      input.slabSize !== undefined ? input.slabSize : existing.slab_size,
      nextFinishesJson,
      nextGalleryJson,
      input.status ?? existing.status,
      input.sortOrder ?? existing.sort_order,
      idParam,
    )
    .first<ProductRow>()

  // Clean up any Cloudinary images removed when updating this product
  if (updated) {
    const oldIds = collectProductPublicIds(existing)
    const newIdSet = new Set(collectProductPublicIds(updated))
    for (const oldId of oldIds) {
      if (!newIdSet.has(oldId)) {
        try {
          await destroyCloudinaryAsset(c.env, oldId, 'image')
        } catch (error) {
          console.warn('Could not destroy removed Cloudinary asset:', error)
        }
      }
    }
  }

  const enriched = updated
    ? await c.env.DB.prepare(
        `SELECT p.*, mc.name AS main_category_name, sc.name AS subcategory_name
         FROM products p
         LEFT JOIN main_categories mc ON p.main_category_id = mc.id
         LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
         WHERE p.id = ?1`,
      )
        .bind(updated.id)
        .first<ProductRow>()
    : null

  return c.json({ product: enriched ? formatProduct(enriched) : null })
})

adminRoutes.delete('/products/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid product id' }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?1')
    .bind(idParam)
    .first<ProductRow>()

  if (!existing) {
    return c.json({ error: 'Product not found' }, 404)
  }

  await c.env.DB.prepare('DELETE FROM products WHERE id = ?1').bind(idParam).run()

  for (const publicId of collectProductPublicIds(existing)) {
    try {
      await destroyCloudinaryAsset(c.env, publicId, 'image')
    } catch (error) {
      console.warn('Could not destroy deleted product image:', error)
    }
  }

  return c.json({ ok: true })
})

// Website settings & content
adminRoutes.get('/settings', async (c) => {
  const [contact, content, journey, spaceApplications, infrastructureUnits, notifications] = await Promise.all([
    getSetting(c.env.DB, 'contact', DEFAULT_CONTACT_SETTINGS),
    getSetting(c.env.DB, 'content', DEFAULT_CONTENT_SETTINGS),
    getSetting(c.env.DB, 'journey', DEFAULT_JOURNEY_STATS),
    getSetting(c.env.DB, 'spaceApplications', DEFAULT_SPACE_APPLICATIONS),
    getSetting(c.env.DB, 'infrastructureUnits', DEFAULT_INFRASTRUCTURE_UNITS),
    getSetting(c.env.DB, 'notifications', DEFAULT_NOTIFICATION_SETTINGS),
  ])

  return c.json({ contact, content, journey, spaceApplications, infrastructureUnits, notifications })
})

adminRoutes.put('/settings', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateSettingsSchema.safeParse(rawBody)

  if (!parsed.success) {
    return c.json({ error: 'Invalid settings data', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const writes: Promise<void>[] = []
  if (parsed.data.contact) writes.push(setSetting(c.env.DB, 'contact', parsed.data.contact))
  if (parsed.data.content) writes.push(setSetting(c.env.DB, 'content', parsed.data.content))
  if (parsed.data.journey) writes.push(setSetting(c.env.DB, 'journey', parsed.data.journey))
  if (parsed.data.spaceApplications) writes.push(setSetting(c.env.DB, 'spaceApplications', parsed.data.spaceApplications))
  if (parsed.data.infrastructureUnits) writes.push(setSetting(c.env.DB, 'infrastructureUnits', parsed.data.infrastructureUnits))
  if (parsed.data.notifications) writes.push(setSetting(c.env.DB, 'notifications', parsed.data.notifications))

  await Promise.all(writes)

  const [contact, content, journey, spaceApplications, infrastructureUnits, notifications] = await Promise.all([
    getSetting(c.env.DB, 'contact', DEFAULT_CONTACT_SETTINGS),
    getSetting(c.env.DB, 'content', DEFAULT_CONTENT_SETTINGS),
    getSetting(c.env.DB, 'journey', DEFAULT_JOURNEY_STATS),
    getSetting(c.env.DB, 'spaceApplications', DEFAULT_SPACE_APPLICATIONS),
    getSetting(c.env.DB, 'infrastructureUnits', DEFAULT_INFRASTRUCTURE_UNITS),
    getSetting(c.env.DB, 'notifications', DEFAULT_NOTIFICATION_SETTINGS),
  ])

  return c.json({ contact, content, journey, spaceApplications, infrastructureUnits, notifications })
})

// Cloudinary signed direct-upload endpoints
adminRoutes.post('/media/sign', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = mediaSignSchema.safeParse(rawBody)

  if (!parsed.success) {
    return c.json({ error: 'Invalid upload sign request', details: parsed.error.flatten().fieldErrors }, 400)
  }

  try {
    const signed = await createSignedUpload(c.env, parsed.data.purpose, parsed.data.publicId)
    return c.json(signed)
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : 'Could not sign upload request' },
      503,
    )
  }
})

adminRoutes.delete('/media', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = mediaDeleteSchema.safeParse(rawBody)

  if (!parsed.success) {
    return c.json({ error: 'Invalid delete media request', details: parsed.error.flatten().fieldErrors }, 400)
  }

  try {
    const result = await destroyCloudinaryAsset(c.env, parsed.data.publicId, parsed.data.resourceType)
    return c.json({ ok: true, result })
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : 'Could not delete media asset' },
      502,
    )
  }
})

// Team member management
adminRoutes.get('/team', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM team_members ORDER BY sort_order ASC, id ASC',
  ).all<TeamMemberRow>()
  return c.json({ members: (result.results ?? []).map((member) => formatTeamMember(member)) })
})

adminRoutes.post('/team', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = teamMemberSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid team member data', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const input = parsed.data
  const created = await c.env.DB.prepare(
    `INSERT INTO team_members (name, designation, email, contact, image_url, image_public_id, sort_order)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
     RETURNING *`,
  )
    .bind(input.name, input.designation, input.email, input.contact, input.image, input.imagePublicId, input.sortOrder)
    .first<TeamMemberRow>()

  return c.json({ member: created ? formatTeamMember(created) : null }, 201)
})

adminRoutes.patch('/team/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid team member id' }, 400)
  }

  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateTeamMemberSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid team member update', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT * FROM team_members WHERE id = ?1')
    .bind(idParam)
    .first<TeamMemberRow>()
  if (!existing) {
    return c.json({ error: 'Team member not found' }, 404)
  }

  const input = parsed.data
  const updated = await c.env.DB.prepare(
    `UPDATE team_members SET
      name = ?1,
      designation = ?2,
      email = ?3,
      contact = ?4,
      image_url = ?5,
      image_public_id = ?6,
      sort_order = ?7,
      updated_at = datetime('now')
     WHERE id = ?8
     RETURNING *`,
  )
    .bind(
      input.name ?? existing.name,
      input.designation ?? existing.designation,
      input.email ?? existing.email,
      input.contact ?? existing.contact,
      input.image ?? existing.image_url,
      input.imagePublicId !== undefined ? input.imagePublicId : existing.image_public_id,
      input.sortOrder ?? existing.sort_order,
      idParam,
    )
    .first<TeamMemberRow>()

  return c.json({ member: updated ? formatTeamMember(updated) : null })
})

adminRoutes.delete('/team/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid team member id' }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT id, image_public_id FROM team_members WHERE id = ?1')
    .bind(idParam)
    .first<{ id: number; image_public_id: string | null }>()
  if (!existing) {
    return c.json({ error: 'Team member not found' }, 404)
  }

  await c.env.DB.prepare('DELETE FROM team_members WHERE id = ?1').bind(idParam).run()

  if (existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy team member image:', error)
    }
  }

  return c.json({ ok: true })
})

// Main Categories CRUD
adminRoutes.get('/categories', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM main_categories ORDER BY sort_order ASC, id ASC',
  ).all<MainCategoryRow>()
  return c.json({ categories: (result.results ?? []).map(formatMainCategory) })
})

adminRoutes.post('/categories', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = createMainCategorySchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid category data', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const input = parsed.data
  const baseSlug = slugify(input.slug || input.name)
  const existingSlug = await c.env.DB.prepare('SELECT id FROM main_categories WHERE slug = ?1')
    .bind(baseSlug)
    .first<{ id: number }>()
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug

  const created = await c.env.DB.prepare(
    `INSERT INTO main_categories (slug, name, kind, intro, image_url, image_public_id, specs_json, sort_order)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
     RETURNING *`,
  )
    .bind(
      slug,
      input.name,
      input.kind,
      input.intro,
      input.image || '/images/stone-details-collage.jpg',
      input.imagePublicId,
      JSON.stringify(input.specs ?? []),
      input.sortOrder,
    )
    .first<MainCategoryRow>()

  return c.json({ category: created ? formatMainCategory(created) : null }, 201)
})

adminRoutes.patch('/categories/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid category id' }, 400)
  }

  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateMainCategorySchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid category update', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT * FROM main_categories WHERE id = ?1')
    .bind(idParam)
    .first<MainCategoryRow>()
  if (!existing) {
    return c.json({ error: 'Category not found' }, 404)
  }

  const input = parsed.data
  const nextPublicId = input.imagePublicId !== undefined ? input.imagePublicId : existing.image_public_id
  const updated = await c.env.DB.prepare(
    `UPDATE main_categories SET
      name = ?1,
      kind = ?2,
      intro = ?3,
      image_url = ?4,
      image_public_id = ?5,
      specs_json = ?6,
      sort_order = ?7,
      updated_at = datetime('now')
     WHERE id = ?8
     RETURNING *`,
  )
    .bind(
      input.name ?? existing.name,
      input.kind ?? existing.kind,
      input.intro ?? existing.intro,
      input.image ?? existing.image_url,
      nextPublicId,
      input.specs !== undefined ? JSON.stringify(input.specs) : existing.specs_json,
      input.sortOrder ?? existing.sort_order,
      idParam,
    )
    .first<MainCategoryRow>()

  if (existing.image_public_id && nextPublicId !== existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy old category image:', error)
    }
  }

  return c.json({ category: updated ? formatMainCategory(updated) : null })
})

adminRoutes.delete('/categories/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid category id' }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT id, image_public_id FROM main_categories WHERE id = ?1')
    .bind(idParam)
    .first<{ id: number; image_public_id: string | null }>()
  if (!existing) {
    return c.json({ error: 'Category not found' }, 404)
  }

  await c.env.DB.prepare('DELETE FROM main_categories WHERE id = ?1').bind(idParam).run()

  if (existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy category image:', error)
    }
  }

  return c.json({ ok: true })
})

// Subcategories CRUD
adminRoutes.get('/subcategories', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM subcategories ORDER BY scope ASC, sort_order ASC, id ASC',
  ).all<SubcategoryRow>()
  return c.json({ subcategories: (result.results ?? []).map(formatSubcategory) })
})

adminRoutes.post('/subcategories', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = createSubcategorySchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid subcategory data', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const input = parsed.data
  const baseSlug = slugify(input.slug || input.name)
  const existingSlug = await c.env.DB.prepare('SELECT id FROM subcategories WHERE slug = ?1')
    .bind(baseSlug)
    .first<{ id: number }>()
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug

  const created = await c.env.DB.prepare(
    `INSERT INTO subcategories (slug, name, scope, main_category_id, intro, image_url, image_public_id, sort_order)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
     RETURNING *`,
  )
    .bind(
      slug,
      input.name,
      input.scope,
      input.scope === 'stone' ? null : (input.mainCategoryId ?? null),
      input.intro,
      input.image || '/images/stone-details-collage.jpg',
      input.imagePublicId,
      input.sortOrder,
    )
    .first<SubcategoryRow>()

  return c.json({ subcategory: created ? formatSubcategory(created) : null }, 201)
})

adminRoutes.patch('/subcategories/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid subcategory id' }, 400)
  }

  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateSubcategorySchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid subcategory update', details: parsed.error.flatten().fieldErrors }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT * FROM subcategories WHERE id = ?1')
    .bind(idParam)
    .first<SubcategoryRow>()
  if (!existing) {
    return c.json({ error: 'Subcategory not found' }, 404)
  }

  const input = parsed.data
  const nextScope = input.scope ?? existing.scope
  const nextMainCategoryId = nextScope === 'stone'
    ? null
    : (input.mainCategoryId !== undefined ? input.mainCategoryId : existing.main_category_id)
  const nextPublicId = input.imagePublicId !== undefined ? input.imagePublicId : existing.image_public_id

  const updated = await c.env.DB.prepare(
    `UPDATE subcategories SET
      name = ?1,
      scope = ?2,
      main_category_id = ?3,
      intro = ?4,
      image_url = ?5,
      image_public_id = ?6,
      sort_order = ?7,
      updated_at = datetime('now')
     WHERE id = ?8
     RETURNING *`,
  )
    .bind(
      input.name ?? existing.name,
      nextScope,
      nextMainCategoryId,
      input.intro ?? existing.intro,
      input.image ?? existing.image_url,
      nextPublicId,
      input.sortOrder ?? existing.sort_order,
      idParam,
    )
    .first<SubcategoryRow>()

  if (existing.image_public_id && nextPublicId !== existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy old subcategory image:', error)
    }
  }

  return c.json({ subcategory: updated ? formatSubcategory(updated) : null })
})

adminRoutes.delete('/subcategories/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid subcategory id' }, 400)
  }

  const existing = await c.env.DB.prepare('SELECT id, image_public_id FROM subcategories WHERE id = ?1')
    .bind(idParam)
    .first<{ id: number; image_public_id: string | null }>()
  if (!existing) {
    return c.json({ error: 'Subcategory not found' }, 404)
  }

  await c.env.DB.prepare('DELETE FROM subcategories WHERE id = ?1').bind(idParam).run()

  if (existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy subcategory image:', error)
    }
  }

  return c.json({ ok: true })
})

// Projects CRUD (images)
adminRoutes.get('/projects', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM projects ORDER BY sort_order ASC, id DESC',
  ).all<ProjectRow>()
  return c.json({ projects: (result.results ?? []).map(formatProject) })
})

adminRoutes.post('/projects', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = projectSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid project data', details: parsed.error.flatten().fieldErrors }, 400)
  }
  const input = parsed.data
  const created = await c.env.DB.prepare(
    `INSERT INTO projects (title, image_url, image_public_id, sort_order)
     VALUES (?1, ?2, ?3, ?4)
     RETURNING *`,
  )
    .bind(input.title, input.image, input.imagePublicId, input.sortOrder)
    .first<ProjectRow>()

  return c.json({ project: created ? formatProject(created) : null }, 201)
})

adminRoutes.patch('/projects/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid project id' }, 400)
  }
  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateProjectSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid project update', details: parsed.error.flatten().fieldErrors }, 400)
  }
  const existing = await c.env.DB.prepare('SELECT * FROM projects WHERE id = ?1').bind(idParam).first<ProjectRow>()
  if (!existing) {
    return c.json({ error: 'Project not found' }, 404)
  }
  const input = parsed.data
  const nextPublicId = input.imagePublicId !== undefined ? input.imagePublicId : existing.image_public_id
  const updated = await c.env.DB.prepare(
    `UPDATE projects SET
      title = ?1,
      image_url = ?2,
      image_public_id = ?3,
      sort_order = ?4,
      updated_at = datetime('now')
     WHERE id = ?5
     RETURNING *`,
  )
    .bind(
      input.title ?? existing.title,
      input.image ?? existing.image_url,
      nextPublicId,
      input.sortOrder ?? existing.sort_order,
      idParam,
    )
    .first<ProjectRow>()

  if (existing.image_public_id && nextPublicId !== existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy old project image:', error)
    }
  }
  return c.json({ project: updated ? formatProject(updated) : null })
})

adminRoutes.delete('/projects/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid project id' }, 400)
  }
  const existing = await c.env.DB.prepare('SELECT id, image_public_id FROM projects WHERE id = ?1')
    .bind(idParam)
    .first<{ id: number; image_public_id: string | null }>()
  if (!existing) {
    return c.json({ error: 'Project not found' }, 404)
  }
  await c.env.DB.prepare('DELETE FROM projects WHERE id = ?1').bind(idParam).run()
  if (existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy project image:', error)
    }
  }
  return c.json({ ok: true })
})

// Blogs CRUD
adminRoutes.get('/blogs', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM blogs ORDER BY id DESC',
  ).all<BlogRow>()
  return c.json({ blogs: (result.results ?? []).map(formatBlog) })
})

adminRoutes.post('/blogs', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = blogSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid blog data', details: parsed.error.flatten().fieldErrors }, 400)
  }
  const input = parsed.data
  const baseSlug = slugify(input.slug || input.title)
  const existingSlug = await c.env.DB.prepare('SELECT id FROM blogs WHERE slug = ?1')
    .bind(baseSlug)
    .first<{ id: number }>()
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug

  const created = await c.env.DB.prepare(
    `INSERT INTO blogs (slug, title, description, image_url, image_public_id, status)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6)
     RETURNING *`,
  )
    .bind(slug, input.title, input.description, input.image, input.imagePublicId, input.status)
    .first<BlogRow>()

  return c.json({ blog: created ? formatBlog(created) : null }, 201)
})

adminRoutes.patch('/blogs/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid blog id' }, 400)
  }
  const rawBody = await c.req.json().catch(() => null)
  const parsed = updateBlogSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json({ error: 'Invalid blog update', details: parsed.error.flatten().fieldErrors }, 400)
  }
  const existing = await c.env.DB.prepare('SELECT * FROM blogs WHERE id = ?1').bind(idParam).first<BlogRow>()
  if (!existing) {
    return c.json({ error: 'Blog post not found' }, 404)
  }
  const input = parsed.data
  const nextPublicId = input.imagePublicId !== undefined ? input.imagePublicId : existing.image_public_id
  const updated = await c.env.DB.prepare(
    `UPDATE blogs SET
      title = ?1,
      description = ?2,
      image_url = ?3,
      image_public_id = ?4,
      status = ?5,
      updated_at = datetime('now')
     WHERE id = ?6
     RETURNING *`,
  )
    .bind(
      input.title ?? existing.title,
      input.description ?? existing.description,
      input.image ?? existing.image_url,
      nextPublicId,
      input.status ?? existing.status,
      idParam,
    )
    .first<BlogRow>()

  if (existing.image_public_id && nextPublicId !== existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy old blog image:', error)
    }
  }
  return c.json({ blog: updated ? formatBlog(updated) : null })
})

adminRoutes.delete('/blogs/:id', async (c) => {
  const idParam = Number(c.req.param('id'))
  if (!Number.isInteger(idParam) || idParam <= 0) {
    return c.json({ error: 'Invalid blog id' }, 400)
  }
  const existing = await c.env.DB.prepare('SELECT id, image_public_id FROM blogs WHERE id = ?1')
    .bind(idParam)
    .first<{ id: number; image_public_id: string | null }>()
  if (!existing) {
    return c.json({ error: 'Blog post not found' }, 404)
  }
  await c.env.DB.prepare('DELETE FROM blogs WHERE id = ?1').bind(idParam).run()
  if (existing.image_public_id) {
    try {
      await destroyCloudinaryAsset(c.env, existing.image_public_id, 'image')
    } catch (error) {
      console.warn('Could not destroy blog image:', error)
    }
  }
  return c.json({ ok: true })
})

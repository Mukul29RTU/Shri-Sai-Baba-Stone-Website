import { Hono } from 'hono'
import { createSignedUpload, destroyCloudinaryAsset } from '../lib/cloudinary.js'
import {
  collectProductPublicIds,
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_CONTENT_SETTINGS,
  DEFAULT_JOURNEY_STATS,
  DEFAULT_NOTIFICATION_SETTINGS,
  formatInquiry,
  formatProduct,
  formatTeamMember,
  getSetting,
  serializeProductDetails,
  setSetting,
  slugify,
} from '../lib/db.js'
import {
  createProductSchema,
  mediaDeleteSchema,
  mediaSignSchema,
  teamMemberSchema,
  updateInquirySchema,
  updateProductSchema,
  updateSettingsSchema,
  updateTeamMemberSchema,
} from '../lib/validation.js'
import { requireAdmin } from '../middleware/auth.js'
import type { AppEnv, InquiryRow, ProductRow, TeamMemberRow } from '../types.js'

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
    'SELECT * FROM products ORDER BY sort_order ASC, id DESC',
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
      slug, name, category, collection_type, enquiry_category, tag, detail,
      image_url, image_public_id, image_alt, colour, availability, edges,
      tile_size, thickness, slab_size, finishes_json, gallery_json, status, sort_order
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)
    RETURNING *`,
  )
    .bind(
      slug,
      input.name,
      input.category,
      input.type,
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

  return c.json({ product: created ? formatProduct(created) : null }, 201)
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
      enquiry_category = ?4,
      tag = ?5,
      detail = ?6,
      image_url = ?7,
      image_public_id = ?8,
      image_alt = ?9,
      colour = ?10,
      availability = ?11,
      edges = ?12,
      tile_size = ?13,
      thickness = ?14,
      slab_size = ?15,
      finishes_json = ?16,
      gallery_json = ?17,
      status = ?18,
      sort_order = ?19,
      updated_at = datetime('now')
     WHERE id = ?20
     RETURNING *`,
  )
    .bind(
      input.name ?? existing.name,
      input.category ?? existing.category,
      input.type ?? existing.collection_type,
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

  return c.json({ product: updated ? formatProduct(updated) : null })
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
  const [contact, content, journey, notifications] = await Promise.all([
    getSetting(c.env.DB, 'contact', DEFAULT_CONTACT_SETTINGS),
    getSetting(c.env.DB, 'content', DEFAULT_CONTENT_SETTINGS),
    getSetting(c.env.DB, 'journey', DEFAULT_JOURNEY_STATS),
    getSetting(c.env.DB, 'notifications', DEFAULT_NOTIFICATION_SETTINGS),
  ])

  return c.json({ contact, content, journey, notifications })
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
  if (parsed.data.notifications) writes.push(setSetting(c.env.DB, 'notifications', parsed.data.notifications))

  await Promise.all(writes)

  const [contact, content, journey, notifications] = await Promise.all([
    getSetting(c.env.DB, 'contact', DEFAULT_CONTACT_SETTINGS),
    getSetting(c.env.DB, 'content', DEFAULT_CONTENT_SETTINGS),
    getSetting(c.env.DB, 'journey', DEFAULT_JOURNEY_STATS),
    getSetting(c.env.DB, 'notifications', DEFAULT_NOTIFICATION_SETTINGS),
  ])

  return c.json({ contact, content, journey, notifications })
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
  return c.json({ members: (result.results ?? []).map(formatTeamMember) })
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

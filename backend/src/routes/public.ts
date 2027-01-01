import { Hono } from 'hono'
import {
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_CONTENT_SETTINGS,
  DEFAULT_INFRASTRUCTURE_UNITS,
  DEFAULT_JOURNEY_STATS,
  DEFAULT_SPACE_APPLICATIONS,
  formatBlog,
  formatMainCategory,
  formatProduct,
  formatProject,
  formatSubcategory,
  formatTeamMember,
  generateInquiryCode,
  getSetting,
  todayIsoDate,
} from '../lib/db.js'
import { createInquirySchema } from '../lib/validation.js'
import type { AppEnv, BlogRow, MainCategoryRow, ProductRow, ProjectRow, SubcategoryRow, TeamMemberRow } from '../types.js'

export const publicRoutes = new Hono<AppEnv>()

// Public site settings (contact info, locations, hero content, journey stats, space & infrastructure)
publicRoutes.get('/site', async (c) => {
  const [contact, content, journey, spaceApplications, infrastructureUnits] = await Promise.all([
    getSetting(c.env.DB, 'contact', DEFAULT_CONTACT_SETTINGS),
    getSetting(c.env.DB, 'content', DEFAULT_CONTENT_SETTINGS),
    getSetting(c.env.DB, 'journey', DEFAULT_JOURNEY_STATS),
    getSetting(c.env.DB, 'spaceApplications', DEFAULT_SPACE_APPLICATIONS),
    getSetting(c.env.DB, 'infrastructureUnits', DEFAULT_INFRASTRUCTURE_UNITS),
  ])

  return c.json({
    ...contact,
    content,
    journey,
    spaceApplications,
    infrastructureUnits,
  })
})

// Full public catalog: main categories, subcategories, and published products
publicRoutes.get('/catalog', async (c) => {
  const [catsRes, subsRes, prodsRes] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM main_categories ORDER BY sort_order ASC, id ASC').all<MainCategoryRow>(),
    c.env.DB.prepare('SELECT * FROM subcategories ORDER BY sort_order ASC, id ASC').all<SubcategoryRow>(),
    c.env.DB.prepare(
      `SELECT p.*, mc.name AS main_category_name, sc.name AS subcategory_name
       FROM products p
       LEFT JOIN main_categories mc ON p.main_category_id = mc.id
       LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
       WHERE p.status = 'Published'
       ORDER BY p.sort_order ASC, p.id ASC`,
    ).all<ProductRow>(),
  ])

  return c.json({
    mainCategories: (catsRes.results ?? []).map(formatMainCategory),
    subcategories: (subsRes.results ?? []).map(formatSubcategory),
    products: (prodsRes.results ?? []).map(formatProduct),
  })
})

// Published products for the public catalogue
publicRoutes.get('/products', async (c) => {
  const typeFilter = c.req.query('type')?.trim()
  const categoryFilter = c.req.query('category')?.trim()

  const conditions = [`p.status = 'Published'`]
  const params: string[] = []

  if (typeFilter && typeFilter !== 'All collections') {
    params.push(typeFilter)
    conditions.push(`p.collection_type = ?${params.length}`)
  }

  if (categoryFilter) {
    params.push(categoryFilter)
    conditions.push(`p.category = ?${params.length}`)
  }

  const query = `
    SELECT p.*, mc.name AS main_category_name, sc.name AS subcategory_name
    FROM products p
    LEFT JOIN main_categories mc ON p.main_category_id = mc.id
    LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
    WHERE ${conditions.join(' AND ')}
    ORDER BY p.sort_order ASC, p.id ASC
  `

  const result = await c.env.DB.prepare(query).bind(...params).all<ProductRow>()
  return c.json({ products: (result.results ?? []).map(formatProduct) })
})

// Single published product by numeric ID or slug
publicRoutes.get('/products/:idOrSlug', async (c) => {
  const idOrSlug = c.req.param('idOrSlug')
  const isNumeric = /^\d+$/.test(idOrSlug)

  const row = await c.env.DB.prepare(
    isNumeric
      ? `SELECT * FROM products WHERE id = ?1 AND status = 'Published'`
      : `SELECT * FROM products WHERE slug = ?1 AND status = 'Published'`,
  )
    .bind(isNumeric ? Number(idOrSlug) : idOrSlug)
    .first<ProductRow>()

  if (!row) {
    return c.json({ error: 'Product not found' }, 404)
  }

  return c.json({ product: formatProduct(row) })
})

// Team members for /our-team
publicRoutes.get('/team', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM team_members ORDER BY sort_order ASC, id ASC',
  ).all<TeamMemberRow>()

  return c.json({ members: (result.results ?? []).map((member) => formatTeamMember(member, false)) })
})

// Projects gallery for /projects
publicRoutes.get('/projects', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM projects ORDER BY sort_order ASC, id DESC',
  ).all<ProjectRow>()

  return c.json({ projects: (result.results ?? []).map(formatProject) })
})

// Published blogs for /blog
publicRoutes.get('/blogs', async (c) => {
  const result = await c.env.DB.prepare(
    `SELECT * FROM blogs WHERE status = 'Published' ORDER BY id DESC`,
  ).all<BlogRow>()

  return c.json({ blogs: (result.results ?? []).map(formatBlog) })
})

// Public enquiry submission
publicRoutes.post('/inquiries', async (c) => {
  const rawBody = await c.req.json().catch(() => null)
  const parsed = createInquirySchema.safeParse(rawBody)

  if (!parsed.success) {
    return c.json(
      {
        error: 'Please check the required fields.',
        details: parsed.error.flatten().fieldErrors,
      },
      400,
    )
  }

  const input = parsed.data
  let matchedProductId: number | null = null

  if (input.productName) {
    const product = await c.env.DB.prepare(
      'SELECT id FROM products WHERE LOWER(name) = LOWER(?1) LIMIT 1',
    )
      .bind(input.productName)
      .first<{ id: number }>()
    matchedProductId = product?.id ?? null
  }

  const referenceCode = await generateInquiryCode(c.env.DB)
  const today = todayIsoDate()

  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO inquiries (
        reference_code, name, company, phone, email, location, quantity,
        interest, product_name, product_id, project_type, message, status
      ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 'New')`,
    ).bind(
      referenceCode,
      input.name,
      input.company,
      input.phone,
      input.email,
      input.location,
      input.quantity,
      input.interest,
      input.productName,
      matchedProductId,
      input.project,
      input.message,
    ),
    c.env.DB.prepare(
      `INSERT INTO daily_stats (stat_date, visits, inquiries)
       VALUES (?1, 0, 1)
       ON CONFLICT(stat_date) DO UPDATE SET inquiries = inquiries + 1`,
    ).bind(today),
    ...(matchedProductId
      ? [
          c.env.DB.prepare(
            `UPDATE products SET inquiry_count = inquiry_count + 1, updated_at = datetime('now') WHERE id = ?1`,
          ).bind(matchedProductId),
        ]
      : []),
  ])

  return c.json(
    {
      ok: true,
      referenceCode,
      message: 'Thank you! Your enquiry has been received.',
    },
    201,
  )
})

// Lightweight page visit counter for Overview stats
publicRoutes.post('/visits', async (c) => {
  await c.env.DB.prepare(
    `INSERT INTO daily_stats (stat_date, visits, inquiries)
     VALUES (?1, 1, 0)
     ON CONFLICT(stat_date) DO UPDATE SET visits = visits + 1`,
  )
    .bind(todayIsoDate())
    .run()

  return c.json({ ok: true })
})

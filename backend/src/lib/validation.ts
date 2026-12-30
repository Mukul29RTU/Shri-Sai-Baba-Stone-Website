import { z } from 'zod'

const httpUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((val) => /^https?:\/\//i.test(val), 'URL must start with http:// or https://')

const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || val.startsWith('/') || /^https?:\/\//i.test(val),
    'Image URL must be a relative path or http(s) URL',
  )

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').max(160),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
})

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').max(160),
  password: z.string().min(1, 'Password is required').max(128),
})

export const createInquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  company: z.string().trim().max(120).optional().default(''),
  phone: z.string().trim().min(6, 'Phone number is required').max(30),
  email: z.string().trim().email('Invalid email address').max(160).optional().or(z.literal('')).default(''),
  location: z.string().trim().max(160).optional().default(''),
  quantity: z.string().trim().max(120).optional().default(''),
  interest: z.string().trim().max(120).optional().default('Not sure yet'),
  productName: z.string().trim().max(160).optional().default(''),
  project: z.string().trim().min(2, 'Project type is required').max(120),
  message: z.string().trim().min(5, 'Please include a few project details').max(3000),
})

export const updateInquirySchema = z.object({
  status: z.enum(['New', 'In progress', 'Replied']).optional(),
  notes: z.string().trim().max(2000).optional(),
})

const mediaItemSchema = z.object({
  url: imageUrlSchema,
  publicId: z.string().trim().max(240).nullable().optional(),
  caption: z.string().trim().max(160).optional(),
})

const surfaceSchema = z.object({
  name: z.string().trim().min(1, 'Surface name is required').max(60),
  images: z.array(mediaItemSchema).max(20).optional().default([]),
})

const cncItemSchema = z.object({
  name: z.string().trim().min(1, 'Design name is required').max(120),
  detail: z.string().trim().max(400).optional().default(''),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional(),
})

const cncCategorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(80),
  products: z.array(cncItemSchema).max(30).optional().default([]),
})

const galleryCardSchema = z.object({
  name: z.string().trim().min(1, 'Item name is required').max(120),
  detail: z.string().trim().max(400).optional().default(''),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional(),
})

const specItemSchema = z.object({
  label: z.string().trim().min(1, 'Spec label is required').max(80),
  value: z.string().trim().max(300).optional().default(''),
})

export const createMainCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z.string().trim().max(100).optional(),
  kind: z.enum(['stone', 'carving']).optional().default('stone'),
  intro: z.string().trim().max(800).optional().default(''),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  specs: z.array(specItemSchema).max(30).optional().default([]),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
})

export const updateMainCategorySchema = createMainCategorySchema.partial()

export const createSubcategorySchema = z.object({
  name: z.string().trim().min(2, 'Subcategory name is required').max(80),
  slug: z.string().trim().max(100).optional(),
  scope: z.enum(['stone', 'carving']).optional().default('stone'),
  mainCategoryId: z.number().int().positive().nullable().optional().default(null),
  intro: z.string().trim().max(800).optional().default(''),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
})

export const updateSubcategorySchema = createSubcategorySchema.partial()

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(120),
  slug: z.string().trim().max(100).optional(),
  category: z.string().trim().min(2).max(80).optional().default('Natural stone'),
  type: z.string().trim().min(1, 'Collection type is required').max(60).optional().default('Stone'),
  mainCategoryId: z.number().int().positive().nullable().optional().default(null),
  subcategoryId: z.number().int().positive().nullable().optional().default(null),
  enquiryCategory: z.string().trim().max(120).optional(),
  tag: z.string().trim().max(80).optional().default(''),
  detail: z.string().trim().max(600).optional().default(''),
  description: z.string().trim().max(600).optional(),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  imageAlt: z.string().trim().max(200).optional().default(''),
  colour: z.string().trim().max(200).nullable().optional().default(null),
  availability: z.string().trim().max(200).nullable().optional().default(null),
  edges: z.string().trim().max(200).nullable().optional().default(null),
  tileSize: z.string().trim().max(300).nullable().optional().default(null),
  thickness: z.string().trim().max(200).nullable().optional().default(null),
  slabSize: z.string().trim().max(200).nullable().optional().default(null),
  finishes: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
  surfaces: z.array(surfaceSchema).max(16).optional().default([]),
  cncDesigns: z.array(cncCategorySchema).max(16).optional().default([]),
  galleryItems: z.array(galleryCardSchema).max(30).optional().default([]),
  status: z.enum(['Published', 'Draft']).optional().default('Draft'),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
})

export const updateProductSchema = createProductSchema.partial()

const locationSchema = z.object({
  type: z.string().trim().min(1).max(60),
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(300),
  mapUrl: httpUrlSchema,
})

const journeyStatSchema = z.object({
  value: z.string().trim().min(1, 'Value is required').max(20),
  suffix: z.string().trim().max(10).optional().default(''),
  label: z.string().trim().min(1, 'Label is required').max(60),
  detail: z.string().trim().max(100).optional().default(''),
})

const spaceApplicationSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  detail: z.string().trim().max(400).optional().default(''),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  imageAlt: z.string().trim().max(200).optional().default(''),
})

const infrastructureUnitSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  detail: z.string().trim().max(400).optional().default(''),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  imageAlt: z.string().trim().max(200).optional().default(''),
})

export const updateSettingsSchema = z.object({
  contact: z
    .object({
      contactEmail: z.string().trim().email('Valid contact email required').max(160),
      primaryPhone: z.string().trim().min(6).max(30),
      secondaryPhone: z.string().trim().min(6).max(30),
      locations: z.array(locationSchema).min(1).max(5),
    })
    .optional(),
  content: z
    .object({
      headline: z.string().trim().min(2).max(160),
      intro: z.string().trim().min(5).max(500),
    })
    .optional(),
  journey: z.array(journeyStatSchema).min(1).max(8).optional(),
  spaceApplications: z.array(spaceApplicationSchema).max(20).optional(),
  infrastructureUnits: z.array(infrastructureUnitSchema).max(20).optional(),
  notifications: z
    .object({
      inquiry: z.boolean(),
      product: z.boolean(),
      weekly: z.boolean(),
    })
    .optional(),
})

export const mediaSignSchema = z.object({
  purpose: z.enum(['product', 'team']),
  publicId: z
    .string()
    .trim()
    .max(160)
    .regex(/^[a-zA-Z0-9._-]+$/, 'publicId may only contain letters, numbers, dots, underscores, and hyphens')
    .optional(),
})

export const mediaDeleteSchema = z.object({
  publicId: z.string().trim().min(1).max(240),
  resourceType: z.enum(['image', 'raw']).optional().default('image'),
})

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2).max(100),
  designation: z.string().trim().max(120).optional().default(''),
  email: z.string().trim().email().max(160).optional().or(z.literal('')).default(''),
  contact: z.string().trim().max(40).optional().default(''),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
})

export const updateTeamMemberSchema = teamMemberSchema.partial()

export const projectSchema = z.object({
  title: z.string().trim().max(160).optional().default(''),
  image: imageUrlSchema.refine((val) => val.length > 0, 'Project image is required'),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
})

export const updateProjectSchema = projectSchema.partial()

export const blogSchema = z.object({
  title: z.string().trim().min(2, 'Blog title is required').max(180),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().min(2, 'Brief description is required').max(4000),
  image: imageUrlSchema.optional().default(''),
  imagePublicId: z.string().trim().max(240).nullable().optional().default(null),
  status: z.enum(['Published', 'Draft']).optional().default('Published'),
})

export const updateBlogSchema = blogSchema.partial()

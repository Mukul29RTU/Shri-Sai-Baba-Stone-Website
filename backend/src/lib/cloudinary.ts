import type { Env } from '../types.js'
import { sha1Hex } from './crypto.js'

export type UploadPurpose = 'product' | 'team'
export type CloudinaryResourceType = 'image' | 'raw'

const PURPOSE_CONFIG: Record<UploadPurpose, { folder: string; resourceType: CloudinaryResourceType }> = {
  product: { folder: 'shri-sai-baba/products', resourceType: 'image' },
  team: { folder: 'shri-sai-baba/team', resourceType: 'image' },
}

export function isCloudinaryConfigured(env: Env): boolean {
  const values = [env.CLOUDINARY_CLOUD_NAME, env.CLOUDINARY_API_KEY, env.CLOUDINARY_API_SECRET]
  return values.every((value) => Boolean(value && !value.startsWith('TEMP_')))
}

async function signParams(params: Record<string, string | number>, apiSecret: string): Promise<string> {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&')

  return sha1Hex(`${sorted}${apiSecret}`)
}

export async function createSignedUpload(
  env: Env,
  purpose: UploadPurpose,
  publicId?: string,
) {
  if (!isCloudinaryConfigured(env)) {
    throw new Error('Cloudinary credentials are not configured yet. Update backend/.dev.vars or Worker secrets.')
  }

  const { folder, resourceType } = PURPOSE_CONFIG[purpose]
  const timestamp = Math.floor(Date.now() / 1000)
  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp,
  }

  if (publicId) {
    paramsToSign.public_id = publicId
  }

  const signature = await signParams(paramsToSign, env.CLOUDINARY_API_SECRET)

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder,
    resourceType,
    publicId: publicId ?? null,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
  }
}

export async function destroyCloudinaryAsset(
  env: Env,
  publicId: string,
  resourceType: CloudinaryResourceType = 'image',
): Promise<{ result: string; skipped?: boolean }> {
  if (!publicId || !isCloudinaryConfigured(env)) {
    return { result: 'skipped', skipped: true }
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const signature = await signParams({ public_id: publicId, timestamp }, env.CLOUDINARY_API_SECRET)

  const formData = new FormData()
  formData.append('public_id', publicId)
  formData.append('timestamp', String(timestamp))
  formData.append('api_key', env.CLOUDINARY_API_KEY)
  formData.append('signature', signature)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/destroy`,
    { method: 'POST', body: formData },
  )

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Cloudinary destroy failed (${response.status}): ${errorText}`)
  }

  return response.json<{ result: string }>()
}

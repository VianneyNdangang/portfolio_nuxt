import { randomUUID } from 'node:crypto'
import { access, unlink } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import sharp from 'sharp'
import { upsertMediaBlob } from '../repositories/mediaRepository'
import { ValidationError } from './errors'

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
const MAX_FILE_BYTES = 8 * 1024 * 1024
const SAFE_FILENAME_RE = /^[a-f0-9-]{20,64}\.webp$/i

export interface SavedImageResult {
  filename: string
  width: number
  height: number
}

export function getUploadDir(): string {
  const config = useRuntimeConfig()
  return resolve(process.cwd(), config.uploadDir || 'storage/uploads')
}

export async function saveUploadedImage(
  buffer: Buffer,
  mimeType: string | undefined,
  maxWidth = 1800,
): Promise<SavedImageResult> {
  if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new ValidationError('Format d’image non pris en charge (JPG, PNG, WebP ou AVIF uniquement).')
  }
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_FILE_BYTES) {
    throw new ValidationError('L’image dépasse la taille maximale autorisée (8 Mo).')
  }

  let metadata
  try {
    metadata = await sharp(buffer).metadata()
  } catch {
    throw new ValidationError('Le fichier envoyé ne semble pas être une image valide.')
  }

  if (!metadata.width || !metadata.height) {
    throw new ValidationError('Impossible de lire les dimensions de l’image.')
  }

  const filename = `${randomUUID()}.webp`
  const { data: webpBuffer, info } = await sharp(buffer)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })

  await upsertMediaBlob({
    filename,
    mimeType: 'image/webp',
    data: webpBuffer,
    width: info.width,
    height: info.height,
    sizeBytes: webpBuffer.byteLength,
  })

  return {
    filename,
    width: info.width,
    height: info.height,
  }
}

export function resolveMediaPath(rawFilename: string): string | null {
  const filename = basename(rawFilename)
  if (!SAFE_FILENAME_RE.test(filename)) return null
  return join(getUploadDir(), filename)
}

export async function removeUploadedImage(filename: string): Promise<void> {
  const path = resolveMediaPath(filename)
  if (!path) return
  try {
    await access(path)
    await unlink(path)
  } catch {
    // Le fichier est déjà absent sur le disque.
  }
}

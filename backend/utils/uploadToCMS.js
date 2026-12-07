import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { supportsMagicValidation, validateMagicNumber } from '../middleware/fileValidator.js';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.join(__dirname, '../uploads');

/**
 * Write a file buffer to the local uploads directory (served at /uploads).
 * Used as a fallback when the CMS media service rejects or is unreachable.
 */
const uploadToLocal = (file, filename, folder = 'profiles') => {
  const dir = path.join(uploadsRoot, folder);
  fs.mkdirSync(dir, { recursive: true });
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-');
  fs.writeFileSync(path.join(dir, safeName), file.buffer);
  return `/uploads/${folder}/${safeName}`;
};

/**
 * Upload a file buffer to the CMS media service.
 * Falls back to local disk storage when the CMS rejects the upload or is
 * unreachable — never falls back to base64 data URLs, which bloat the
 * database and make every row read extremely slow.
 */
export const uploadToCMS = async (file, filename, folder = 'profiles') => {
  // Verify actual file content matches the declared MIME type. Multer's
  // fileFilter runs before the body is buffered, so magic-number checks
  // must happen here where file.buffer is populated.
  // Only enforce for types with reliable signatures — audio/video containers
  // legitimately vary (e.g. MP3 ID3 tags), so they are skipped.
  const strictTypes = file?.mimetype?.startsWith('image/') || file?.mimetype === 'application/pdf';
  if (strictTypes && supportsMagicValidation(file.mimetype) &&
      !validateMagicNumber(file.buffer, file.mimetype)) {
    const err = new Error('File content does not match the declared file type');
    err.status = 400;
    throw err;
  }

  // Preferred: Cloudinary — persistent storage that survives Render
  // redeploys (the local /uploads fallback is ephemeral and loses files).
  // Files over the plan's ~100MB cap fall through to the CMS/local chain.
  if (isCloudinaryConfigured() && file?.buffer) {
    try {
      const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      const publicId = filename.replace(/\.[^.]+$/, '');
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: `trendorabay/${folder}`,
        resource_type: 'auto',
        public_id: publicId,
        unique_filename: true,
        overwrite: false
      });
      return result.secure_url;
    } catch (error) {
      console.warn('Cloudinary upload failed, trying CMS/local fallback:', error.message);
    }
  }

  try {
    const cmsUrl = process.env.CMS_URL || 'https://trendorabay-content-management-system.onrender.com';
    const formData = new FormData();
    const blob = new Blob([file.buffer], { type: file.mimetype });
    formData.append('file', blob, filename);
    formData.append('folder', folder);

    const response = await fetch(`${cmsUrl}/api/media`, {
      method: 'POST',
      body: formData,
      headers: process.env.CMS_TOKEN ? { Authorization: `Bearer ${process.env.CMS_TOKEN}` } : {},
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      throw new Error(`CMS upload failed (${response.status})`);
    }

    const data = await response.json();
    return data.url || data.data?.file_url || data.file_url;
  } catch (error) {
    console.warn('CMS upload unavailable, storing locally:', error.message);
    return uploadToLocal(file, filename, folder);
  }
};

const DATA_URL_RE = /^data:(image\/[\w+.-]+);base64,(.+)$/;

export const isImageDataUrl = (v) => typeof v === 'string' && DATA_URL_RE.test(v);

/**
 * Convert a base64 data URL to a buffer and upload it to the CMS,
 * returning the hosted URL. Used to sanitize payloads that still
 * carry inline images instead of CMS URLs.
 */
export const uploadDataUrlToCMS = async (dataUrl, filename, folder = 'profiles') => {
  const match = dataUrl.match(DATA_URL_RE);
  if (!match) throw new Error('Invalid image data URL');
  const file = { buffer: Buffer.from(match[2], 'base64'), mimetype: match[1] };
  const ext = (match[1].split('/')[1] || 'png').replace('jpeg', 'jpg').replace('+xml', '');
  return uploadToCMS(file, `${filename}.${ext}`, folder);
};

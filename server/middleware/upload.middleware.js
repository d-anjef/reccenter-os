import multer      from 'multer'
import streamifier from 'streamifier'
import cloudinary  from '../config/cloudinary.js'
import ApiError    from '../utils/ApiError.js'

const ALLOWED_MIME_TYPES  = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed'), false)
  }
}

export const upload = multer({
  storage  : multer.memoryStorage(),
  fileFilter,
  limits   : { fileSize: MAX_FILE_SIZE_BYTES },
})

export const uploadBufferToCloudinary = (buffer, folder, options = {}) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', ...options },
      (error, result) => {
        if (error) return reject(new ApiError(500, 'Cloudinary upload failed: ' + error.message))
        resolve(result)
      }
    )
    streamifier.createReadStream(buffer).pipe(stream)
  })

export const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error('Cloudinary delete failed:', error.message)
  }
}
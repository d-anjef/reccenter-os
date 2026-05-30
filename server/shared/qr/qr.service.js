import QRCode    from 'qrcode'
import cloudinary from '../../config/cloudinary.js'
import streamifier from 'streamifier'

export const generateAndUploadQR = async (payload, publicId) => {
  const qrBuffer = await QRCode.toBuffer(payload, {
    type                : 'png',
    width               : 300,
    errorCorrectionLevel: 'H',
    margin              : 2,
  })

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id    : publicId,
        folder       : 'qrcodes',
        resource_type: 'image',
        overwrite    : true,
        format       : 'png',
      },
      (error, result) => {
        if (error) return reject(error)
        resolve(result)
      }
    )
    streamifier.createReadStream(qrBuffer).pipe(stream)
  })

  return result.secure_url
}

export const buildMemberQrPayload = (userId, centerId) =>
  JSON.stringify({ userId, centerId, type: 'member_checkin' })
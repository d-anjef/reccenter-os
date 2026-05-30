import PDFDocument  from 'pdfkit'
import cloudinary   from '../../config/cloudinary.js'
import streamifier  from 'streamifier'

export const generateInvoicePdf = ({ payment, member, center }) =>
  new Promise((resolve, reject) => {
    const doc    = new PDFDocument({ margin: 50 })
    const chunks = []

    doc.on('data',  (chunk) => chunks.push(chunk))
    doc.on('error', reject)
    doc.on('end',   async () => {
      try {
        const pdfBuffer = Buffer.concat(chunks)
        const publicId  = 'invoices/' + center._id + '/' + payment._id

        const result = await new Promise((res, rej) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              public_id    : publicId,
              folder       : 'invoices',
              resource_type: 'raw',
              format       : 'pdf',
              overwrite    : true,
            },
            (error, data) => {
              if (error) return rej(error)
              res(data)
            }
          )
          streamifier.createReadStream(pdfBuffer).pipe(uploadStream)
        })

        resolve(result.secure_url)
      } catch (err) {
        reject(err)
      }
    })

    const centerName = center.name ?? 'RecCenter'
    const subtotal   = payment.amount - (payment.vatAmount ?? 0)

    doc.fontSize(20).text(centerName, { align: 'center' })
    doc.fontSize(10).text(center.address ?? '', { align: 'center' })
    doc.fontSize(10).text(center.email   ?? '', { align: 'center' })
    doc.moveDown()
    doc.fontSize(16).text('PAYMENT RECEIPT', { align: 'center', underline: true })
    doc.moveDown()
    doc.fontSize(11).text('Receipt #  : ' + payment._id)
    doc.text('Date       : ' + new Date(payment.createdAt).toLocaleDateString())
    doc.text('Member     : ' + member.name)
    doc.text('Email      : ' + member.email)
    doc.moveDown()
    doc.text('Method     : ' + payment.method.toUpperCase())
    doc.text('Gateway Ref: ' + (payment.gatewayRef ?? 'N/A'))
    doc.moveDown()
    doc.text('Subtotal   : Rs. ' + subtotal.toFixed(2))
    doc.text('VAT (' + (payment.vatPercent ?? 13) + '%): Rs. ' + (payment.vatAmount ?? 0).toFixed(2))
    doc.fontSize(13).text('Total      : Rs. ' + payment.amount.toFixed(2))
    doc.moveDown()
    doc.fontSize(10).text('Thank you for choosing ' + centerName, { align: 'center' })

    doc.end()
  })
import crypto from 'crypto'
import axios  from 'axios'

const sign = (message) => {
  const hmac = crypto.createHmac('sha256', process.env.ESEWA_SECRET_KEY)
  hmac.update(message)
  return hmac.digest('base64')
}

export const initiateEsewaPayment = ({ amount, paymentId, successUrl, failureUrl }) => {
  const uuid      = paymentId.toString()
  const total     = amount.toString()
  const sigMsg    = 'total_amount=' + total + ',transaction_uuid=' + uuid + ',product_code=' + process.env.ESEWA_MERCHANT_CODE
  const signature = sign(sigMsg)

  return {
    gatewayUrl: process.env.ESEWA_BASE_URL + '/api/epay/main/v2/form',
    formData  : {
      amount, tax_amount: '0', total_amount: total,
      transaction_uuid: uuid,
      product_code    : process.env.ESEWA_MERCHANT_CODE,
      product_service_charge: '0', product_delivery_charge: '0',
      success_url: successUrl, failure_url: failureUrl,
      signed_field_names: 'total_amount,transaction_uuid,product_code',
      signature,
    },
  }
}

export const verifyEsewaPayment = async ({ encodedData, amount, paymentId }) => {
  try {
    const decoded = JSON.parse(Buffer.from(encodedData, 'base64').toString('utf-8'))

    const sigMsg = 'transaction_code=' + decoded.transaction_code +
      ',status=' + decoded.status +
      ',total_amount=' + decoded.total_amount +
      ',transaction_uuid=' + decoded.transaction_uuid +
      ',product_code=' + decoded.product_code +
      ',signed_field_names=' + decoded.signed_field_names

    if (decoded.signature !== sign(sigMsg)) return { success: false, reason: 'Signature mismatch' }
    if (decoded.status !== 'COMPLETE')      return { success: false, reason: 'Payment not complete' }
    if (decoded.transaction_uuid !== paymentId.toString()) return { success: false, reason: 'Transaction ID mismatch' }

    const verify = await axios.get(process.env.ESEWA_BASE_URL + '/api/epay/transaction/status/', {
      params: { product_code: process.env.ESEWA_MERCHANT_CODE, total_amount: amount, transaction_uuid: paymentId.toString() },
    })

    if (verify.data.status !== 'COMPLETE') return { success: false, reason: 'Esewa verification failed' }

    return { success: true, gatewayRef: decoded.transaction_code, gatewayResponse: verify.data }
  } catch (error) {
    return { success: false, reason: error.message }
  }
}
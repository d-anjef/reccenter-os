import axios from 'axios'

const khaltiAxios = axios.create({
  baseURL: process.env.KHALTI_BASE_URL,
  headers: {
    Authorization: 'Key ' + process.env.KHALTI_SECRET_KEY,
    'Content-Type': 'application/json',
  },
})

export const initiateKhaltiPayment = async ({
  amount, paymentId, memberName, memberEmail, memberPhone, description, successUrl,
}) => {
  const response = await khaltiAxios.post('/epayment/initiate/', {
    return_url          : successUrl,
    website_url         : process.env.CLIENT_URL,
    amount              : amount * 100,
    purchase_order_id   : paymentId.toString(),
    purchase_order_name : description ?? 'RecCenter Booking',
    customer_info       : { name: memberName, email: memberEmail, phone: memberPhone ?? '' },
  })

  return { pidx: response.data.pidx, paymentUrl: response.data.payment_url }
}

export const verifyKhaltiPayment = async (pidx) => {
  try {
    const response = await khaltiAxios.post('/epayment/lookup/', { pidx })
    const data     = response.data
    if (data.status !== 'Completed') return { success: false, reason: 'Khalti status: ' + data.status }
    return { success: true, gatewayRef: data.transaction_id, gatewayResponse: data }
  } catch (error) {
    return { success: false, reason: error.response?.data?.detail ?? error.message }
  }
}
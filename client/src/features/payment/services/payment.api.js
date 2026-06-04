import axiosInstance from '../../../services/axiosInstance'

// ─── Discover available payment methods for current tenant ─────
export const getPaymentMethodsApi = () =>
  axiosInstance.get('/payments/methods')

// ─── Khalti ────────────────────────────────────────────────────
export const initiateKhaltiApi = ({ referenceType, referenceId, amount, description }) =>
  axiosInstance.post('/payments/khalti/initiate', { referenceType, referenceId, amount, description })

export const verifyKhaltiApi = (pidx) =>
  axiosInstance.post('/payments/khalti/verify', { pidx })

// ─── eSewa ─────────────────────────────────────────────────────
export const initiateEsewaApi = ({ referenceType, referenceId, amount }) =>
  axiosInstance.post('/payments/esewa/initiate', { referenceType, referenceId, amount })

export const verifyEsewaApi = (encodedData) =>
  axiosInstance.post('/payments/esewa/verify', { encodedData })

// ─── Bank Transfer ─────────────────────────────────────────────
export const initiateBankTransferApi = ({ referenceType, referenceId, amount }) =>
  axiosInstance.post('/payments/bank-transfer/initiate', { referenceType, referenceId, amount })

export const uploadBankProofApi = (paymentId, formData) =>
  axiosInstance.post(`/payments/bank-transfer/${paymentId}/proof`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

// ─── History ───────────────────────────────────────────────────
export const getPaymentsApi = (params) =>
  axiosInstance.get('/payments', { params })

export const getPaymentApi = (id) =>
  axiosInstance.get(`/payments/${id}`)

export const getInvoiceApi = (paymentId) =>
  axiosInstance.get(`/payments/${paymentId}/invoice`)

// ─── Staff: bank transfer review ───────────────────────────────
export const getPendingBankTransfersApi = (params) =>
  axiosInstance.get('/payments/bank-transfer/pending', { params })

export const verifyBankTransferApi = (paymentId) =>
  axiosInstance.patch(`/payments/bank-transfer/${paymentId}/verify`)

export const rejectBankTransferApi = (paymentId, reason) =>
  axiosInstance.patch(`/payments/bank-transfer/${paymentId}/reject`, { reason })
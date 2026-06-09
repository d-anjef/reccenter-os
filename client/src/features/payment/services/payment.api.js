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

// ─── QR Payment (eSewa / Khalti personal number) ─────────────
export const initiateQRPaymentApi = ({ referenceType, referenceId, amount, method }) =>
  axiosInstance.post('/payments/qr/initiate', { referenceType, referenceId, amount, method })

export const uploadQRProofApi = (paymentId, formData) =>
  axiosInstance.post(`/payments/qr/${paymentId}/proof`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

// ─── Staff: confirm cash ──────────────────────────────────────
export const confirmCashPaymentApi = (paymentId, amountReceived) =>
  axiosInstance.patch(`/payments/cash/${paymentId}/confirm`, { amountReceived })

// ─── Staff: get ALL pending payments (all methods) ────────────
export const getAllPendingPaymentsApi = (params) =>
  axiosInstance.get('/payments', {
    params: {
      ...params,
      status: ['pending_cash', 'pending_bank_verification'].join(','),
    },
  })

// ─── Owner: payment settings ──────────────────────────────────
export const getPaymentSettingsApi = () =>
  axiosInstance.get('/centers/payment-settings')

export const updatePaymentSettingsApi = (data) =>
  axiosInstance.patch('/centers/payment-settings', data)

export const uploadPaymentQRApi = (type, formData) =>
  axiosInstance.post(`/centers/payment-qr/${type}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deletePaymentQRApi = (type) =>
  axiosInstance.delete(`/centers/payment-qr/${type}`)

export const addBankAccountApi = (data) =>
  axiosInstance.post('/centers/bank-accounts', data)

export const removeBankAccountApi = (accountId) =>
  axiosInstance.delete(`/centers/bank-accounts/${accountId}`)

export const toggleBankAccountApi = (accountId, isActive) =>
  axiosInstance.patch(`/centers/bank-accounts/${accountId}/toggle`, { isActive })